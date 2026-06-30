import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../auth/hooks/useAuth";
import {
  createDemoCustomerAiBundle,
  createDemoAiSearchResult,
  createDemoGeneratedMessage,
  createDemoInsight
} from "../../../shared/demo/aiDemoData";
import { resolveDemoableData } from "../../../shared/demo/demoResolver";
import {
  analyzeCall,
  analyzeSentiment,
  chatAssistant,
  generateMessage,
  getCustomerAiBundle,
  runNaturalLanguageSearch
} from "../api/aiAssistantApi";
import type {
  AiInsight,
  AiSearchResult,
  CustomerAiBundle,
  GeneratedMessage
} from "../../../shared/types/ai";

export function useCustomerAiBundle(customerId: string | undefined) {
  const {
    auth: { accessToken }
  } = useAuth();

  return useQuery<CustomerAiBundle>({
    queryKey: ["ai-customer-bundle", accessToken, customerId],
    queryFn: () =>
      resolveDemoableData({
        accessToken,
        loadLive: (token) => getCustomerAiBundle(token, customerId as string),
        loadDemo: () => createDemoCustomerAiBundle()
      }),
    enabled: Boolean(customerId)
  });
}

export async function runGeneratedMessage(
  accessToken: string | null,
  customerId: string,
  channel: "WHATSAPP" | "EMAIL" | "SMS"
): Promise<GeneratedMessage> {
  return resolveDemoableData({
    accessToken,
    loadLive: (token) => generateMessage(token, customerId, channel),
    loadDemo: () => createDemoGeneratedMessage(channel)
  });
}

export async function runCallSummary(accessToken: string | null, transcript: string): Promise<AiInsight> {
  return resolveDemoableData({
    accessToken,
    loadLive: (token) => analyzeCall(token, transcript),
    loadDemo: () =>
      createDemoInsight(
        "call_summary",
        "Preview call summary detected customer willingness to continue the discussion with a possible payment promise."
      )
  });
}

export async function runSentiment(accessToken: string | null, text: string): Promise<AiInsight> {
  return resolveDemoableData({
    accessToken,
    loadLive: (token) => analyzeSentiment(token, text),
    loadDemo: () =>
      createDemoInsight(
        "sentiment_analysis",
        "Preview sentiment is Neutral / Mixed with moderate cooperation indicators."
      )
  });
}

export async function runAiSearch(accessToken: string | null, query: string): Promise<AiSearchResult> {
  return resolveDemoableData({
    accessToken,
    loadLive: (token) => runNaturalLanguageSearch(token, query),
    loadDemo: () => createDemoAiSearchResult(query)
  });
}

export async function runChatAssistant(
  accessToken: string | null,
  message: string,
  customerId?: string
): Promise<AiInsight> {
  return resolveDemoableData({
    accessToken,
    loadLive: (token) => chatAssistant(token, message, customerId),
    loadDemo: () =>
      createDemoInsight(
        "chat_assistant",
        "Preview assistant can summarize customers, estimate recovery, recommend settlements, and run search."
      )
  });
}
