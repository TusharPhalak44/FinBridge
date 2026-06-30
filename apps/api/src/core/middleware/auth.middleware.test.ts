import assert from "node:assert/strict";
import test from "node:test";
import type { RequestContextRequest } from "../http/request-context.js";

process.env.DATABASE_URL ??= "mysql://root:password@localhost:3306/finbridge";
process.env.REDIS_URL ??= "redis://localhost:6379";
process.env.JWT_ACCESS_SECRET ??= "12345678901234567890123456789012";
process.env.JWT_REFRESH_SECRET ??= "abcdefghijklmnopqrstuvwxyz123456";
process.env.JWT_ACCESS_TTL ??= "15m";
process.env.JWT_REFRESH_TTL ??= "7d";
process.env.CORS_ORIGIN ??= "http://localhost:5173";

const { AppError } = await import("../errors/app-error.js");
const { createAuthMiddleware } = await import("./auth.middleware.js");
const { tokenService } = await import("../security/token.service.js");

function buildSessionRecord(overrides: Record<string, unknown> = {}) {
  return {
    id: "session-1",
    tenantId: "tenant-1",
    userId: "user-1",
    membershipId: "membership-1",
    sessionVersion: 1,
    roleCodeSnapshot: "agent",
    refreshTokenHash: "hash",
    userAgent: "test-agent",
    ipAddress: "127.0.0.1",
    expiresAt: new Date(Date.now() + 60_000),
    revokedAt: null,
    tenant: {
      id: "tenant-1",
      name: "Tenant",
      slug: "tenant",
      status: "ACTIVE"
    },
    user: {
      id: "user-1",
      email: "user@example.com",
      displayName: "User",
      status: "ACTIVE"
    },
    membership: {
      id: "membership-1",
      tenantId: "tenant-1",
      userId: "user-1",
      roleId: "role-1",
      status: "ACTIVE",
      tenant: {
        id: "tenant-1",
        name: "Tenant",
        slug: "tenant",
        status: "ACTIVE"
      },
      role: {
        code: "agent",
        permissions: [
          {
            permission: {
              code: "customer.read"
            }
          }
        ]
      }
    },
    ...overrides
  };
}

test("middleware attaches fresh auth context from session-backed storage", async () => {
  const middleware = createAuthMiddleware({
    session: {
      findUnique: async () => buildSessionRecord()
    }
  } as never);

  const token = tokenService.issueAccessToken({
    userId: "user-1",
    tenantId: "tenant-1",
    membershipId: "membership-1",
    sessionId: "session-1",
    sessionVersion: 1
  });

  const req = {
    header: (name: string) => (name === "authorization" ? `Bearer ${token}` : undefined)
  } as unknown as RequestContextRequest;

  let nextError: unknown;
  await middleware(req, {} as never, (error?: unknown) => {
    nextError = error;
  });

  assert.equal(nextError, undefined);
  assert.ok(req.auth);
  assert.deepEqual(req.auth.permissions, ["customer.read"]);
  assert.equal(req.auth.role, "agent");
});

test("middleware rejects stale access tokens when role snapshot drifts", async () => {
  const middleware = createAuthMiddleware({
    session: {
      findUnique: async () =>
        buildSessionRecord({
          roleCodeSnapshot: "agent",
          membership: {
            ...buildSessionRecord().membership,
            role: {
              code: "manager",
              permissions: [
                {
                  permission: {
                    code: "customer.read"
                  }
                }
              ]
            }
          }
        })
    }
  } as never);

  const token = tokenService.issueAccessToken({
    userId: "user-1",
    tenantId: "tenant-1",
    membershipId: "membership-1",
    sessionId: "session-1",
    sessionVersion: 1
  });

  const req = {
    header: (name: string) => (name === "authorization" ? `Bearer ${token}` : undefined)
  } as unknown as RequestContextRequest;

  let nextError: unknown;
  await middleware(req, {} as never, (error?: unknown) => {
    nextError = error;
  });

  assert.ok(nextError instanceof AppError);
  assert.equal(nextError.code, "STALE_ACCESS_TOKEN");
});
