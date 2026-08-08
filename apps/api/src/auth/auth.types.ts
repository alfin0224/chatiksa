import type { MembershipRole } from '@chatiksa/shared';

export type AuthUser = {
  id: string;
  email: string;
  name: string;
};

export type AuthWorkspace = {
  id: string;
  tenantId: string;
  name: string;
  slug: string;
  role: MembershipRole;
  tenantName: string;
  tenantSlug: string;
};

export type AuthSessionContext = {
  sessionId: string;
  user: AuthUser;
  workspace: AuthWorkspace | null;
  workspaces: AuthWorkspace[];
};
