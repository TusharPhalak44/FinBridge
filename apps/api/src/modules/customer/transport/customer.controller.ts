import type { Response } from "express";
import type { RequestContextRequest } from "../../../core/http/request-context.js";
import { CustomerService } from "../application/customer.service.js";
import {
  bulkImportCustomerSchema,
  createCustomerSchema,
  customerListQuerySchema,
  updateCustomerSchema
} from "./customer.schemas.js";

export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  private getCustomerId(req: RequestContextRequest): string {
    const { customerId } = req.params;
    return Array.isArray(customerId) ? customerId[0] : customerId;
  }

  list = async (req: RequestContextRequest, res: Response): Promise<void> => {
    const query = customerListQuerySchema.parse(req.query);
    const customers = await this.customerService.listCustomers(query, req);
    res.status(200).json(customers);
  };

  create = async (req: RequestContextRequest, res: Response): Promise<void> => {
    const payload = createCustomerSchema.parse(req.body);
    const customer = await this.customerService.createCustomer(payload, req);
    res.status(201).json(customer);
  };

  getById = async (req: RequestContextRequest, res: Response): Promise<void> => {
    const customer = await this.customerService.getCustomer(this.getCustomerId(req), req);
    res.status(200).json(customer);
  };

  update = async (req: RequestContextRequest, res: Response): Promise<void> => {
    const payload = updateCustomerSchema.parse(req.body);
    const customer = await this.customerService.updateCustomer(this.getCustomerId(req), payload, req);
    res.status(200).json(customer);
  };

  duplicates = async (req: RequestContextRequest, res: Response): Promise<void> => {
    const result = await this.customerService.findDuplicates(this.getCustomerId(req), req);
    res.status(200).json(result);
  };

  bulkImport = async (req: RequestContextRequest, res: Response): Promise<void> => {
    const payload = bulkImportCustomerSchema.parse(req.body);
    const result = await this.customerService.bulkImport(payload, req);
    res.status(200).json(result);
  };

  export = async (req: RequestContextRequest, res: Response): Promise<void> => {
    const query = customerListQuerySchema.parse(req.query);
    const result = await this.customerService.exportCustomers(query, req);
    res.status(200).json(result);
  };
}
