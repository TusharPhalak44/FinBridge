import { z } from "zod";

const addressSchema = z.object({
  addressType: z.string().min(2),
  line1: z.string().min(2),
  line2: z.string().optional(),
  city: z.string().min(2),
  state: z.string().min(2),
  postalCode: z.string().min(3),
  country: z.string().default("India"),
  isPrimary: z.boolean().default(false)
});

const employmentSchema = z.object({
  employerName: z.string().min(2),
  employmentType: z.string().min(2),
  designation: z.string().optional(),
  monthlyIncome: z.number().nonnegative().optional(),
  workPhone: z.string().optional(),
  yearsEmployed: z.number().int().nonnegative().optional()
});

const contactPartySchema = z.object({
  fullName: z.string().min(2),
  relationType: z.string().min(2),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  addressSummary: z.string().optional()
});

const kycSchema = z.object({
  kycStatus: z.enum(["PENDING", "VERIFIED", "REJECTED"]).default("PENDING"),
  documentType: z.string().optional(),
  documentNumber: z.string().optional(),
  verificationScore: z.number().int().min(0).max(100).optional(),
  verifiedBy: z.string().optional()
});

const riskProfileSchema = z.object({
  riskLevel: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),
  score: z.number().int().min(0).max(100),
  collectability: z.string().optional(),
  fraudRisk: z.string().optional(),
  willingnessToPay: z.string().optional(),
  recommendation: z.string().optional()
});

const aiSummarySchema = z.object({
  summary: z.string().min(10),
  confidenceScore: z.number().int().min(0).max(100),
  modelName: z.string().optional()
});

export const customerListQuerySchema = z.object({
  search: z.string().optional(),
  riskLevel: z.string().optional(),
  status: z.string().optional(),
  delinquencyBucket: z.string().optional()
});

export const createCustomerSchema = z.object({
  externalCustomerCode: z.string().optional(),
  firstName: z.string().min(2),
  lastName: z.string().min(1),
  email: z.string().email().optional(),
  phone: z.string().min(6).optional(),
  alternatePhone: z.string().optional(),
  dateOfBirth: z.string().datetime().optional(),
  gender: z.string().optional(),
  delinquencyBucket: z.string().optional(),
  primaryBranch: z.string().optional(),
  recoveryStage: z.string().optional(),
  kyc: kycSchema.optional(),
  addresses: z.array(addressSchema).default([]),
  employments: z.array(employmentSchema).default([]),
  guarantors: z.array(contactPartySchema).default([]),
  references: z.array(contactPartySchema).default([]),
  riskProfile: riskProfileSchema.optional(),
  aiSummary: aiSummarySchema.optional()
});

export const updateCustomerSchema = createCustomerSchema.partial();

export const bulkImportCustomerSchema = z.object({
  rows: z.array(createCustomerSchema).min(1)
});

export type CustomerListQueryInput = z.infer<typeof customerListQuerySchema>;
export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
export type BulkImportCustomerInput = z.infer<typeof bulkImportCustomerSchema>;
