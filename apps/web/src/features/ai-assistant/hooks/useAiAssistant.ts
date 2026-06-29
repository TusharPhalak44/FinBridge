import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../auth/hooks/useAuth";
import {
  analyzeCall,
  analyzeSentiment,
  chatAssistant,
  generateMessage,
  getManagerRecommendation,
  getNextBestAction,
  getRecoveryProbability,
  getSettlementRecommendation,
  predictPtpSuccess,
  runNaturalLanguageSearch,
  summarizeCustomer
} from "../api/aiAssistantApi";
import type { AiInsight, AiSearchResult, GeneratedMessage } from "../../../shared/types/ai";

const fallbackInsight = (capability: string, summary: string): AiInsight => ({
  capability,
  summary,
  confidenceScore: 84,
  signals: ["PREVIEW_MODE"],
  recommendedActions: ["Connect the live AI Assistant API to replace preview responses."],
  generatedAt: new Date().toISOString()
});

export function useCustomerAiInsights(customerId: string | undefined) {
  const {
    auth: { accessToken }
  } = useAuth();

  const summaryQuery = useQuery({
    queryKey: ["ai-summary", accessToken, customerId],
    queryFn: async () => {
      if (!accessToken || !customerId) {
        return fallbackInsight("summarize_customer", "Preview customer summary is available in offline mode.");
      }

      try {
        return await summarizeCustomer(accessToken, customerId);
      } catch {
        return fallbackInsight("summarize_customer", "Preview customer summary is available because live AI is currently unavailable.");
      }
    },
    enabled: Boolean(customerId)
  });

  const recoveryProbabilityQuery = useQuery({
    queryKey: ["ai-recovery-probability", accessToken, customerId],
    queryFn: async () => {
      if (!accessToken || !customerId) {
        return fallbackInsight("recovery_probability", "Preview recovery probability is 68% with balanced follow-up potential.");
      }

      try {
        return await getRecoveryProbability(accessToken, customerId);
      } catch {
        return fallbackInsight("recovery_probability", "Preview recovery probability is 68% with balanced follow-up potential.");
      }
    },
    enabled: Boolean(customerId)
  });

  const settlementQuery = useQuery({
    queryKey: ["ai-settlement-recommendation", accessToken, customerId],
    queryFn: async () => {
      if (!accessToken || !customerId) {
        return fallbackInsight("settlement_recommendation", "Preview recommendation suggests a controlled 10% to 18% settlement band.");
      }

      try {
        return await getSettlementRecommendation(accessToken, customerId);
      } catch {
        return fallbackInsight("settlement_recommendation", "Preview recommendation suggests a controlled 10% to 18% settlement band.");
      }
    },
    enabled: Boolean(customerId)
  });

  const nextActionQuery = useQuery({
    queryKey: ["ai-next-best-action", accessToken, customerId],
    queryFn: async () => {
      if (!accessToken || !customerId) {
        return fallbackInsight("next_best_action", "Preview next action recommends a same-day WhatsApp reminder followed by agent callback.");
      }

      try {
        return await getNextBestAction(accessToken, customerId);
      } catch {
        return fallbackInsight("next_best_action", "Preview next action recommends a same-day WhatsApp reminder followed by agent callback.");
      }
    },
    enabled: Boolean(customerId)
  });

  const managerRecommendationQuery = useQuery({
    queryKey: ["ai-manager-recommendation", accessToken, customerId],
    queryFn: async () => {
      if (!accessToken || !customerId) {
        return fallbackInsight("manager_recommendation", "Preview manager recommendation suggests monitored execution rather than immediate escalation.");
      }

      try {
        return await getManagerRecommendation(accessToken, customerId);
      } catch {
        return fallbackInsight("manager_recommendation", "Preview manager recommendation suggests monitored execution rather than immediate escalation.");
      }
    },
    enabled: Boolean(customerId)
  });

  const ptpQuery = useQuery({
    queryKey: ["ai-ptp-success", accessToken, customerId],
    queryFn: async () => {
      if (!accessToken || !customerId) {
        return fallbackInsight("predict_ptp_success", "Preview PTP success probability is 72% when follow-up is completed within the same day.");
      }

      try {
        return await predictPtpSuccess(accessToken, customerId);
      } catch {
        return fallbackInsight("predict_ptp_success", "Preview PTP success probability is 72% when follow-up is completed within the same day.");
      }
    },
    enabled: Boolean(customerId)
  });

  return {
    summaryQuery,
    recoveryProbabilityQuery,
    settlementQuery,
    nextActionQuery,
    managerRecommendationQuery,
    ptpQuery
  };
}

