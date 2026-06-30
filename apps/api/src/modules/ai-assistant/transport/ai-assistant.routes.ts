import { PrismaClient } from "@prisma/client";
import { Router } from "express";
import { createAuthMiddleware } from "../../../core/middleware/auth.middleware.js";
import { requirePermission } from "../../../core/middleware/permission.middleware.js";
import { AuditService } from "../../audit/application/audit.service.js";
import { CustomerRepository } from "../../customer/infrastructure/customer.repository.js";
import { AiAssistantService } from "../application/ai-assistant.service.js";
import { AiAssistantController } from "./ai-assistant.controller.js";

export function createAiAssistantRoutes(prisma: PrismaClient): Router {
  const aiRouter = Router();
  const auditService = new AuditService(prisma);
  const customerRepository = new CustomerRepository(prisma);
  const aiAssistantService = new AiAssistantService(customerRepository, auditService);
  const controller = new AiAssistantController(aiAssistantService);
  const authMiddleware = createAuthMiddleware(prisma);

  aiRouter.use(authMiddleware);

  aiRouter.get("/capabilities", requirePermission("ai.assistant.read"), controller.capabilities);
  aiRouter.get(
    "/customers/:customerId/context-bundle",
    requirePermission("ai.assistant.read"),
    controller.customerBundle
  );
  aiRouter.post(
    "/customers/:customerId/summary",
    requirePermission("ai.assistant.read"),
    controller.summarizeCustomer
  );
  aiRouter.post(
    "/customers/:customerId/risk-assessment",
    requirePermission("ai.assistant.read"),
    controller.riskAssessment
  );
  aiRouter.post(
    "/customers/:customerId/recovery-probability",
    requirePermission("ai.assistant.read"),
    controller.recoveryProbability
  );
  aiRouter.post(
    "/customers/:customerId/settlement-recommendation",
    requirePermission("ai.assistant.read"),
    controller.settlementRecommendation
  );
  aiRouter.post(
    "/customers/:customerId/next-best-action",
    requirePermission("ai.assistant.read"),
    controller.nextBestAction
  );
  aiRouter.post(
    "/customers/:customerId/generate-message",
    requirePermission("ai.assistant.generate"),
    controller.generateMessage
  );
  aiRouter.post(
    "/customers/:customerId/manager-recommendation",
    requirePermission("ai.assistant.read"),
    controller.managerRecommendation
  );
  aiRouter.post(
    "/customers/:customerId/predict-ptp-success",
    requirePermission("ai.assistant.read"),
    controller.predictPtpSuccess
  );
  aiRouter.post("/call-summary", requirePermission("ai.assistant.read"), controller.callSummary);
  aiRouter.post(
    "/sentiment-analysis",
    requirePermission("ai.assistant.read"),
    controller.sentimentAnalysis
  );
  aiRouter.get("/search", requirePermission("ai.assistant.search"), controller.naturalLanguageSearch);
  aiRouter.post("/chat", requirePermission("ai.assistant.chat"), controller.chatAssistant);

  return aiRouter;
}
