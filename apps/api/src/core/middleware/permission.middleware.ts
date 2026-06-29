import type { NextFunction, Response } from "express";
import { AppError } from "../errors/app-error.js";
import type { RequestContextRequest } from "../http/request-context.js";

export function requirePermission(permission: string) {
  return (req: RequestContextRequest, _res: Response, next: NextFunction): void => {
    if (!req.auth) {
      next(new AppError(401, "UNAUTHORIZED", "Authentication is required"));
      return;
    }

    if (!req.auth.permissions.includes(permission)) {
      next(new AppError(403, "FORBIDDEN", "You do not have permission to access this resource"));
      return;
    }

    next();
  };
}
