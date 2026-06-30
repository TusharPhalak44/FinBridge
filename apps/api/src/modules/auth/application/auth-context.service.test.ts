import assert from "node:assert/strict";
import test from "node:test";

process.env.DATABASE_URL ??= "mysql://root:password@localhost:3306/finbridge";
process.env.REDIS_URL ??= "redis://localhost:6379";
process.env.JWT_ACCESS_SECRET ??= "12345678901234567890123456789012";
process.env.JWT_REFRESH_SECRET ??= "abcdefghijklmnopqrstuvwxyz123456";
process.env.JWT_ACCESS_TTL ??= "15m";
process.env.JWT_REFRESH_TTL ??= "7d";
process.env.CORS_ORIGIN ??= "http://localhost:5173";

const { AppError } = await import("../../../core/errors/app-error.js");
const { AuthContextService } = await import("./auth-context.service.js");
const { tokenService } = await import("../../../core/security/token.service.js");

function buildSessionContext(overrides: Record<string, unknown> = {}) {
  return {
    sessionId: "session-1",
    sessionVersion: 1,
    roleCodeSnapshot: "agent",
    tenantId: "tenant-1",
    user: {
      id: "user-1",
      email: "agent@example.com",
      displayName: "Agent",
      status: "ACTIVE"
    },
    membership: {
      id: "membership-1",
      tenantId: "tenant-1",
      role: "agent",
      status: "ACTIVE",
      permissions: ["customer.read", "ai.assistant.read"],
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

test("validateAccessTokenPayload rebuilds auth context from current session state", async () => {
  const authContextService = new AuthContextService({
    resolveSessionAuthContext: async () => buildSessionContext()
  } as never);

  const accessToken = tokenService.issueAccessToken({
    userId: "user-1",
    tenantId: "tenant-1",
    membershipId: "membership-1",
    sessionId: "session-1",
    sessionVersion: 1
  });

  const authContext = await authContextService.validateAccessTokenPayload(
    tokenService.verifyAccessToken(accessToken)
  );

  assert.deepEqual(authContext.permissions, ["customer.read", "ai.assistant.read"]);
  assert.equal(authContext.role, "agent");
  assert.equal(authContext.sessionVersion, 1);
});

test("validateAccessTokenPayload rejects stale session versions", async () => {
  const authContextService = new AuthContextService({
    resolveSessionAuthContext: async () => buildSessionContext({ sessionVersion: 3 })
  } as never);

  const accessToken = tokenService.issueAccessToken({
    userId: "user-1",
    tenantId: "tenant-1",
    membershipId: "membership-1",
    sessionId: "session-1",
    sessionVersion: 1
  });

  await assert.rejects(
    async () =>
      authContextService.validateAccessTokenPayload(tokenService.verifyAccessToken(accessToken)),
    (error: unknown) =>
      error instanceof AppError &&
      error.code === "STALE_ACCESS_TOKEN"
  );
});

test("validateAccessTokenPayload rejects role snapshot drift", async () => {
  const authContextService = new AuthContextService({
    resolveSessionAuthContext: async () =>
      buildSessionContext({
        roleCodeSnapshot: "agent",
        membership: {
          ...buildSessionContext().membership,
          role: "manager"
        }
      })
  } as never);

  const accessToken = tokenService.issueAccessToken({
    userId: "user-1",
    tenantId: "tenant-1",
    membershipId: "membership-1",
    sessionId: "session-1",
    sessionVersion: 1
  });

  await assert.rejects(
    async () =>
      authContextService.validateAccessTokenPayload(tokenService.verifyAccessToken(accessToken)),
    (error: unknown) =>
      error instanceof AppError &&
      error.code === "STALE_ACCESS_TOKEN"
  );
});
