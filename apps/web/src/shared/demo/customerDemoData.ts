import type { CustomerDetail, CustomerListItem, DuplicateResult } from "../types/customer";

export const demoCustomers: CustomerListItem[] = [
  {
    id: "cust-001",
    externalCustomerCode: "FB-C-1001",
    fullName: "Rahul Sharma",
    email: "rahul.sharma@example.com",
    phone: "+91 9876543210",
    delinquencyBucket: "31-60 DPD",
    primaryBranch: "Mumbai Central",
    status: "ACTIVE",
    updatedAt: "2026-06-30T09:00:00.000Z",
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
    updatedAt: "2026-06-30T09:10:00.000Z",
    riskProfiles: [{ riskLevel: "MEDIUM", score: 59 }],
    aiSummaries: [{ summary: "Likely to convert with timely PTP follow-up.", confidenceScore: 84 }]
  }
];

export const demoCustomerDetail: CustomerDetail = {
  ...demoCustomers[0],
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
    verifiedAt: "2026-06-29T08:00:00.000Z",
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
      createdAt: "2026-06-29T10:00:00.000Z"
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
      happenedAt: "2026-06-30T09:15:00.000Z"
    }
  ],
  recoveryHistory: [
    {
      id: "rec-1",
      actionType: "Settlement Discussion",
      outcome: "Pending Review",
      amount: 42000,
      promiseDate: "2026-07-02T00:00:00.000Z",
      settlementPercent: 18,
      notes: "Customer requested revised settlement proposal.",
      happenedAt: "2026-06-30T09:20:00.000Z"
    }
  ],
  timelineEvents: [
    {
      id: "evt-1",
      eventType: "CUSTOMER_CREATED",
      title: "Customer onboarded to collections",
      description: "Imported into FinBridge from legacy CRM",
      sourceModule: "customer",
      happenedAt: "2026-06-25T08:00:00.000Z"
    },
    {
      id: "evt-2",
      eventType: "PTP_SECURED",
      title: "Promise to pay secured",
      description: "Customer committed to payment by Friday",
      sourceModule: "recovery",
      happenedAt: "2026-06-30T09:15:00.000Z"
    }
  ]
};

export const demoDuplicateResult = (customerId: string): DuplicateResult => ({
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
});

export const demoCustomerExport = () => ({
  exportedAt: "2026-06-30T10:00:00.000Z",
  rowCount: demoCustomers.length,
  rows: demoCustomers
});
