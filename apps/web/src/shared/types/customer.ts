export interface CustomerListItem {
  id: string;
  externalCustomerCode?: string | null;
  fullName: string;
  email?: string | null;
  phone?: string | null;
  delinquencyBucket?: string | null;
  primaryBranch?: string | null;
  status: string;
  updatedAt: string;
  riskProfiles: Array<{
    riskLevel: string;
    score: number;
  }>;
  aiSummaries: Array<{
    summary: string;
    confidenceScore: number;
  }>;
}

export interface CustomerDetail extends CustomerListItem {
  firstName: string;
  lastName: string;
  alternatePhone?: string | null;
  dateOfBirth?: string | null;
  gender?: string | null;
  recoveryStage?: string | null;
  duplicateRiskScore: number;
  kycRecord?: {
    kycStatus: string;
    documentType?: string | null;
    documentNumber?: string | null;
    verificationScore?: number | null;
    verifiedAt?: string | null;
    verifiedBy?: string | null;
  } | null;
  addresses: Array<{
    id: string;
    addressType: string;
    line1: string;
    line2?: string | null;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    isPrimary: boolean;
  }>;
  employments: Array<{
    id: string;
    employerName: string;
    employmentType: string;
    designation?: string | null;
    monthlyIncome?: string | number | null;
    workPhone?: string | null;
    yearsEmployed?: number | null;
  }>;
  guarantors: Array<{
    id: string;
    fullName: string;
    relationType: string;
    phone?: string | null;
    email?: string | null;
    addressSummary?: string | null;
  }>;
  references: Array<{
    id: string;
    fullName: string;
    relationType: string;
    phone?: string | null;
    email?: string | null;
    addressSummary?: string | null;
  }>;
  documents: Array<{
    id: string;
    documentType: string;
    fileName: string;
    uploadedBy?: string | null;
    createdAt: string;
  }>;
  communications: Array<{
    id: string;
    communicationType: string;
    outcome: string;
    channel: string;
    agentName?: string | null;
    notes?: string | null;
    happenedAt: string;
  }>;
  recoveryHistory: Array<{
    id: string;
    actionType: string;
    outcome: string;
    amount?: string | number | null;
    promiseDate?: string | null;
    settlementPercent?: string | number | null;
    notes?: string | null;
    happenedAt: string;
  }>;
  timelineEvents: Array<{
    id: string;
    eventType: string;
    title: string;
    description?: string | null;
    sourceModule?: string | null;
    happenedAt: string;
  }>;
}

export interface DuplicateResult {
  customerId: string;
  duplicateCount: number;
  candidates: Array<{
    id: string;
    fullName: string;
    email?: string | null;
    phone?: string | null;
    duplicateScore: number;
    signals: string[];
  }>;
}
