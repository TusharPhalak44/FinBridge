import bcrypt from "bcryptjs";
import { AppError } from "../../../core/errors/app-error.js";
import type { RequestContextRequest } from "../../../core/http/request-context.js";
import { tokenService } from "../../../core/security/token.service.js";
import { AuditService } from "../../audit/application/audit.service.js";
import { AuthRepository } from "../infrastructure/auth.repository.js";
import type { LoginInput, LogoutInput, RefreshInput } from "../transport/auth.schemas.js";

export class AuthService {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly auditService: AuditService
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
      role: membership.role,
      permissions: membership.permissions,
      sessionId: crypto.randomUUID()
    };

    const accessToken = tokenService.issueAccessToken(authContext);
    const refreshToken = tokenService.issueRefreshToken(authContext);
    const refreshTokenHash = tokenService.hashRefreshToken(refreshToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const session = await this.authRepository.createSession({
      tenantId: membership.tenantId,
      userId: user.id,
      membershipId: membership.id,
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
    const session = await this.authRepository.findActiveSessionByHash(refreshTokenHash);

    if (!session || session.id !== payload.sessionId || session.expiresAt < new Date()) {
      throw new AppError(401, "INVALID_REFRESH_TOKEN", "The refresh token is invalid or expired");
    }

    await this.authRepository.revokeSession(session.id);

    const nextContext = {
      userId: payload.userId,
      tenantId: payload.tenantId,
      membershipId: payload.membershipId,
      role: payload.role,
      permissions: payload.permissions,
      sessionId: crypto.randomUUID()
    };

    const accessToken = tokenService.issueAccessToken(nextContext);
    const refreshToken = tokenService.issueRefreshToken(nextContext);

    await this.authRepository.createSession({
      tenantId: payload.tenantId,
      userId: payload.userId,
      membershipId: payload.membershipId,
      refreshTokenHash: tokenService.hashRefreshToken(refreshToken),
      userAgent: request.header("user-agent") ?? undefined,
      ipAddress: request.ip,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });

    await this.auditService.record({
      tenantId: payload.tenantId,
      actorUserId: payload.userId,
      action: "auth.refresh",
      resourceType: "session",
      resourceId: nextContext.sessionId,
      requestId: request.requestId
    });

    return { accessToken, refreshToken };
  }

  async logout(input: LogoutInput, request: RequestContextRequest): Promise<void> {
    const payload = tokenService.verifyRefreshToken(input.refreshToken);
    const session = await this.authRepository.findActiveSessionByHash(
      tokenService.hashRefreshToken(input.refreshToken)
    );

    if (!session) {
      throw new AppError(401, "INVALID_REFRESH_TOKEN", "The refresh token is invalid or expired");
    }

    await this.authRepository.revokeSession(session.id);
    await this.auditService.record({
      tenantId: payload.tenantId,
      actorUserId: payload.userId,
      action: "auth.logout",
      resourceType: "session",
      resourceId: session.id,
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
      role: request.auth.role,
      permissions: request.auth.permissions
    };
  }
}
