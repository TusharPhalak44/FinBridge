import { AppError } from "../../../core/errors/app-error.js";
import type { RequestContextRequest } from "../../../core/http/request-context.js";
import { AuditService } from "../../audit/application/audit.service.js";
import type {
  BulkImportCustomerInput,
  CreateCustomerInput,
  CustomerListQueryInput,
  UpdateCustomerInput
} from "../transport/customer.schemas.js";
import { CustomerRepository } from "../infrastructure/customer.repository.js";

export class CustomerService {
  constructor(
    private readonly customerRepository: CustomerRepository,
    private readonly auditService: AuditService
  ) {}

  async listCustomers(query: CustomerListQueryInput, request: RequestContextRequest) {
    const tenantId = this.requireTenant(request);
    return this.customerRepository.listCustomers(tenantId, query);
  }

  async createCustomer(input: CreateCustomerInput, request: RequestContextRequest) {
    const tenantId = this.requireTenant(request);
    const customer = await this.customerRepository.createCustomer(tenantId, input);

    await this.auditService.record({
      tenantId,
      actorUserId: request.auth?.userId,
      action: "customer.create",
      resourceType: "customer",
      resourceId: customer.id,
      requestId: request.requestId,
      metadata: {
        fullName: customer.fullName
      }
    });

    return customer;
  }

  async getCustomer(customerId: string, request: RequestContextRequest) {
    const tenantId = this.requireTenant(request);
    const customer = await this.customerRepository.getCustomerById(tenantId, customerId);

    if (!customer) {
      throw new AppError(404, "CUSTOMER_NOT_FOUND", "Customer not found");
    }

    return customer;
  }

  async updateCustomer(customerId: string, input: UpdateCustomerInput, request: RequestContextRequest) {
    const tenantId = this.requireTenant(request);
    const customer = await this.customerRepository.updateCustomer(tenantId, customerId, input);

    if (!customer) {
      throw new AppError(404, "CUSTOMER_NOT_FOUND", "Customer not found");
    }

    await this.auditService.record({
      tenantId,
      actorUserId: request.auth?.userId,
      action: "customer.update",
      resourceType: "customer",
      resourceId: customerId,
      requestId: request.requestId
    });

    return customer;
  }

  async findDuplicates(customerId: string, request: RequestContextRequest) {
    const tenantId = this.requireTenant(request);
    const candidates = await this.customerRepository.findDuplicates(tenantId, customerId);

    return {
      customerId,
      duplicateCount: candidates.length,
      candidates
    };
  }

  async bulkImport(input: BulkImportCustomerInput, request: RequestContextRequest) {
    const tenantId = this.requireTenant(request);
    const result = await this.customerRepository.bulkImport(tenantId, input);

    await this.auditService.record({
      tenantId,
      actorUserId: request.auth?.userId,
      action: "customer.import",
      resourceType: "customer_bulk_import",
      requestId: request.requestId,
      metadata: {
        importedCount: result.importedCount
      }
    });

    return result;
  }

  async exportCustomers(query: CustomerListQueryInput, request: RequestContextRequest) {
    const tenantId = this.requireTenant(request);
    const rows = await this.customerRepository.exportCustomers(tenantId, query);

    await this.auditService.record({
      tenantId,
      actorUserId: request.auth?.userId,
      action: "customer.export",
      resourceType: "customer_export",
      requestId: request.requestId,
      metadata: {
        rowCount: rows.length
      }
    });

    return {
      exportedAt: new Date().toISOString(),
      rowCount: rows.length,
      rows
    };
  }

  private requireTenant(request: RequestContextRequest): string {
    if (!request.auth?.tenantId) {
      throw new AppError(401, "UNAUTHORIZED", "Authenticated tenant context is required");
    }

    return request.auth.tenantId;
  }
}
