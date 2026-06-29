export interface AiInsightResponse {
  capability: string;
  summary: string;
  confidenceScore: number;
  signals: string[];
  recommendedActions: string[];
  generatedAt: string;
}

export interface GeneratedMessageResponse extends AiInsightResponse {
  channel: "WHATSAPP" | "EMAIL" | "SMS";
  message: string;
  subject?: string;
}

export interface SearchResultItem {
  id: string;
  fullName: string;
  primaryBranch: string | null;
  delinquencyBucket: string | null;
  riskLevel: string;
  matchReason: string;
}
