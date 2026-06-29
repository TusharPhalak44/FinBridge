import type { Request } from "express";

export interface AuthContext {
  userId: string;
  tenantId: string;
  membershipId: string;
  role: string;
  permissions: string[];
  sessionId: string;
}

export interface RequestContextRequest extends Request {
  requestId?: string;
  auth?: AuthContext;
}
