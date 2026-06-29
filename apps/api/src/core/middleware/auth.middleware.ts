import type { NextFunction, Response } from "express";
import { AppError } from "../errors/app-error.js";
import type { RequestContextRequest } from "../http/request-context.js";
import { tokenService } from "../security/token.service.js";

export function authMiddleware(req: RequestContextRequest, _res: Response, next: NextFunction): void {
  const authorization = req.header("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    next(new AppError(401, "UNAUTHORIZED", "Authentication is required"));
    return;
  }

  const token = authorization.replace("Bearer ", "").trim();

  try {
    req.auth = tokenService.verifyAccessToken(token);
    next();
  } catch {
    next(new AppError(401, "INVALID_TOKEN", "The access token is invalid or expired"));
  }
}
