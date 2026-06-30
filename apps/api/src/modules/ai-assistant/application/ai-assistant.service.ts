import { AppError } from "../../../core/errors/app-error.js";
import type { RequestContextRequest } from "../../../core/http/request-context.js";
import { AuditService } from "../../audit/application/audit.service.js";
import { CustomerRepository } from "../../customer/infrastructure/customer.repository.js";
import type {
  AiSearchQueryInput,
  CallSummaryInput,
  ChatAssistantInput,
  GenerateMessageInput,
  SentimentAnalysisInput
} from "../transport/ai-assistant.schemas.js";
import type {
  AiInsightResponse,
  CustomerAiBundleResponse,
  GeneratedMessageResponse,
  SearchResultItem
} from "../domain/ai-assistant.types.js";

type CustomerContext = Awaited<ReturnType<CustomerRepository["getCustomerById"]>>;
type CustomerRecord = NonNullable<CustomerContext>;

interface RecoveryAnalysis {
  score: number;
  confidence: number;
  signals: string[];
  recommendedActions: string[];
  summary: string;
}

interface DerivedCustomerContext {
  customer: CustomerRecord;
  latestRisk: CustomerRecord["riskProfiles"][number] | undefined;
  latestCommunication: CustomerRecord["communications"][number] | undefined;
  latestRecovery: CustomerRecord["recoveryHistory"][number] | undefined;
  recoveryProbability: RecoveryAnalysis;
}

export class AiAssistantService {
  constructor(
    private readonly customerRepository: CustomerRepository,
    private readonly auditService: AuditService
  ) {}

  getCapabilities() {
    return {
      capabilities: [
        "customer_context_bundle",
        "summarize_customer",
        "risk_assessment",
        "recovery_probability",
        "settlement_recommendation",
        "next_best_action",
        "generate_whatsapp",
        "generate_email",
        "generate_sms",
        "call_summary",
        "sentiment_analysis",
        "manager_recommendation",
        "natural_language_search",
        "chat_assistant",
        "predict_ptp_success"
      ]
    };
  }

  async getCustomerBundle(
    customerId: string,
    request: RequestContextRequest
  ): Promise<CustomerAiBundleResponse> {
    const context = await this.createCustomerContext(customerId, request);
    const canGenerateMessages = this.hasPermission(request, "ai.assistant.generate");

    return {
      context: {
        customerId: context.customer.id,
        fullName: context.customer.fullName,
        primaryBranch: context.customer.primaryBranch,
        delinquencyBucket: context.customer.delinquencyBucket,
        recoveryStage: context.customer.recoveryStage,
        riskLevel: context.latestRisk?.riskLevel ?? "UNKNOWN",
        latestCommunicationOutcome: context.latestCommunication?.outcome ?? null,
        latestRecoveryOutcome: context.latestRecovery?.outcome ?? null
      },
      insights: {
        summary: this.buildCustomerSummary(context),
        risk: this.buildRiskAssessment(context),
        recovery: this.buildRecoveryProbability(context),
        nextAction: this.buildNextBestAction(context)
      },
      messages: {
        email: canGenerateMessages
          ? this.buildGeneratedMessage(context, { channel: "EMAIL", tone: "professional" })
          : null,
        whatsapp: canGenerateMessages
          ? this.buildGeneratedMessage(context, { channel: "WHATSAPP", tone: "professional" })
          : null
      },
      permissions: {
        canGenerateMessages
      }
    };
  }

  async summarizeCustomer(customerId: string, request: RequestContextRequest): Promise<AiInsightResponse> {
    const context = await this.createCustomerContext(customerId, request);
    return this.buildCustomerSummary(context);
  }

  async riskAssessment(customerId: string, request: RequestContextRequest): Promise<AiInsightResponse> {
    const context = await this.createCustomerContext(customerId, request);
    return this.buildRiskAssessment(context);
  }

  async recoveryProbability(customerId: string, request: RequestContextRequest): Promise<AiInsightResponse> {
    const context = await this.createCustomerContext(customerId, request);
    return this.buildRecoveryProbability(context);
  }

