import { PrismaClient } from "@prisma/client";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import type { NextFunction, Request, Response } from "express";
import { env } from "./config/env.js";
import { logger } from "./core/logging/logger.js";
import { errorHandler } from "./core/middleware/error-handler.middleware.js";
import { requestIdMiddleware } from "./core/middleware/request-id.middleware.js";
import { createAiAssistantRoutes } from "./modules/ai-assistant/transport/ai-assistant.routes.js";
import { createAuthRoutes } from "./modules/auth/transport/auth.routes.js";
import { createCustomerRoutes } from "./modules/customer/transport/customer.routes.js";

export function createApp(prisma: PrismaClient) {
  const app = express();

  const swaggerSpec = swaggerJsdoc({
    definition: {
      openapi: "3.0.0",
      info: {
        title: "FinBridge API",
        version: "1.0.0"
      }
    },
    apis: ["./src/modules/**/*.ts"]
  });

  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(express.json());
  app.use(requestIdMiddleware);
  app.use((req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();

    res.on("finish", () => {
      logger.info(
        {
          method: req.method,
          path: req.originalUrl,
          statusCode: res.statusCode,
          durationMs: Date.now() - start,
          requestId: req.header("x-request-id")
        },
        "HTTP request completed"
      );
    });

    next();
  });

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.use("/api/v1/auth", createAuthRoutes(prisma));
  app.use("/api/v1/ai-assistant", createAiAssistantRoutes(prisma));
  app.use("/api/v1/customers", createCustomerRoutes(prisma));

  app.use(errorHandler);

  return app;
}
