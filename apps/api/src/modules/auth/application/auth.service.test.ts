import assert from "node:assert/strict";
import test from "node:test";

process.env.DATABASE_URL ??= "mysql://root:password@localhost:3306/finbridge";
process.env.REDIS_URL ??= "redis://localhost:6379";
process.env.JWT_ACCESS_SECRET ??= "12345678901234567890123456789012";
process.env.JWT_REFRESH_SECRET ??= "abcdefghijklmnopqrstuvwxyz123456";
process.env.JWT_ACCESS_TTL ??= "15m";
process.env.JWT_REFRESH_TTL ??= "7d";
process.env.CORS_ORIGIN ??= "http://localhost:5173";

const { AuthService } = await import("./auth.service.js");
const { AuthContextService } = await import("./auth-context.service.js");
const { tokenService } = await import("../../../core/security/token.service.js");

function buildSessionContext(overrides: Record<string, unknown> = {}) {
  return {
    sessionId: "session-1",
    sessionVersion: 2,
    roleCodeSnapshot: "manager",
    tenantId: "tenant-1",
    user: {
      id: "user-1",
      email: "manager@example.com",
      displayName: "Manager",
      status: "ACTIVE"
    },
    membership: {
      id: "membership-1",
      tenantId: "tenant-1",
      role: "manager",
      status: "ACTIVE",
      permissions: ["customer.read", "customer.update", "ai.assistant.read"],
      tenant: {
        id: "tenant-1",
        name: "Tenant",
        slug: "tenant",
        status: "ACTIVE"
      }
    },
    ...overrides
  };
}

test("refresh rotates the session and issues tokens from fresh membership state", async () => {
  const rotatedSessions: Array<Record<string, unknown>> = [];
  const audits: Array<Record<string, unknown>> = [];
  const refreshToken = tokenService.issueRefreshToken({
    userId: "user-1",
    tenantId: "tenant-1",
    membershipId: "membership-1",
    sessionId: "session-1",
    sessionVersion: 2
  });

  const authRepository = {
    findSessionById: async () => ({
      id: "session-1",
      tenantId: "tenant-1",
      userId: "user-1",
      membershipId: "membership-1",
      sessionVersion: 2,
      roleCodeSnapshot: "agent",
      refreshTokenHash: tokenService.hashRefreshToken(refreshToken),
      expiresAt: new Date(Date.now() + 60_000),
      revokedAt: null
    }),
    resolveSessionAuthContext: async () =>
      buildSessionContext({
        roleCodeSnapshot: "manager"
      }),
    rotateSession: async (input: Record<string, unknown>) => {
      rotatedSessions.push(input);
      return {
        id: "session-1",
        tenantId: "tenant-1",
        userId: "user-1",
        membershipId: "membership-1",
        sessionVersion: 3,
        roleCodeSnapshot: "manager",
        refreshTokenHash: String(input.refreshTokenHash),
        expiresAt: input.expiresAt as Date,
        revokedAt: null
      };
    }
  };

  const authContextService = new AuthContextService(authRepository as never);
  const authService = new AuthService(
    authRepository as never,
    {
      record: async (entry: Record<string, unknown>) => {
        audits.push(entry);
      }
    } as never,
    authContextService
  );

  const result = await authService.refresh(
    { refreshToken },
    {
      requestId: "req-1",
      ip: "127.0.0.1",
      header: (name: string) => (name === "user-agent" ? "node-test" : undefined)
    } as never
  );

  const accessPayload = tokenService.verifyAccessToken(result.accessToken);
  const refreshPayload = tokenService.verifyRefreshToken(result.refreshToken);

  assert.equal(accessPayload.sessionId, "session-1");
  assert.equal(accessPayload.sessionVersion, 3);
  assert.equal(refreshPayload.sessionVersion, 3);
  assert.ok(rotatedSessions.length > 0);
  assert.equal(rotatedSessions.length, 1);
  assert.equal(rotatedSessions[0].roleCodeSnapshot, "manager");
  assert.equal(audits.length, 1);
  assert.equal(audits[0].action, "auth.refresh");
});