  async settlementRecommendation(customerId: string, request: RequestContextRequest): Promise<AiInsightResponse> {
    const context = await this.createCustomerContext(customerId, request);
    const { customer, latestRisk } = context;
    const bucket = customer.delinquencyBucket ?? "UNKNOWN";
    const risk = latestRisk?.riskLevel ?? "MEDIUM";
    const employment = customer.employments[0];

    let range = "5% - 10%";
    if (bucket.includes("61-90")) {
      range = "10% - 18%";
    } else if (bucket.includes("90+")) {
      range = "18% - 30%";
    } else if (bucket.includes("31-60")) {
      range = "8% - 14%";
    }

    if (risk === "CRITICAL") {
      range = "20% - 35%";
    } else if (risk === "LOW") {
      range = "3% - 8%";
    }

    const summary = `${customer.fullName} is a candidate for a settlement band of ${range}. ${employment?.monthlyIncome ? `Monthly income context suggests affordability sensitivity around ${employment.monthlyIncome}.` : "Income data is limited, so keep the initial offer conservative."}`;

    return this.wrapInsight("settlement_recommendation", summary, 83, [
      `BUCKET_${bucket}`,
      `RISK_${risk}`,
      employment ? "EMPLOYMENT_CONTEXT_AVAILABLE" : "EMPLOYMENT_CONTEXT_MISSING"
    ], [
      "Obtain manager approval for discounts above the upper band.",
      "Pair the offer with a short expiry window to improve conversion."
    ]);
  }

  async nextBestAction(customerId: string, request: RequestContextRequest): Promise<AiInsightResponse> {
    const context = await this.createCustomerContext(customerId, request);
    return this.buildNextBestAction(context);
  }

  async generateMessage(
    customerId: string,
    input: GenerateMessageInput,
    request: RequestContextRequest
  ): Promise<GeneratedMessageResponse> {
    const context = await this.createCustomerContext(customerId, request);
    return this.buildGeneratedMessage(context, input);
  }

  async managerRecommendation(customerId: string, request: RequestContextRequest): Promise<AiInsightResponse> {
    const context = await this.createCustomerContext(customerId, request);
    const { customer, recoveryProbability, latestRisk } = context;
    const probability = recoveryProbability;
    const riskLevel = latestRisk?.riskLevel ?? "MEDIUM";

    const summary =
      probability.score < 45
        ? `Manager review is recommended for ${customer.fullName} because recovery likelihood is weak and risk is ${riskLevel}.`
        : `Manager attention is advisory for ${customer.fullName}; the account remains actionable with monitored agent execution.`;

    return this.wrapInsight("manager_recommendation", summary, 81, probability.signals, [
      probability.score < 45
        ? "Review settlement approval thresholds."
        : "Track execution quality and contact adherence.",
      "Use this recommendation alongside current branch workload."
    ]);
  }

  async predictPtpSuccess(customerId: string, request: RequestContextRequest): Promise<AiInsightResponse> {
    const context = await this.createCustomerContext(customerId, request);
    const { customer, recoveryProbability, latestCommunication } = context;
    const probability = recoveryProbability;

    let ptpScore = probability.score;
    if (latestCommunication?.outcome?.toLowerCase().includes("ptp")) {
      ptpScore += 8;
    }
    if (customer.recoveryHistory.some((item) => item.outcome.toLowerCase().includes("broken"))) {
      ptpScore -= 12;
    }

    ptpScore = Math.min(95, Math.max(5, ptpScore));

    return this.wrapInsight(
      "predict_ptp_success",
      `Predicted PTP success probability is ${ptpScore}% for ${customer.fullName}.`,
      82,
      [...probability.signals, latestCommunication?.outcome ?? "NO_RECENT_PTP_SIGNAL"],
      [
        "Reconfirm payment channel and exact due time.",
        "Trigger supervisor watch if payment is not received within the expected window."
      ]
    );
  }

