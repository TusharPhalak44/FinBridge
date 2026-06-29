import bcrypt from "bcryptjs";
import { AppError } from "../../../core/errors/app-error.js";
import type { RequestContextRequest } from "../../../core/http/request-context.js";
import { tokenService } from "../../../core/security/token.service.js";
import { AuditService } from "../../audit/application/audit.service.js";
import { AuthContextService } from "./auth-context.service.js";
import { AuthRepository } from "../infrastructure/auth.repository.js";
import type { LoginInput, LogoutInput, RefreshInput } from "../transport/auth.schemas.js";

export class AuthService {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly auditService: AuditService,
    private readonly authContextService: AuthContextService
  ) {}

  async login(input: LoginInput, request: RequestContextRequest) {
    const user = await this.authRepository.findUserByEmail(input.email.toLowerCase());

    if (!user) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Email or password is incorrect");
    }

    const isPasswordValid = await bcrypt.compare(input.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Email or password is incorrect");
    }

    if (user.status !== "ACTIVE") {
      throw new AppError(403, "USER_DISABLED", "This user account is not active");
    }

    const membership = await this.authRepository.findMembershipForUser(user.id, input.tenantSlug);
    if (!membership) {
      throw new AppError(403, "MEMBERSHIP_REQUIRED", "No active tenant membership was found");
    }

    const authContext = {
      userId: user.id,
      tenantId: membership.tenantId,
      membershipId: membership.id,
      sessionId: crypto.randomUUID(),
      sessionVersion: 1,
      role: membership.role,
      permissions: membership.permissions
    };

    const accessToken = tokenService.issueAccessToken(authContext);
    const refreshToken = tokenService.issueRefreshToken(authContext);
    const refreshTokenHash = tokenService.hashRefreshToken(refreshToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const session = await this.authRepository.createSession({
      tenantId: membership.tenantId,
      userId: user.id,
      membershipId: membership.id,
      sessionVersion: authContext.sessionVersion,
      roleCodeSnapshot: membership.role,
      refreshTokenHash,
      userAgent: request.header("user-agent") ?? undefined,
      ipAddress: request.ip,
      expiresAt
    });

    await this.authRepository.touchUserLastLogin(user.id);

    await this.auditService.record({
      tenantId: membership.tenantId,
      actorUserId: user.id,
      action: "auth.login",
      resourceType: "session",
      resourceId: session.id,
      requestId: request.requestId,
      metadata: {
        tenantSlug: membership.tenant.slug,
        role: membership.role
      }
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName
      },
      tenant: membership.tenant,
      membership: {
        id: membership.id,
        role: membership.role,
        permissions: membership.permissions
      }
    };
  }

  async refresh(input: RefreshInput, request: RequestContextRequest) {
    const payload = tokenService.verifyRefreshToken(input.refreshToken);
    const refreshTokenHash = tokenService.hashRefreshToken(input.refreshToken);
    const sessionContext = await this.authContextService.validateRefreshTokenPayload(
      payload,
      refreshTokenHash
    );

    const nextContext = {
      userId: sessionContext.user.id,
      tenantId: sessionContext.membership.tenantId,
      membershipId: sessionContext.membership.id,
      sessionId: sessionContext.sessionId,
      sessionVersion: sessionContext.sessionVersion + 1,
      role: sessionContext.membership.role,
      permissions: sessionContext.membership.permissions
    };

    const accessToken = tokenService.issueAccessToken(nextContext);
    const refreshToken = tokenService.issueRefreshToken(nextContext);

    await this.authRepository.rotateSession({
      sessionId: sessionContext.sessionId,
      refreshTokenHash: tokenService.hashRefreshToken(refreshToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      roleCodeSnapshot: sessionContext.membership.role,
      userAgent: request.header("user-agent") ?? undefined,
      ipAddress: request.ip
    });

    await this.auditService.record({
      tenantId: sessionContext.membership.tenantId,
      actorUserId: sessionContext.user.id,
      action: "auth.refresh",
      resourceType: "session",
      resourceId: sessionContext.sessionId,
      requestId: request.requestId
    });

    return { accessToken, refreshToken };
  }

  async logout(input: LogoutInput, request: RequestContextRequest): Promise<void> {
    const payload = tokenService.verifyRefreshToken(input.refreshToken);
    const sessionContext = await this.authContextService.validateRefreshTokenPayload(
      payload,
      tokenService.hashRefreshToken(input.refreshToken)
    );

    await this.authRepository.revokeSession(sessionContext.sessionId);
    await this.auditService.record({
      tenantId: sessionContext.membership.tenantId,
      actorUserId: sessionContext.user.id,
      action: "auth.logout",
      resourceType: "session",
      resourceId: sessionContext.sessionId,
      requestId: request.requestId
    });
  }

  async me(request: RequestContextRequest) {
    if (!request.auth) {
      throw new AppError(401, "UNAUTHORIZED", "Authentication is required");
    }

    return {
      userId: request.auth.userId,
      tenantId: request.auth.tenantId,
      membershipId: request.auth.membershipId,
      sessionId: request.auth.sessionId,
      sessionVersion: request.auth.sessionVersion,
      role: request.auth.role,
      permissions: request.auth.permissions
    };
  }
}
