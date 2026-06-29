export interface CustomerListFilters {
  search?: string;
  riskLevel?: string;
  status?: string;
  delinquencyBucket?: string;
}

export interface DuplicateCandidate {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  duplicateScore: number;
  signals: string[];
}
