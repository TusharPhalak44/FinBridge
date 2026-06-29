import { PrismaClient } from "@prisma/client";
import { Router } from "express";
import { createAuthMiddleware } from "../../../core/middleware/auth.middleware.js";
import { requirePermission } from "../../../core/middleware/permission.middleware.js";
import { AuditService } from "../../audit/application/audit.service.js";
import { CustomerService } from "../application/customer.service.js";
import { CustomerRepository } from "../infrastructure/customer.repository.js";
import { CustomerController } from "./customer.controller.js";

export function createCustomerRoutes(prisma: PrismaClient): Router {
  const customerRouter = Router();
  const auditService = new AuditService(prisma);
  const customerRepository = new CustomerRepository(prisma);
  const customerService = new CustomerService(customerRepository, auditService);
  const controller = new CustomerController(customerService);
  const authMiddleware = createAuthMiddleware(prisma);

  customerRouter.use(authMiddleware);

  /**
   * @openapi
   * /api/v1/customers:
   *   get:
   *     tags: [Customers]
   *     summary: List customers
   */
  customerRouter.get("/", requirePermission("customer.read"), controller.list);
  customerRouter.post("/", requirePermission("customer.create"), controller.create);
  customerRouter.get("/export", requirePermission("customer.export"), controller.export);
  customerRouter.post("/import", requirePermission("customer.import"), controller.bulkImport);
  customerRouter.get("/:customerId", requirePermission("customer.read"), controller.getById);
  customerRouter.put("/:customerId", requirePermission("customer.update"), controller.update);
  customerRouter.get(
    "/:customerId/duplicates",
    requirePermission("customer.read"),
    controller.duplicates
  );

  return customerRouter;
}