export async function runGeneratedMessage(
  accessToken: string | null,
  customerId: string,
  channel: "WHATSAPP" | "EMAIL" | "SMS"
): Promise<GeneratedMessage> {
  if (!accessToken) {
    return {
      ...fallbackInsight(`generate_${channel.toLowerCase()}`, `Preview ${channel} message generated.`),
      channel,
      message: `Hello, this is a preview ${channel} message from FinBridge. Please connect with our collections team today.`,
      ...(channel === "EMAIL"
        ? {
            subject: "FinBridge account follow-up"
          }
        : {})
    };
  }

  try {
    return await generateMessage(accessToken, customerId, channel);
  } catch {
    return {
      ...fallbackInsight(`generate_${channel.toLowerCase()}`, `Preview ${channel} message generated.`),
      channel,
      message: `Hello, this is a preview ${channel} message from FinBridge. Please connect with our collections team today.`,
      ...(channel === "EMAIL"
        ? {
            subject: "FinBridge account follow-up"
          }
        : {})
    };
  }
}

export async function runCallSummary(accessToken: string | null, transcript: string): Promise<AiInsight> {
  if (!accessToken) {
    return fallbackInsight("call_summary", "Preview call summary detected customer willingness to continue the discussion with a possible payment promise.");
  }

  try {
    return await analyzeCall(accessToken, transcript);
  } catch {
    return fallbackInsight("call_summary", "Preview call summary detected customer willingness to continue the discussion with a possible payment promise.");
  }
}

export async function runSentiment(accessToken: string | null, text: string): Promise<AiInsight> {
  if (!accessToken) {
    return fallbackInsight("sentiment_analysis", "Preview sentiment is Neutral / Mixed with moderate cooperation indicators.");
  }

  try {
    return await analyzeSentiment(accessToken, text);
  } catch {
    return fallbackInsight("sentiment_analysis", "Preview sentiment is Neutral / Mixed with moderate cooperation indicators.");
  }
}

export async function runAiSearch(accessToken: string | null, query: string): Promise<AiSearchResult> {
  if (!accessToken) {
    return {
      query,
      interpretedFilters: { preview: "true" },
      results: [
        {
          id: "cust-001",
          fullName: "Rahul Sharma",
          primaryBranch: "Mumbai Central",
          delinquencyBucket: "31-60 DPD",
          riskLevel: "HIGH",
          matchReason: "Preview result matched query intent"
        }
      ]
    };
  }

  try {
    return await runNaturalLanguageSearch(accessToken, query);
  } catch {
    return {
      query,
      interpretedFilters: { preview: "true" },
      results: [
        {
          id: "cust-001",
          fullName: "Rahul Sharma",
          primaryBranch: "Mumbai Central",
          delinquencyBucket: "31-60 DPD",
          riskLevel: "HIGH",
          matchReason: "Preview result matched query intent"
        }
      ]
    };
  }
}

export async function runChatAssistant(
  accessToken: string | null,
  message: string,
  customerId?: string
): Promise<AiInsight> {
  if (!accessToken) {
    return fallbackInsight("chat_assistant", "Preview assistant can summarize customers, estimate recovery, recommend settlements, and run search.");
  }

  try {
    return await chatAssistant(accessToken, message, customerId);
  } catch {
    return fallbackInsight("chat_assistant", "Preview assistant can summarize customers, estimate recovery, recommend settlements, and run search.");
  }
}
