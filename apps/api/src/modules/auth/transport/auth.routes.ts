import { PrismaClient } from "@prisma/client";
import { Router } from "express";
import rateLimit from "express-rate-limit";
import { authMiddleware } from "../../../core/middleware/auth.middleware.js";
import { AuditService } from "../../audit/application/audit.service.js";
import { AuthService } from "../application/auth.service.js";
import { AuthRepository } from "../infrastructure/auth.repository.js";
import { AuthController } from "./auth.controller.js";

export function createAuthRoutes(prisma: PrismaClient): Router {
  const authRouter = Router();
  const auditService = new AuditService(prisma);
  const authRepository = new AuthRepository(prisma);
  const authService = new AuthService(authRepository, auditService);
  const controller = new AuthController(authService);

  const authRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 25,
    standardHeaders: true,
    legacyHeaders: false
  });

  /**
   * @openapi
   * /api/v1/auth/login:
   *   post:
   *     tags: [Auth]
   *     summary: Authenticate a user
   */
  authRouter.post("/login", authRateLimit, controller.login);
  authRouter.post("/refresh", controller.refresh);
  authRouter.post("/logout", controller.logout);
  authRouter.get("/me", authMiddleware, controller.me);

  return authRouter;
}
