export interface AiInsight {
  capability: string;
  summary: string;
  confidenceScore: number;
  signals: string[];
  recommendedActions: string[];
  generatedAt: string;
}

export interface GeneratedMessage extends AiInsight {
  channel: "WHATSAPP" | "EMAIL" | "SMS";
  message: string;
  subject?: string;
}

export interface AiSearchResult {
  query: string;
  interpretedFilters: Record<string, string>;
  results: Array<{
    id: string;
    fullName: string;
    primaryBranch: string | null;
    delinquencyBucket: string | null;
    riskLevel: string;
    matchReason: string;
  }>;
}
