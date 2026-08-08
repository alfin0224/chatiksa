import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import * as bcrypt from 'bcryptjs';
import { and, eq, gt, isNull } from 'drizzle-orm';
import {
  memberships,
  sessions,
  tenantQuotas,
  tenants,
  users,
  withRlsBypass,
  withTenantContext,
  workspaces,
} from '@chatiksa/db';
import type {
  AuthMeResponse,
  LoginRequest,
  RegisterRequest,
} from '@chatiksa/shared';
import { MembershipRole } from '@chatiksa/shared';
import { DatabaseService } from '../database/database.service';
import { SESSION_TTL_DAYS } from './auth.constants';
import type { AuthSessionContext, AuthWorkspace } from './auth.types';
import { slugify, uniqueSlug } from './slug.util';

@Injectable()
export class AuthService {
  constructor(private readonly database: DatabaseService) {}

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private sessionExpiry(): Date {
    const d = new Date();
    d.setDate(d.getDate() + SESSION_TTL_DAYS);
    return d;
  }

  async register(
    input: RegisterRequest,
    meta?: { userAgent?: string; ipAddress?: string },
  ): Promise<{ token: string; me: AuthMeResponse }> {
    const email = input.email.toLowerCase().trim();
    const passwordHash = await bcrypt.hash(input.password, 12);
    const tenantSlugBase = slugify(input.tenantName);
    const workspaceName = input.workspaceName?.trim() || 'Default';
    const workspaceSlug = slugify(workspaceName);

    const result = await withRlsBypass(this.database.db, async (tx) => {
      const existing = await tx.query.users.findFirst({
        where: eq(users.email, email),
      });
      if (existing) {
        throw new ConflictException('Email already registered');
      }

      let tenantSlug = tenantSlugBase;
      for (let i = 0; i < 5; i++) {
        const clash = await tx.query.tenants.findFirst({
          where: eq(tenants.slug, tenantSlug),
        });
        if (!clash) break;
        tenantSlug = uniqueSlug(tenantSlugBase, randomBytes(2).toString('hex'));
      }

      const [user] = await tx
        .insert(users)
        .values({
          email,
          name: input.name.trim(),
          passwordHash,
          emailVerifiedAt: new Date(),
        })
        .returning();

      const [tenant] = await tx
        .insert(tenants)
        .values({
          name: input.tenantName.trim(),
          slug: tenantSlug,
        })
        .returning();

      const [workspace] = await tx
        .insert(workspaces)
        .values({
          tenantId: tenant!.id,
          name: workspaceName,
          slug: workspaceSlug,
        })
        .returning();

      await tx.insert(tenantQuotas).values({ tenantId: tenant!.id });

      await tx.insert(memberships).values({
        tenantId: tenant!.id,
        workspaceId: workspace!.id,
        userId: user!.id,
        role: MembershipRole.OWNER,
      });

      const token = randomBytes(32).toString('hex');
      const [session] = await tx
        .insert(sessions)
        .values({
          userId: user!.id,
          tokenHash: this.hashToken(token),
          tenantId: tenant!.id,
          workspaceId: workspace!.id,
          userAgent: meta?.userAgent,
          ipAddress: meta?.ipAddress,
          expiresAt: this.sessionExpiry(),
        })
        .returning();

      return { user: user!, tenant: tenant!, workspace: workspace!, token, session: session! };
    });

    const me = await this.getMeFromSessionToken(result.token);
    return { token: result.token, me: me! };
  }

  async login(
    input: LoginRequest,
    meta?: { userAgent?: string; ipAddress?: string },
  ): Promise<{ token: string; me: AuthMeResponse }> {
    const email = input.email.toLowerCase().trim();

    const auth = await withRlsBypass(this.database.db, async (tx) => {
      const user = await tx.query.users.findFirst({
        where: eq(users.email, email),
      });
      if (!user?.passwordHash) {
        throw new UnauthorizedException('Invalid email or password');
      }

      const ok = await bcrypt.compare(input.password, user.passwordHash);
      if (!ok) {
        throw new UnauthorizedException('Invalid email or password');
      }

      const userMemberships = await tx
        .select({
          membershipId: memberships.id,
          role: memberships.role,
          workspaceId: workspaces.id,
          workspaceName: workspaces.name,
          workspaceSlug: workspaces.slug,
          tenantId: tenants.id,
          tenantName: tenants.name,
          tenantSlug: tenants.slug,
        })
        .from(memberships)
        .innerJoin(workspaces, eq(memberships.workspaceId, workspaces.id))
        .innerJoin(tenants, eq(memberships.tenantId, tenants.id))
        .where(and(eq(memberships.userId, user.id), eq(memberships.isActive, true)));

      if (userMemberships.length === 0) {
        throw new UnauthorizedException('No active workspace membership');
      }

      const primary = userMemberships[0]!;
      const token = randomBytes(32).toString('hex');

      await tx.insert(sessions).values({
        userId: user.id,
        tokenHash: this.hashToken(token),
        tenantId: primary.tenantId,
        workspaceId: primary.workspaceId,
        userAgent: meta?.userAgent,
        ipAddress: meta?.ipAddress,
        expiresAt: this.sessionExpiry(),
      });

      return { token };
    });

    const me = await this.getMeFromSessionToken(auth.token);
    return { token: auth.token, me: me! };
  }

