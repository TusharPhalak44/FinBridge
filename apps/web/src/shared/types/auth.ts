export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
}

export interface AuthTenant {
  id: string;
  name: string;
  slug: string;
}

export interface AuthMembership {
  id: string;
  role: string;
  permissions: string[];
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
  tenant: AuthTenant;
  membership: AuthMembership;
}

export interface MeResponse {
  userId: string;
  tenantId: string;
  membershipId: string;
  sessionId: string;
  sessionVersion: number;
  role: string;
  permissions: string[];
}