  async callSummary(input: CallSummaryInput): Promise<AiInsightResponse> {
    const transcript = input.transcript.trim();
    const sentences = transcript.split(/[.!?]\s+/).filter(Boolean);
    const first = sentences[0] ?? transcript;
    const second = sentences[1] ?? "Customer intent requires further follow-up.";
    const mentionsPromise = /promise|pay|friday|tomorrow|monday/i.test(transcript);

    return this.wrapInsight(
      "call_summary",
      `Call summary: ${first}. ${second}. ${mentionsPromise ? "A payment-related commitment was detected." : "No clear payment commitment was detected."}`,
      80,
      [
        mentionsPromise ? "PAYMENT_COMMITMENT_DETECTED" : "NO_PAYMENT_COMMITMENT",
        /settlement/i.test(transcript) ? "SETTLEMENT_INTEREST" : "NO_SETTLEMENT_SIGNAL",
        /dispute|complaint/i.test(transcript) ? "DISPUTE_SIGNAL" : "NO_DISPUTE_SIGNAL"
      ],
      [
        "Confirm follow-up date and payment channel.",
        "Save the summary into communication history."
      ]
    );
  }

  async sentimentAnalysis(input: SentimentAnalysisInput): Promise<AiInsightResponse> {
    const text = input.text.toLowerCase();
    let score = 50;
    const positiveHits = ["pay", "settle", "okay", "confirm", "will do", "agree"].filter((term) =>
      text.includes(term)
    );
    const negativeHits = ["angry", "cannot", "won't", "refuse", "harassment", "complaint"].filter((term) =>
      text.includes(term)
    );

    score += positiveHits.length * 12;
    score -= negativeHits.length * 15;
    score = Math.max(0, Math.min(100, score));

    const sentiment = score >= 65 ? "Positive / Cooperative" : score <= 35 ? "Negative / Resistant" : "Neutral / Mixed";

    return this.wrapInsight(
      "sentiment_analysis",
      `Detected sentiment: ${sentiment}.`,
      77,
      [
        positiveHits.length ? `POSITIVE_SIGNALS_${positiveHits.length}` : "NO_POSITIVE_SIGNAL",
        negativeHits.length ? `NEGATIVE_SIGNALS_${negativeHits.length}` : "NO_NEGATIVE_SIGNAL"
      ],
      [
        score <= 35 ? "Use a supervisor-approved response path." : "Continue with a structured follow-up.",
        "Pair sentiment review with the latest customer history before action."
      ]
    );
  }

  async naturalLanguageSearch(
    query: AiSearchQueryInput,
    request: RequestContextRequest
  ): Promise<{ query: string; interpretedFilters: Record<string, string>; results: SearchResultItem[] }> {
    const tenantId = this.requireTenant(request);
    const normalized = query.q.toLowerCase();

    const interpretedFilters: Record<string, string> = {};
    if (normalized.includes("high risk")) interpretedFilters.riskLevel = "HIGH";
    if (normalized.includes("critical")) interpretedFilters.riskLevel = "CRITICAL";
    if (normalized.includes("31-60")) interpretedFilters.delinquencyBucket = "31-60 DPD";
    if (normalized.includes("61-90")) interpretedFilters.delinquencyBucket = "61-90 DPD";
    if (normalized.includes("90+")) interpretedFilters.delinquencyBucket = "90+ DPD";

    const branchMatches = ["mumbai central", "delhi north", "bengaluru east", "pune west"];
    const branch = branchMatches.find((item) => normalized.includes(item));
    if (branch) {
      interpretedFilters.primaryBranch = branch;
    }

    const customers = await this.customerRepository.listCustomers(tenantId, {
      riskLevel: interpretedFilters.riskLevel,
      delinquencyBucket: interpretedFilters.delinquencyBucket
    });

    const results = customers
      .filter((customer) =>
        branch ? customer.primaryBranch?.toLowerCase() === branch : true
      )
      .filter((customer) => {
        if (!normalized.includes("broken promise")) {
          return true;
        }

        return false;
      })
      .slice(0, 10)
      .map((customer) => ({
        id: customer.id,
        fullName: customer.fullName,
        primaryBranch: customer.primaryBranch,
        delinquencyBucket: customer.delinquencyBucket,
        riskLevel: customer.riskProfiles[0]?.riskLevel ?? "UNKNOWN",
        matchReason: branch
          ? `Matched ${branch} branch and interpreted filters`
          : "Matched interpreted risk and bucket filters"
      }));

    return {
      query: query.q,
      interpretedFilters,
      results
    };
  }

