import type { Response } from "express";
import type { RequestContextRequest } from "../../../core/http/request-context.js";
import { AiAssistantService } from "../application/ai-assistant.service.js";
import {
  aiSearchQuerySchema,
  callSummarySchema,
  chatAssistantSchema,
  generateMessageSchema,
  sentimentAnalysisSchema
} from "./ai-assistant.schemas.js";

export class AiAssistantController {
  constructor(private readonly aiAssistantService: AiAssistantService) {}

  private getCustomerId(req: RequestContextRequest): string {
    const { customerId } = req.params;
    return Array.isArray(customerId) ? customerId[0] : customerId;
  }

  capabilities = async (_req: RequestContextRequest, res: Response): Promise<void> => {
    res.status(200).json(this.aiAssistantService.getCapabilities());
  };

  customerBundle = async (req: RequestContextRequest, res: Response): Promise<void> => {
    const result = await this.aiAssistantService.getCustomerBundle(this.getCustomerId(req), req);
    res.status(200).json(result);
  };

  summarizeCustomer = async (req: RequestContextRequest, res: Response): Promise<void> => {
    const result = await this.aiAssistantService.summarizeCustomer(this.getCustomerId(req), req);
    res.status(200).json(result);
  };

  riskAssessment = async (req: RequestContextRequest, res: Response): Promise<void> => {
    const result = await this.aiAssistantService.riskAssessment(this.getCustomerId(req), req);
    res.status(200).json(result);
  };

  recoveryProbability = async (req: RequestContextRequest, res: Response): Promise<void> => {
    const result = await this.aiAssistantService.recoveryProbability(this.getCustomerId(req), req);
    res.status(200).json(result);
  };

  settlementRecommendation = async (req: RequestContextRequest, res: Response): Promise<void> => {
    const result = await this.aiAssistantService.settlementRecommendation(this.getCustomerId(req), req);
    res.status(200).json(result);
  };

  nextBestAction = async (req: RequestContextRequest, res: Response): Promise<void> => {
    const result = await this.aiAssistantService.nextBestAction(this.getCustomerId(req), req);
    res.status(200).json(result);
  };

  generateMessage = async (req: RequestContextRequest, res: Response): Promise<void> => {
    const payload = generateMessageSchema.parse(req.body);
    const result = await this.aiAssistantService.generateMessage(this.getCustomerId(req), payload, req);
    res.status(200).json(result);
  };

  managerRecommendation = async (req: RequestContextRequest, res: Response): Promise<void> => {
    const result = await this.aiAssistantService.managerRecommendation(this.getCustomerId(req), req);
    res.status(200).json(result);
  };

  predictPtpSuccess = async (req: RequestContextRequest, res: Response): Promise<void> => {
    const result = await this.aiAssistantService.predictPtpSuccess(this.getCustomerId(req), req);
    res.status(200).json(result);
  };

  callSummary = async (req: RequestContextRequest, res: Response): Promise<void> => {
    const payload = callSummarySchema.parse(req.body);
    const result = await this.aiAssistantService.callSummary(payload);
    res.status(200).json(result);
  };

  sentimentAnalysis = async (req: RequestContextRequest, res: Response): Promise<void> => {
    const payload = sentimentAnalysisSchema.parse(req.body);
    const result = await this.aiAssistantService.sentimentAnalysis(payload);
    res.status(200).json(result);
  };

  naturalLanguageSearch = async (req: RequestContextRequest, res: Response): Promise<void> => {
    const query = aiSearchQuerySchema.parse(req.query);
    const result = await this.aiAssistantService.naturalLanguageSearch(query, req);
    res.status(200).json(result);
  };

  chatAssistant = async (req: RequestContextRequest, res: Response): Promise<void> => {
    const payload = chatAssistantSchema.parse(req.body);
    const result = await this.aiAssistantService.chatAssistant(payload, req);
    res.status(200).json(result);
  };
}
