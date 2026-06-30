import type { AiInsight, AiSearchResult, CustomerAiBundle, GeneratedMessage } from "../types/ai";

export const createDemoInsight = (capability: string, summary: string): AiInsight => ({
  capability,
  summary,
  confidenceScore: 84,
  signals: ["DEMO_MODE"],
  recommendedActions: ["DEMO_MODE is enabled, so preview data is being shown."],
  generatedAt: "2026-06-30T10:00:00.000Z"
});

export const createDemoGeneratedMessage = (
  channel: "WHATSAPP" | "EMAIL" | "SMS"
): GeneratedMessage => ({
  ...createDemoInsight(`generate_${channel.toLowerCase()}`, `Generated ${channel} preview message.`),
  channel,
  message: `Hello, this is a ${channel} preview message from FinBridge DEMO_MODE. Please connect with our collections team today.`,
  ...(channel === "EMAIL"
    ? {
        subject: "FinBridge account follow-up"
      }
    : {})
});

export const createDemoCustomerAiBundle = (): CustomerAiBundle => ({
  context: {
    customerId: "cust-001",
    fullName: "Rahul Sharma",
    primaryBranch: "Mumbai Central",
    delinquencyBucket: "31-60 DPD",
    recoveryStage: "NEGOTIATION",
    riskLevel: "HIGH",
    latestCommunicationOutcome: "PTP secured for Friday",
    latestRecoveryOutcome: "Pending customer payment"
  },
  insights: {
    summary: createDemoInsight(
      "summarize_customer",
      "Preview customer summary shows a high-risk account in a mid-stage delinquency bucket with recent payment intent."
    ),
    risk: createDemoInsight(
      "risk_assessment",
      "Preview risk assessment classifies the account as HIGH risk and recommends supervisor visibility."
    ),
    recovery: createDemoInsight(
      "recovery_probability",
      "Preview recovery probability is 68% with moderate conversion potential if follow-up happens today."
    ),
    nextAction: createDemoInsight(
      "next_best_action",
      "Preview next action recommends a WhatsApp reminder followed by same-day agent confirmation."
    )
  },
  messages: {
    email: createDemoGeneratedMessage("EMAIL"),
    whatsapp: createDemoGeneratedMessage("WHATSAPP")
  },
  permissions: {
    canGenerateMessages: true
  }
});

export const createDemoAiSearchResult = (query: string): AiSearchResult => ({
  query,
  interpretedFilters: { demoMode: "true" },
  results: [
    {
      id: "cust-001",
      fullName: "Rahul Sharma",
      primaryBranch: "Mumbai Central",
      delinquencyBucket: "31-60 DPD",
      riskLevel: "HIGH",
      matchReason: "Demo result matched query intent"
    }
  ]
});
