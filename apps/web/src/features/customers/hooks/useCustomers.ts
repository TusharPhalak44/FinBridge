import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useAuth } from "../../auth/hooks/useAuth";
import {
  exportCustomers,
  fetchCustomerById,
  fetchCustomerDuplicates,
  fetchCustomers,
  type CustomerListFilters
} from "../api/customersApi";
import type { CustomerDetail, CustomerListItem } from "../../../shared/types/customer";

const mockCustomers: CustomerListItem[] = [
  {
    id: "cust-001",
    externalCustomerCode: "FB-C-1001",
    fullName: "Rahul Sharma",
    email: "rahul.sharma@example.com",
    phone: "+91 9876543210",
    delinquencyBucket: "31-60 DPD",
    primaryBranch: "Mumbai Central",
    status: "ACTIVE",
    updatedAt: new Date().toISOString(),
    riskProfiles: [{ riskLevel: "HIGH", score: 78 }],
    aiSummaries: [{ summary: "High contactability but settlement-sensitive profile.", confidenceScore: 88 }]
  },
  {
    id: "cust-002",
    externalCustomerCode: "FB-C-1002",
    fullName: "Neha Verma",
    email: "neha.verma@example.com",
    phone: "+91 9988776655",
    delinquencyBucket: "0-30 DPD",
    primaryBranch: "Delhi North",
    status: "ACTIVE",
    updatedAt: new Date().toISOString(),
    riskProfiles: [{ riskLevel: "MEDIUM", score: 59 }],
    aiSummaries: [{ summary: "Likely to convert with timely PTP follow-up.", confidenceScore: 84 }]
  }
];

const mockCustomerDetail: CustomerDetail = {
  ...mockCustomers[0],
  firstName: "Rahul",
  lastName: "Sharma",
  alternatePhone: "+91 9123456780",
  dateOfBirth: "1990-05-15T00:00:00.000Z",
  gender: "Male",
  recoveryStage: "Negotiation",
  duplicateRiskScore: 42,
  kycRecord: {
    kycStatus: "VERIFIED",
    documentType: "PAN",
    documentNumber: "ABCDE1234F",
    verificationScore: 92,
    verifiedAt: new Date().toISOString(),
    verifiedBy: "Compliance Officer"
  },
  addresses: [
    {
      id: "addr-1",
      addressType: "Residence",
      line1: "Apartment 10B, Marine Drive",
      city: "Mumbai",
      state: "Maharashtra",
      postalCode: "400002",
      country: "India",
      isPrimary: true
    }
  ],
  employments: [
    {
      id: "emp-1",
      employerName: "Apex Retail Ltd",
      employmentType: "Salaried",
      designation: "Area Manager",
      monthlyIncome: 145000,
      workPhone: "+91 2245678901",
      yearsEmployed: 5
    }
  ],
  guarantors: [
    {
      id: "gua-1",
      fullName: "Amit Sharma",
      relationType: "Brother",
      phone: "+91 9000011111",
      email: "amit.sharma@example.com",
      addressSummary: "Thane, Maharashtra"
    }
  ],
  references: [
    {
      id: "ref-1",
      fullName: "Sonal Mehra",
      relationType: "Colleague",
      phone: "+91 9333355555",
      email: "sonal.mehra@example.com",
      addressSummary: "Andheri East, Mumbai"
    }
  ],
  documents: [
    {
      id: "doc-1",
      documentType: "PAN Copy",
      fileName: "rahul_pan.pdf",
      uploadedBy: "Agent Priya",
      createdAt: new Date().toISOString()
    }
  ],
  communications: [
    {
      id: "com-1",
      communicationType: "Call",
      outcome: "PTP Secured",
      channel: "Dialer",
      agentName: "Priya Nair",
      notes: "Customer committed to pay by Friday afternoon.",
      happenedAt: new Date().toISOString()
    }
  ],
  recoveryHistory: [
    {
      id: "rec-1",
      actionType: "Settlement Discussion",
      outcome: "Pending Review",
      amount: 42000,
      promiseDate: new Date().toISOString(),
      settlementPercent: 18,
      notes: "Customer requested revised settlement proposal.",
      happenedAt: new Date().toISOString()
    }
  ],
  timelineEvents: [
    {
      id: "evt-1",
      eventType: "CUSTOMER_CREATED",
      title: "Customer onboarded to collections",
      description: "Imported into FinBridge from legacy CRM",
      sourceModule: "customer",
      happenedAt: new Date().toISOString()
    },
    {
      id: "evt-2",
      eventType: "PTP_SECURED",
      title: "Promise to pay secured",
      description: "Customer committed to payment by Friday",
      sourceModule: "recovery",
      happenedAt: new Date().toISOString()
    }
  ]
};

export function useCustomers(filters: CustomerListFilters) {
  const {
    auth: { accessToken }
  } = useAuth();

  return useQuery({
    queryKey: ["customers", accessToken, filters],
    queryFn: async () => {
      if (!accessToken) {
        return mockCustomers;
      }

      try {
        return await fetchCustomers(accessToken, filters);
      } catch {
        return mockCustomers;
      }
    }
  });
}

export function useCustomer(customerId: string) {
  const {
    auth: { accessToken }
  } = useAuth();

  return useQuery({
    queryKey: ["customer", accessToken, customerId],
    queryFn: async () => {
      if (!accessToken) {
        return mockCustomerDetail;
      }

      try {
        return await fetchCustomerById(accessToken, customerId);
      } catch {
        return mockCustomerDetail;
      }
    },
    enabled: Boolean(customerId)
  });
}

export function useCustomerDuplicates(customerId: string) {
  const {
    auth: { accessToken }
  } = useAuth();

  return useQuery({
    queryKey: ["customer-duplicates", accessToken, customerId],
    queryFn: async () => {
      if (!accessToken) {
        return {
          customerId,
          duplicateCount: 1,
          candidates: [
            {
              id: "cust-099",
              fullName: "Rahul Sharma",
              email: "rahul.sharma@example.com",
              phone: "+91 9876543210",
              duplicateScore: 70,
              signals: ["EMAIL_MATCH", "PHONE_MATCH"]
            }
          ]
        };
      }

      try {
        return await fetchCustomerDuplicates(accessToken, customerId);
      } catch {
        return {
          customerId,
          duplicateCount: 1,
          candidates: [
            {
              id: "cust-099",
              fullName: "Rahul Sharma",
              email: "rahul.sharma@example.com",
              phone: "+91 9876543210",
              duplicateScore: 70,
              signals: ["EMAIL_MATCH", "PHONE_MATCH"]
            }
          ]
        };
      }
    },
    enabled: Boolean(customerId)
  });
}

export function useCustomerExport(filters: CustomerListFilters) {
  const {
    auth: { accessToken }
  } = useAuth();

  return useMemo(() => {
    return async () => {
      if (!accessToken) {
        return { exportedAt: new Date().toISOString(), rowCount: mockCustomers.length, rows: mockCustomers };
      }

      try {
        return await exportCustomers(accessToken, filters);
      } catch {
        return { exportedAt: new Date().toISOString(), rowCount: mockCustomers.length, rows: mockCustomers };
      }
    };
  }, [accessToken, filters]);
}
