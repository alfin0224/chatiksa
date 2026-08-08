import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { eq, sql } from 'drizzle-orm';
import { tenants, withTenantContext, workspaces } from '@chatiksa/db';
import { AuthGuard, type AuthedRequest } from '../auth/auth.guard';
import { DatabaseService } from '../database/database.service';

/**
 * Dev/ops endpoint to prove RLS tenant isolation works for the current session.
 */
@Controller('rls')
@UseGuards(AuthGuard)
export class RlsController {
  constructor(private readonly database: DatabaseService) {}

  @Get('proof')
  async proof(@Req() req: AuthedRequest) {
    const workspace = req.auth!.workspace;
    if (!workspace) {
      return { ok: false, reason: 'No workspace selected' };
    }

    return withTenantContext(
      this.database.db,
      {
        tenantId: workspace.tenantId,
        userId: req.auth!.user.id,
        workspaceId: workspace.id,
      },
      async (tx) => {
        const visibleTenants = await tx.select({ id: tenants.id, slug: tenants.slug }).from(tenants);
        const visibleWorkspaces = await tx
          .select({ id: workspaces.id, tenantId: workspaces.tenantId })
          .from(workspaces);

        const gucs = await tx.execute(sql`
          select
            current_setting('app.tenant_id', true) as tenant_id,
            current_setting('app.user_id', true) as user_id,
            current_setting('app.rls_bypass', true) as rls_bypass
        `);

        const own = await tx.query.workspaces.findFirst({
          where: eq(workspaces.id, workspace.id),
        });

        return {
          ok: true,
          context: gucs[0] ?? null,
          visibleTenantCount: visibleTenants.length,
          visibleWorkspaceCount: visibleWorkspaces.length,
          canReadOwnWorkspace: Boolean(own),
          tenants: visibleTenants,
        };
      },
    );
  }
}
