import { Prisma, PrismaClient } from "@prisma/client";
import type { DuplicateCandidate } from "../domain/customer.types.js";
import type {
  BulkImportCustomerInput,
  CreateCustomerInput,
  CustomerListQueryInput,
  UpdateCustomerInput
} from "../transport/customer.schemas.js";

function customerInclude() {
  return {
    kycRecord: true,
    addresses: {
      where: { deletedAt: null }
    },
    employments: {
      where: { deletedAt: null }
    },
    guarantors: {
      where: { deletedAt: null }
    },
    references: {
      where: { deletedAt: null }
    },
    documents: {
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" as const }
    },
    communications: {
      where: { deletedAt: null },
      orderBy: { happenedAt: "desc" as const }
    },
    recoveryHistory: {
      where: { deletedAt: null },
      orderBy: { happenedAt: "desc" as const }
    },
    riskProfiles: {
      where: { deletedAt: null },
      orderBy: { effectiveAt: "desc" as const }
    },
    aiSummaries: {
      where: { deletedAt: null },
      orderBy: { generatedAt: "desc" as const }
    },
    timelineEvents: {
      where: { deletedAt: null },
      orderBy: { happenedAt: "desc" as const }
    }
  };
}

function customerListInclude() {
  return {
    riskProfiles: {
      where: { deletedAt: null },
      orderBy: { effectiveAt: "desc" as const },
      take: 1
    },
    aiSummaries: {
      where: { deletedAt: null },
      orderBy: { generatedAt: "desc" as const },
      take: 1
    }
  };
}

type CustomerListItem = Prisma.CustomerGetPayload<{
  include: ReturnType<typeof customerListInclude>;
}>;

export class CustomerRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async listCustomers(tenantId: string, filters: CustomerListQueryInput): Promise<CustomerListItem[]> {
    const where: Prisma.CustomerWhereInput = {
      tenantId,
      deletedAt: null,
      ...(filters.search
        ? {
            OR: [
              { fullName: { contains: filters.search } },
              { phone: { contains: filters.search } },
              { email: { contains: filters.search } },
              { externalCustomerCode: { contains: filters.search } }
            ]
          }
        : {}),
      ...(filters.status ? { status: filters.status as never } : {}),
      ...(filters.delinquencyBucket ? { delinquencyBucket: filters.delinquencyBucket } : {}),
      ...(filters.riskLevel
        ? {
            riskProfiles: {
              some: {
                deletedAt: null,
                riskLevel: filters.riskLevel as never
              }
            }
          }
        : {})
    };

