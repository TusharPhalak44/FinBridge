import type { PrismaClient } from "@prisma/client";
import type { NextFunction, Response } from "express";
import { AppError } from "../errors/app-error.js";
import type { RequestContextRequest } from "../http/request-context.js";
import { tokenService } from "../security/token.service.js";
import { AuthContextService } from "../../modules/auth/application/auth-context.service.js";
import { AuthRepository } from "../../modules/auth/infrastructure/auth.repository.js";

export function createAuthMiddleware(prisma: PrismaClient) {
  const authRepository = new AuthRepository(prisma);
  const authContextService = new AuthContextService(authRepository);

  return async (req: RequestContextRequest, _res: Response, next: NextFunction): Promise<void> => {
    const authorization = req.header("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      next(new AppError(401, "UNAUTHORIZED", "Authentication is required"));
      return;
    }

    const token = authorization.replace("Bearer ", "").trim();

    try {
      const payload = tokenService.verifyAccessToken(token);
      req.auth = await authContextService.validateAccessTokenPayload(payload);
      next();
    } catch (error) {
      next(
        error instanceof AppError
          ? error
          : new AppError(401, "INVALID_TOKEN", "The access token is invalid or expired")
      );
    }
  };
}
