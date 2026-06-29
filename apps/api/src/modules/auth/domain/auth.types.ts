export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  status: string;
  passwordHash: string;
}

export interface AuthMembership {
  id: string;
  tenantId: string;
  role: string;
  status: string;
  permissions: string[];
  tenant: {
    id: string;
    name: string;
    slug: string;
    status: string;
  };
}

export interface AuthSessionRecord {
  id: string;
  tenantId: string;
  userId: string;
  membershipId: string;
  sessionVersion: number;
  roleCodeSnapshot: string;
  refreshTokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
}

export interface SessionAuthContext {
  sessionId: string;
  sessionVersion: number;
  roleCodeSnapshot: string;
  tenantId: string;
  user: {
    id: string;
    email: string;
    displayName: string;
    status: string;
  };
  membership: AuthMembership;
}