  async chatAssistant(input: ChatAssistantInput, request: RequestContextRequest) {
    const message = input.message.toLowerCase();

    if (input.customerId) {
      if (message.includes("summary")) {
        return this.summarizeCustomer(input.customerId, request);
      }
      if (message.includes("risk")) {
        return this.riskAssessment(input.customerId, request);
      }
      if (message.includes("settlement")) {
        return this.settlementRecommendation(input.customerId, request);
      }
      if (message.includes("ptp")) {
        return this.predictPtpSuccess(input.customerId, request);
      }
      if (message.includes("next")) {
        return this.nextBestAction(input.customerId, request);
      }
      if (message.includes("recovery")) {
        return this.recoveryProbability(input.customerId, request);
      }
    }

    if (message.includes("search") || message.includes("find")) {
      const cleaned = input.message.replace(/search|find/gi, "").trim() || input.message;
      const result = await this.naturalLanguageSearch({ q: cleaned }, request);
      return this.wrapInsight(
        "chat_assistant",
        `Search completed for "${input.message}" and found ${result.results.length} matching customers.`,
        79,
        Object.keys(result.interpretedFilters),
        result.results.map((item) => `Review ${item.fullName} in ${item.primaryBranch ?? "unassigned branch"}`).slice(0, 3)
      );
    }

    return this.wrapInsight(
      "chat_assistant",
      "I can summarize a customer, estimate recovery, recommend settlement, suggest next best action, analyze sentiment, summarize calls, or run natural language customer search.",
      92,
      ["GENERAL_GUIDANCE"],
      [
        "Try: summarize this customer",
        "Try: predict PTP success",
        "Try: find high risk Mumbai customers"
      ]
    );
  }

  private async createCustomerContext(
    customerId: string,
    request: RequestContextRequest
  ): Promise<DerivedCustomerContext> {
    const tenantId = this.requireTenant(request);
    const customer = await this.customerRepository.getCustomerById(tenantId, customerId);

    if (!customer) {
      throw new AppError(404, "CUSTOMER_NOT_FOUND", "Customer not found for AI analysis");
    }

    await this.auditService.record({
      tenantId,
      actorUserId: request.auth?.userId,
      action: "ai.assistant.run",
      resourceType: "customer_ai",
      resourceId: customerId,
      requestId: request.requestId
    });

    const customerRecord = customer as CustomerRecord;
    const latestRisk = customerRecord.riskProfiles[0];
    const latestCommunication = customerRecord.communications[0];
    const latestRecovery = customerRecord.recoveryHistory[0];

    return {
      customer: customerRecord,
      latestRisk,
      latestCommunication,
      latestRecovery,
      recoveryProbability: this.calculateRecoveryProbability(customerRecord)
    };
  }

  private requireTenant(request: RequestContextRequest): string {
    if (!request.auth?.tenantId) {
      throw new AppError(401, "UNAUTHORIZED", "Authenticated tenant context is required");
    }

    return request.auth.tenantId;
  }

  private wrapInsight(
    capability: string,
    summary: string,
    confidenceScore: number,
    signals: string[],
    recommendedActions: string[]
  ): AiInsightResponse {
    return {
      capability,
      summary,
      confidenceScore,
      signals,
      recommendedActions,
      generatedAt: new Date().toISOString()
    };
  }

  private buildCustomerSummary(context: DerivedCustomerContext): AiInsightResponse {
    const { customer, latestRisk, latestCommunication, latestRecovery } = context;
    const summary = [
      `${customer.fullName} is currently in ${customer.delinquencyBucket ?? "an undefined"} bucket at ${customer.primaryBranch ?? "an unassigned branch"}.`,
      `Risk is assessed as ${latestRisk?.riskLevel ?? "unknown"} with score ${latestRisk?.score ?? "N/A"}.`,
      latestCommunication
        ? `Latest communication via ${latestCommunication.channel} ended with ${latestCommunication.outcome}.`
        : "No recent communication is available.",
      latestRecovery
        ? `Most recent recovery action was ${latestRecovery.actionType} with outcome ${latestRecovery.outcome}.`
        : "No recovery action has been recorded yet."
    ].join(" ");

    return this.wrapInsight("summarize_customer", summary, 89, [
      customer.delinquencyBucket ?? "BUCKET_UNKNOWN",
      latestRisk?.riskLevel ?? "RISK_UNKNOWN",
      latestCommunication?.outcome ?? "NO_COMMUNICATION"
    ], [
      "Review the latest communication before the next outreach.",
      "Validate whether the current recovery stage still reflects the latest case state."
    ]);
  }