  async logout(token: string | undefined): Promise<void> {
    if (!token) return;
    await withRlsBypass(this.database.db, async (tx) => {
      await tx
        .update(sessions)
        .set({ revokedAt: new Date() })
        .where(eq(sessions.tokenHash, this.hashToken(token)));
    });
  }

  async resolveSession(token: string | undefined): Promise<AuthSessionContext | null> {
    if (!token) return null;

    return withRlsBypass(this.database.db, async (tx) => {
      const tokenHash = this.hashToken(token);
      const row = await tx.query.sessions.findFirst({
        where: and(
          eq(sessions.tokenHash, tokenHash),
          isNull(sessions.revokedAt),
          gt(sessions.expiresAt, new Date()),
        ),
      });
      if (!row) return null;

      const user = await tx.query.users.findFirst({
        where: eq(users.id, row.userId),
      });
      if (!user) return null;

      await tx
        .update(sessions)
        .set({ lastSeenAt: new Date() })
        .where(eq(sessions.id, row.id));

      const workspaceRows = await tx
        .select({
          role: memberships.role,
          workspaceId: workspaces.id,
          workspaceName: workspaces.name,
          workspaceSlug: workspaces.slug,
          tenantId: tenants.id,
          tenantName: tenants.name,
          tenantSlug: tenants.slug,
        })
        .from(memberships)
        .innerJoin(workspaces, eq(memberships.workspaceId, workspaces.id))
        .innerJoin(tenants, eq(memberships.tenantId, tenants.id))
        .where(and(eq(memberships.userId, user.id), eq(memberships.isActive, true)));

      const list: AuthWorkspace[] = workspaceRows.map((w) => ({
        id: w.workspaceId,
        tenantId: w.tenantId,
        name: w.workspaceName,
        slug: w.workspaceSlug,
        role: w.role,
        tenantName: w.tenantName,
        tenantSlug: w.tenantSlug,
      }));

      const current =
        list.find((w) => w.id === row.workspaceId) ?? list[0] ?? null;

      return {
        sessionId: row.id,
        user: { id: user.id, email: user.email, name: user.name },
        workspace: current,
        workspaces: list,
      };
    });
  }

  async getMeFromSessionToken(token: string): Promise<AuthMeResponse | null> {
    const ctx = await this.resolveSession(token);
    if (!ctx) return null;
    return {
      user: ctx.user,
      workspace: ctx.workspace,
      workspaces: ctx.workspaces,
    };
  }

  async selectWorkspace(token: string, workspaceId: string): Promise<AuthMeResponse> {
    const ctx = await this.resolveSession(token);
    if (!ctx) throw new UnauthorizedException('Not authenticated');

    const target = ctx.workspaces.find((w) => w.id === workspaceId);
    if (!target) throw new UnauthorizedException('Workspace not accessible');

    await withRlsBypass(this.database.db, async (tx) => {
      await tx
        .update(sessions)
        .set({
          workspaceId: target.id,
          tenantId: target.tenantId,
          lastSeenAt: new Date(),
        })
        .where(eq(sessions.id, ctx.sessionId));
    });

    // Prove tenant-scoped read works under RLS
    await withTenantContext(
      this.database.db,
      { tenantId: target.tenantId, userId: ctx.user.id, workspaceId: target.id },
      async (tx) => {
        const ws = await tx.query.workspaces.findFirst({
          where: eq(workspaces.id, target.id),
        });
        if (!ws) {
          throw new UnauthorizedException('RLS blocked workspace access');
        }
      },
    );

    const me = await this.getMeFromSessionToken(token);
    return me!;
  }
}
