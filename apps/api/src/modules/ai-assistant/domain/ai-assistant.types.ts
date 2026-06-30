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

export interface CustomerAiContextSnapshot {
  customerId: string;
  fullName: string;
  primaryBranch: string | null;
  delinquencyBucket: string | null;
  recoveryStage: string | null;
  riskLevel: string;
  latestCommunicationOutcome: string | null;
  latestRecoveryOutcome: string | null;
}

export interface CustomerAiBundleResponse {
  context: CustomerAiContextSnapshot;
  insights: {
    summary: AiInsightResponse;
    risk: AiInsightResponse;
    recovery: AiInsightResponse;
    nextAction: AiInsightResponse;
  };
  messages: {
    email: GeneratedMessageResponse | null;
    whatsapp: GeneratedMessageResponse | null;
  };
  permissions: {
    canGenerateMessages: boolean;
  };
}
