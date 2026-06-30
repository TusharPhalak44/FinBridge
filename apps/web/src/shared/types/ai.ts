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

export interface CustomerAiBundle {
  context: CustomerAiContextSnapshot;
  insights: {
    summary: AiInsight;
    risk: AiInsight;
    recovery: AiInsight;
    nextAction: AiInsight;
  };
  messages: {
    email: GeneratedMessage | null;
    whatsapp: GeneratedMessage | null;
  };
  permissions: {
    canGenerateMessages: boolean;
  };
}
