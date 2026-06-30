import { apiClient } from "../../auth/api/authApi";
import type {
  AiInsight,
  AiSearchResult,
  CustomerAiBundle,
  GeneratedMessage
} from "../../../shared/types/ai";

function authHeaders(accessToken: string) {
  return {
    Authorization: `Bearer ${accessToken}`
  };
}

export async function getCustomerAiBundle(
  accessToken: string,
  customerId: string
): Promise<CustomerAiBundle> {
  const response = await apiClient.get<CustomerAiBundle>(
    `/ai-assistant/customers/${customerId}/context-bundle`,
    { headers: authHeaders(accessToken) }
  );
  return response.data;
}

export async function summarizeCustomer(accessToken: string, customerId: string): Promise<AiInsight> {
  const response = await apiClient.post<AiInsight>(
    `/ai-assistant/customers/${customerId}/summary`,
    {},
    { headers: authHeaders(accessToken) }
  );
  return response.data;
}

export async function getRecoveryProbability(accessToken: string, customerId: string): Promise<AiInsight> {
  const response = await apiClient.post<AiInsight>(
    `/ai-assistant/customers/${customerId}/recovery-probability`,
    {},
    { headers: authHeaders(accessToken) }
  );
  return response.data;
}

export async function getSettlementRecommendation(accessToken: string, customerId: string): Promise<AiInsight> {
  const response = await apiClient.post<AiInsight>(
    `/ai-assistant/customers/${customerId}/settlement-recommendation`,
    {},
    { headers: authHeaders(accessToken) }
  );
  return response.data;
}

export async function getNextBestAction(accessToken: string, customerId: string): Promise<AiInsight> {
  const response = await apiClient.post<AiInsight>(
    `/ai-assistant/customers/${customerId}/next-best-action`,
    {},
    { headers: authHeaders(accessToken) }
  );
  return response.data;
}

export async function getManagerRecommendation(accessToken: string, customerId: string): Promise<AiInsight> {
  const response = await apiClient.post<AiInsight>(
    `/ai-assistant/customers/${customerId}/manager-recommendation`,
    {},
    { headers: authHeaders(accessToken) }
  );
  return response.data;
}

export async function predictPtpSuccess(accessToken: string, customerId: string): Promise<AiInsight> {
  const response = await apiClient.post<AiInsight>(
    `/ai-assistant/customers/${customerId}/predict-ptp-success`,
    {},
    { headers: authHeaders(accessToken) }
  );
  return response.data;
}

export async function generateMessage(
  accessToken: string,
  customerId: string,
  channel: "WHATSAPP" | "EMAIL" | "SMS"
): Promise<GeneratedMessage> {
  const response = await apiClient.post<GeneratedMessage>(
    `/ai-assistant/customers/${customerId}/generate-message`,
    { channel, tone: "professional" },
    { headers: authHeaders(accessToken) }
  );
  return response.data;
}

export async function analyzeCall(accessToken: string, transcript: string): Promise<AiInsight> {
  const response = await apiClient.post<AiInsight>(
    "/ai-assistant/call-summary",
    { transcript },
    { headers: authHeaders(accessToken) }
  );
  return response.data;
}

export async function analyzeSentiment(accessToken: string, text: string): Promise<AiInsight> {
  const response = await apiClient.post<AiInsight>(
    "/ai-assistant/sentiment-analysis",
    { text },
    { headers: authHeaders(accessToken) }
  );
  return response.data;
}

export async function runNaturalLanguageSearch(
  accessToken: string,
  query: string
): Promise<AiSearchResult> {
  const response = await apiClient.get<AiSearchResult>("/ai-assistant/search", {
    headers: authHeaders(accessToken),
    params: { q: query }
  });
  return response.data;
}

export async function chatAssistant(
  accessToken: string,
  message: string,
  customerId?: string
): Promise<AiInsight> {
  const response = await apiClient.post<AiInsight>(
    "/ai-assistant/chat",
    { message, customerId },
    { headers: authHeaders(accessToken) }
  );
  return response.data;
}
