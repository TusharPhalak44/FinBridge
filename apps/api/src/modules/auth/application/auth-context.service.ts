import { AppError } from "../../../core/errors/app-error.js";
import type { AuthContext } from "../../../core/http/request-context.js";
import type { AccessTokenPayload, RefreshTokenPayload } from "../../../core/security/token.service.js";
import { AuthRepository } from "../infrastructure/auth.repository.js";

export class AuthContextService {
  constructor(private readonly authRepository: AuthRepository) {}

  async validateAccessTokenPayload(payload: AccessTokenPayload): Promise<AuthContext> {
    const sessionContext = await this.authRepository.resolveSessionAuthContext(payload.sessionId);
    this.assertSessionContextMatchesPayload(sessionContext, payload);

    if (payload.sessionVersion !== sessionContext.sessionVersion) {
      throw new AppError(401, "STALE_ACCESS_TOKEN", "The access token is stale and must be refreshed");
    }

    if (sessionContext.roleCodeSnapshot !== sessionContext.membership.role) {
      throw new AppError(401, "STALE_ACCESS_TOKEN", "The access token is stale and must be refreshed");
    }

    return {
      userId: sessionContext.user.id,
      tenantId: sessionContext.membership.tenantId,
      membershipId: sessionContext.membership.id,
      sessionId: sessionContext.sessionId,
      sessionVersion: sessionContext.sessionVersion,
      role: sessionContext.membership.role,
      permissions: sessionContext.membership.permissions
    };
  }

  async validateRefreshTokenPayload(payload: RefreshTokenPayload, refreshTokenHash: string) {
    const sessionRecord = await this.authRepository.findSessionById(payload.sessionId);

    if (!sessionRecord || sessionRecord.refreshTokenHash !== refreshTokenHash || sessionRecord.revokedAt) {
      throw new AppError(401, "INVALID_REFRESH_TOKEN", "The refresh token is invalid or expired");
    }

    const sessionContext = await this.authRepository.resolveSessionAuthContext(payload.sessionId);
    this.assertSessionContextMatchesPayload(sessionContext, payload);

    if (payload.sessionVersion !== sessionContext.sessionVersion) {
      throw new AppError(401, "STALE_REFRESH_TOKEN", "The refresh token is stale and must be reissued");
    }

    if (sessionRecord.expiresAt < new Date()) {
      throw new AppError(401, "INVALID_REFRESH_TOKEN", "The refresh token is invalid or expired");
    }

    return sessionContext;
  }

  private assertSessionContextMatchesPayload(
    sessionContext: Awaited<ReturnType<AuthRepository["resolveSessionAuthContext"]>>,
    payload: AccessTokenPayload | RefreshTokenPayload
  ): asserts sessionContext is NonNullable<typeof sessionContext> {
    if (!sessionContext) {
      throw new AppError(401, "INVALID_SESSION", "The session no longer exists");
    }

    if (sessionContext.sessionId !== payload.sessionId) {
      throw new AppError(401, "INVALID_SESSION", "The session is invalid");
    }

    if (sessionContext.tenantId !== payload.tenantId || sessionContext.user.id !== payload.userId) {
      throw new AppError(401, "INVALID_SESSION", "The session is invalid");
    }

    if (sessionContext.membership.id !== payload.membershipId) {
      throw new AppError(401, "INVALID_SESSION", "The session membership is invalid");
    }

    if (sessionContext.user.status !== "ACTIVE") {
      throw new AppError(403, "USER_DISABLED", "This user account is not active");
    }

    if (sessionContext.membership.status !== "ACTIVE") {
      throw new AppError(403, "MEMBERSHIP_REQUIRED", "No active tenant membership was found");
    }

    if (sessionContext.membership.tenant.status !== "ACTIVE") {
      throw new AppError(403, "TENANT_DISABLED", "This tenant is not active");
    }
  }
}
