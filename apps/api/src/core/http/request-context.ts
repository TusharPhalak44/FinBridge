import type { Request } from "express";

export interface AuthContext {
  userId: string;
  tenantId: string;
  membershipId: string;
  sessionId: string;
  sessionVersion: number;
  role: string;
  permissions: string[];
}

export interface RequestContextRequest extends Request {
  requestId?: string;
  auth?: AuthContext;
}
