import { z } from "zod";

export const generateMessageSchema = z.object({
  channel: z.enum(["WHATSAPP", "EMAIL", "SMS"]),
  tone: z.enum(["professional", "firm", "empathetic"]).default("professional")
});

export const callSummarySchema = z.object({
  transcript: z.string().min(20)
});

export const sentimentAnalysisSchema = z.object({
  text: z.string().min(5)
});

export const chatAssistantSchema = z.object({
  message: z.string().min(3),
  customerId: z.string().optional()
});

export const aiSearchQuerySchema = z.object({
  q: z.string().min(2)
});

export type GenerateMessageInput = z.infer<typeof generateMessageSchema>;
export type CallSummaryInput = z.infer<typeof callSummarySchema>;
export type SentimentAnalysisInput = z.infer<typeof sentimentAnalysisSchema>;
export type ChatAssistantInput = z.infer<typeof chatAssistantSchema>;
export type AiSearchQueryInput = z.infer<typeof aiSearchQuerySchema>;