  private buildRiskAssessment(context: DerivedCustomerContext): AiInsightResponse {
    const { customer, latestRisk, latestCommunication, latestRecovery } = context;
    const riskLevel = latestRisk?.riskLevel ?? "UNKNOWN";
    const riskScore = latestRisk?.score ?? "N/A";
    const summaryParts = [
      `${customer.fullName} is currently assessed as ${riskLevel} risk with score ${riskScore}.`,
      `Delinquency sits in ${customer.delinquencyBucket ?? "an undefined"} bucket and recovery stage is ${customer.recoveryStage ?? "not yet assigned"}.`,
      latestCommunication
        ? `The latest contact outcome was ${latestCommunication.outcome}.`
        : "No recent communication outcome is available.",
      latestRecovery
        ? `Most recent recovery outcome was ${latestRecovery.outcome}.`
        : "No recovery outcome has been recorded yet."
    ];

    const recommendedActions =
      riskLevel === "CRITICAL" || riskLevel === "HIGH"
        ? [
            "Prioritize supervisor visibility before the next outreach.",
            "Validate whether current recovery treatment is still appropriate for the risk tier."
          ]
        : [
            "Continue monitored agent execution with refreshed contact notes.",
            "Review whether the current bucket and affordability data remain aligned."
          ];

    return this.wrapInsight(
      "risk_assessment",
      summaryParts.join(" "),
      latestRisk?.score ? 87 : 78,
      [
        `RISK_${riskLevel}`,
        customer.delinquencyBucket ?? "BUCKET_UNKNOWN",
        latestCommunication?.outcome ?? "NO_COMMUNICATION"
      ],
      recommendedActions
    );
  }

  private buildRecoveryProbability(context: DerivedCustomerContext): AiInsightResponse {
    const { customer, recoveryProbability } = context;

    return this.wrapInsight(
      "recovery_probability",
      `Predicted recovery probability is ${recoveryProbability.score}% for ${customer.fullName}. ${recoveryProbability.summary}`,
      recoveryProbability.confidence,
      recoveryProbability.signals,
      recoveryProbability.recommendedActions
    );
  }

  private buildNextBestAction(context: DerivedCustomerContext): AiInsightResponse {
    const { customer, recoveryProbability, latestCommunication } = context;

    let action = "Initiate a structured recovery call";
    if (recoveryProbability.score >= 75) {
      action = "Send a targeted WhatsApp reminder followed by same-day agent follow-up";
    } else if (recoveryProbability.score <= 40) {
      action = "Escalate to supervisor review and consider settlement or legal path";
    } else if (latestCommunication?.outcome?.toLowerCase().includes("ptp")) {
      action = "Reconfirm promise-to-pay and monitor payment by due time";
    }

    return this.wrapInsight(
      "next_best_action",
      `Recommended next action for ${customer.fullName}: ${action}.`,
      86,
      recoveryProbability.signals,
      [action, "Record the action outcome in communication history."]
    );
  }

  private buildGeneratedMessage(
    context: DerivedCustomerContext,
    input: GenerateMessageInput
  ): GeneratedMessageResponse {
    const { customer } = context;
    const nextAction = this.buildNextBestAction(context);
    const firstName = customer.firstName;

    const channelLabels = {
      WHATSAPP: "WhatsApp",
      EMAIL: "Email",
      SMS: "SMS"
    } as const;

    const body = `Hello ${firstName}, this is FinBridge regarding your account follow-up. ${nextAction.summary.replace(`Recommended next action for ${customer.fullName}: `, "")} Please connect with our team today to avoid further escalation.`;

    return {
      capability: `generate_${input.channel.toLowerCase()}`,
      channel: input.channel,
      summary: `${channelLabels[input.channel]} message generated for ${customer.fullName}.`,
      confidenceScore: 88,
      signals: [customer.delinquencyBucket ?? "BUCKET_UNKNOWN", input.tone.toUpperCase()],
      recommendedActions: ["Review message tone before sending.", "Log outbound communication after delivery."],
      generatedAt: new Date().toISOString(),
      message: body,
      ...(input.channel === "EMAIL"
        ? {
            subject: "Important update on your FinBridge account"
          }
        : {})
    };
  }