    return this.prisma.customer.findMany({
      where,
      include: customerListInclude(),
      orderBy: { updatedAt: "desc" }
    });
  }

  async createCustomer(tenantId: string, input: CreateCustomerInput) {
    const fullName = `${input.firstName} ${input.lastName}`.trim();

    return this.prisma.customer.create({
      data: {
        tenantId,
        externalCustomerCode: input.externalCustomerCode,
        firstName: input.firstName,
        lastName: input.lastName,
        fullName,
        email: input.email,
        phone: input.phone,
        alternatePhone: input.alternatePhone,
        dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : undefined,
        gender: input.gender,
        delinquencyBucket: input.delinquencyBucket,
        primaryBranch: input.primaryBranch,
        recoveryStage: input.recoveryStage,
        kycRecord: input.kyc
          ? {
              create: {
                tenantId,
                ...input.kyc,
                verifiedAt:
                  input.kyc.kycStatus === "VERIFIED" ? new Date() : undefined
              }
            }
          : undefined,
        addresses: input.addresses.length
          ? {
              create: input.addresses.map((address) => ({
                tenantId,
                ...address
              }))
            }
          : undefined,
        employments: input.employments.length
          ? {
              create: input.employments.map((employment) => ({
                tenantId,
                ...employment,
                monthlyIncome:
                  typeof employment.monthlyIncome === "number"
                    ? new Prisma.Decimal(employment.monthlyIncome)
                    : undefined
              }))
            }
          : undefined,
        guarantors: input.guarantors.length
          ? {
              create: input.guarantors.map((guarantor) => ({
                tenantId,
                ...guarantor
              }))
            }
          : undefined,
        references: input.references.length
          ? {
              create: input.references.map((reference) => ({
                tenantId,
                ...reference
              }))
            }
          : undefined,
        riskProfiles: input.riskProfile
          ? {
              create: {
                tenantId,
                ...input.riskProfile
              }
            }
          : undefined,
        aiSummaries: input.aiSummary
          ? {
              create: {
                tenantId,
                ...input.aiSummary
              }
            }
          : undefined,
        timelineEvents: {
          create: {
            tenantId,
            eventType: "CUSTOMER_CREATED",
            title: "Customer created",
            description: "Customer record created in Customer Management",
            sourceModule: "customer",
            happenedAt: new Date()
          }
        }
      },
      include: customerInclude()
    });
  }

  async getCustomerById(tenantId: string, customerId: string) {
    return this.prisma.customer.findFirst({
      where: {
        id: customerId,
        tenantId,
        deletedAt: null
      },
      include: customerInclude()
    });
  }

  async updateCustomer(tenantId: string, customerId: string, input: UpdateCustomerInput) {
    const existing = await this.getCustomerById(tenantId, customerId);
    if (!existing) {
      return null;
    }

    const nextFirstName = input.firstName ?? existing.firstName;
    const nextLastName = input.lastName ?? existing.lastName;

    await this.prisma.customer.update({
      where: { id: customerId },
      data: {
        externalCustomerCode: input.externalCustomerCode ?? existing.externalCustomerCode,
        firstName: nextFirstName,
        lastName: nextLastName,
        fullName: `${nextFirstName} ${nextLastName}`.trim(),
        email: input.email ?? existing.email,
        phone: input.phone ?? existing.phone,
        alternatePhone: input.alternatePhone ?? existing.alternatePhone,
        dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : existing.dateOfBirth,
        gender: input.gender ?? existing.gender,
        delinquencyBucket: input.delinquencyBucket ?? existing.delinquencyBucket,
        primaryBranch: input.primaryBranch ?? existing.primaryBranch,
        recoveryStage: input.recoveryStage ?? existing.recoveryStage,
        version: { increment: 1 }
      }
    });

    if (input.kyc) {
      await this.prisma.kycRecord.upsert({
        where: { customerId },
        create: {
          tenantId,
          customerId,
          ...input.kyc,
          verifiedAt: input.kyc.kycStatus === "VERIFIED" ? new Date() : undefined
        },
        update: {
          ...input.kyc,
          verifiedAt: input.kyc.kycStatus === "VERIFIED" ? new Date() : undefined,
          version: { increment: 1 }
        }
      });
    }

    await this.prisma.customerTimelineEvent.create({
      data: {
        tenantId,
        customerId,
        eventType: "CUSTOMER_UPDATED",
        title: "Customer updated",
        description: "Customer profile details were updated",
        sourceModule: "customer",
        happenedAt: new Date()
      }
    });

    return this.getCustomerById(tenantId, customerId);
  }

  async findDuplicates(tenantId: string, customerId: string): Promise<DuplicateCandidate[]> {
    const customer = await this.prisma.customer.findFirst({
      where: { id: customerId, tenantId, deletedAt: null },
      include: { kycRecord: true }
    });

    if (!customer) {
      return [];
    }

    const candidates = await this.prisma.customer.findMany({
      where: {
        tenantId,
        deletedAt: null,
        id: { not: customerId },
        OR: [
          customer.email ? { email: customer.email } : undefined,
          customer.phone ? { phone: customer.phone } : undefined,
          customer.externalCustomerCode
            ? { externalCustomerCode: customer.externalCustomerCode }
            : undefined,
          {
            fullName: {
              contains: customer.lastName,
              mode: "insensitive"
            }
          }
        ].filter(Boolean) as Prisma.CustomerWhereInput[]
      },
      include: {
        kycRecord: true
      }
    });

    return candidates
      .map((candidate) => {
        const signals: string[] = [];
        let duplicateScore = 0;

        if (customer.email && candidate.email && customer.email === candidate.email) {
          signals.push("EMAIL_MATCH");
          duplicateScore += 35;
        }

        if (customer.phone && candidate.phone && customer.phone === candidate.phone) {
          signals.push("PHONE_MATCH");
          duplicateScore += 35;
        }

        if (
          customer.kycRecord?.documentNumber &&
          candidate.kycRecord?.documentNumber &&
          customer.kycRecord.documentNumber === candidate.kycRecord.documentNumber
        ) {
          signals.push("KYC_MATCH");
          duplicateScore += 50;
        }

        if (customer.fullName.toLowerCase() === candidate.fullName.toLowerCase()) {
          signals.push("NAME_MATCH");
          duplicateScore += 20;
        }

        return {
          id: candidate.id,
          fullName: candidate.fullName,
          email: candidate.email,
          phone: candidate.phone,
          duplicateScore,
          signals
        };
      })
      .filter((candidate) => candidate.duplicateScore > 0)
      .sort((a, b) => b.duplicateScore - a.duplicateScore);
  }

  async bulkImport(tenantId: string, input: BulkImportCustomerInput) {
    const results = [];

    for (const row of input.rows) {
      const created = await this.createCustomer(tenantId, row);
      results.push({
        id: created.id,
        fullName: created.fullName,
        status: "IMPORTED"
      });
    }

    return {
      importedCount: results.length,
      rows: results
    };
  }

  async exportCustomers(tenantId: string, filters: CustomerListQueryInput) {
    const customers = await this.listCustomers(tenantId, filters);
    return customers.map((customer) => ({
      id: customer.id,
      externalCustomerCode: customer.externalCustomerCode,
      fullName: customer.fullName,
      email: customer.email,
      phone: customer.phone,
      delinquencyBucket: customer.delinquencyBucket,
      primaryBranch: customer.primaryBranch,
      status: customer.status,
      updatedAt: customer.updatedAt
    }));
  }
}