  private hasPermission(request: RequestContextRequest, permission: string): boolean {
    return request.auth?.permissions.includes(permission) ?? false;
  }

  private calculateRecoveryProbability(customer: CustomerRecord): RecoveryAnalysis {
    const latestRisk = customer.riskProfiles[0];
    const latestCommunication = customer.communications[0];
    const latestRecovery = customer.recoveryHistory[0];
    const signals: string[] = [];
    const recommendedActions: string[] = [];

    let score = 55;

    switch (latestRisk?.riskLevel) {
      case "LOW":
        score += 18;
        signals.push("LOW_RISK_PROFILE");
        break;
      case "MEDIUM":
        score += 8;
        signals.push("MEDIUM_RISK_PROFILE");
        break;
      case "HIGH":
        score -= 10;
        signals.push("HIGH_RISK_PROFILE");
        break;
      case "CRITICAL":
        score -= 22;
        signals.push("CRITICAL_RISK_PROFILE");
        break;
      default:
        signals.push("RISK_UNKNOWN");
    }

    switch (customer.delinquencyBucket) {
      case "0-30 DPD":
        score += 18;
        signals.push("EARLY_BUCKET");
        break;
      case "31-60 DPD":
        score += 10;
        signals.push("MID_BUCKET");
        break;
      case "61-90 DPD":
        score -= 4;
        signals.push("LATE_BUCKET");
        break;
      case "90+ DPD":
        score -= 18;
        signals.push("SEVERE_BUCKET");
        break;
      default:
        signals.push("BUCKET_UNKNOWN");
    }

    if (customer.kycRecord?.kycStatus === "VERIFIED") {
      score += 5;
      signals.push("KYC_VERIFIED");
    }

    if (latestCommunication) {
      const outcome = latestCommunication.outcome.toLowerCase();
      if (outcome.includes("ptp secured")) {
        score += 14;
        signals.push("PTP_SECURED");
      }
      if (outcome.includes("unreachable") || outcome.includes("no answer")) {
        score -= 14;
        signals.push("LOW_CONTACTABILITY");
      }
      if (outcome.includes("refused")) {
        score -= 16;
        signals.push("CUSTOMER_RESISTANCE");
      }
    } else {
      signals.push("NO_RECENT_COMMUNICATION");
    }

    if (latestRecovery) {
      const outcome = latestRecovery.outcome.toLowerCase();
      if (outcome.includes("payment")) {
        score += 18;
        signals.push("PRIOR_PAYMENT_SIGNAL");
      }
      if (outcome.includes("pending")) {
        score += 6;
        signals.push("OPEN_NEGOTIATION");
      }
      if (outcome.includes("broken")) {
        score -= 12;
        signals.push("BROKEN_COMMITMENT_HISTORY");
      }
    } else {
      signals.push("NO_RECOVERY_HISTORY");
    }

    score = Math.max(5, Math.min(95, score));

    if (score >= 75) {
      recommendedActions.push("Use a light-touch reminder and short-cycle follow-up.");
    } else if (score <= 40) {
      recommendedActions.push("Escalate to settlement or supervisory review.");
    } else {
      recommendedActions.push("Continue structured agent outreach and monitor next commitment.");
    }

    const confidence = Math.max(72, Math.min(93, 72 + Math.floor(signals.length * 2.5)));
    const summary =
      score >= 75
        ? "Customer shows comparatively strong recovery potential based on risk, bucket, and recent interaction signals."
        : score <= 40
          ? "Customer shows weak recovery potential and may need escalation or alternative resolution."
          : "Customer remains recoverable with disciplined outreach and controlled settlement strategy.";

    return {
      score,
      confidence,
      signals,
      recommendedActions,
      summary
    };
  }
}
