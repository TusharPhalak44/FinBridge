# FinBridge AI Assistant

## Architecture Overview
- The `FinBridge AI Assistant` is a tenant-aware intelligence layer that sits beside the Customer Management and Recovery workflows.
- It is designed as an `AI Orchestrator` module inside the modular monolith, not as logic scattered across controllers or UI pages.
- The current implementation uses deterministic enterprise heuristics and structured orchestration so the product remains production-safe without depending on a live LLM provider.
- The architecture is intentionally `provider-ready`: later, a model adapter can replace or augment the heuristic engine without changing API contracts or UI flows.

## Core Architectural Principles
- `Tenant-Aware`: every AI request is scoped to one authenticated tenant.
- `Human-in-Control`: outputs are recommendations, not autonomous actions.
- `Audit-First`: every meaningful AI request can be logged as a business event.
- `Explainable`: responses should include rationale, signals, confidence, and next actions.
- `Composable`: each capability is an orchestrated use case that can call shared evaluators.
- `Async-Ready`: synchronous endpoints today, BullMQ-ready orchestration seams tomorrow.

## Capability Map
- Summarize Customer
- Recovery Probability
- Settlement Recommendation
- Next Best Action
- Generate WhatsApp
- Generate Email
- Generate SMS
- Call Summary
- Sentiment Analysis
- Manager Recommendation
- Natural Language Search
- Chat Assistant
- Predict PTP Success

## Runtime Layers
- `Transport Layer`
- Express routes, DTO validation, permission guards, and API contracts.

- `Application Layer`
- Capability orchestration, prompt/context assembly, scoring, explanation generation, and audit emission.

- `Domain Intelligence Layer`
- Recovery scoring, settlement heuristics, PTP success predictors, communication analysis, and recommendation rules.

- `Infrastructure Layer`
- Prisma repositories, customer context retrieval, search access, future model adapters, Redis cache, BullMQ queues, and Socket.IO publishing.

## Data Flow
1. User opens AI Assistant or requests a specific capability.
2. Frontend sends the capability request with tenant-authenticated context.
3. AI Assistant Service loads the customer profile, KYC, communications, recovery history, risk, AI summary, and timeline.
4. Capability-specific evaluators compute a response, confidence score, signals, and recommended next actions.
5. Response is returned to the UI in a structured format.
6. Future version can persist runs, publish updates, and stream completion events.

## Context Sources
- Customer master profile
- KYC status and identity confidence
- Address and employment context
- Guarantor and reference details
- Communication history
- Recovery history
- Risk profile
- Existing customer AI summaries
- Timeline events

## Capability Architecture
- `Summarize Customer`
- Builds an operational synopsis from profile, KYC, branch, delinquency, latest communications, and latest recovery activity.

- `Recovery Probability`
- Computes a recovery probability using risk level, delinquency bucket, recent contact outcome, and settlement posture.

- `Settlement Recommendation`
- Recommends a settlement band and rationale based on bucket, risk, latest recovery actions, and income context where available.

- `Next Best Action`
- Selects the best operational move such as call, WhatsApp, supervisor review, settlement proposal, or legal review.

- `Generate WhatsApp / Email / SMS`
- Produces channel-specific customer communication copy grounded in current stage and recommended action.

- `Call Summary`
- Converts a raw call transcript into a structured summary, commitments, risks, and follow-up items.

- `Sentiment Analysis`
- Classifies communication sentiment and extracts cues such as resistance, urgency, willingness, or frustration.

- `Manager Recommendation`
- Produces a leadership-facing recommendation based on customer risk, recovery likelihood, and action urgency.

- `Natural Language Search`
- Maps business queries such as “high risk Mumbai customers with broken promises” into structured search hints and returns matching customers.

- `Chat Assistant`
- Acts as a thin orchestration layer that routes user intent to one or more capability engines.

- `Predict PTP Success`
- Specifically evaluates the likelihood of a kept promise to pay using communication and prior promise behavior.

## API Design
- `GET /api/v1/ai-assistant/capabilities`
- `POST /api/v1/ai-assistant/customers/:customerId/summary`
- `POST /api/v1/ai-assistant/customers/:customerId/recovery-probability`
- `POST /api/v1/ai-assistant/customers/:customerId/settlement-recommendation`
- `POST /api/v1/ai-assistant/customers/:customerId/next-best-action`
- `POST /api/v1/ai-assistant/customers/:customerId/generate-message`
- `POST /api/v1/ai-assistant/customers/:customerId/manager-recommendation`
- `POST /api/v1/ai-assistant/customers/:customerId/predict-ptp-success`
- `POST /api/v1/ai-assistant/call-summary`
- `POST /api/v1/ai-assistant/sentiment-analysis`
- `GET /api/v1/ai-assistant/search`
- `POST /api/v1/ai-assistant/chat`

## Permissions
- `ai.assistant.read`
- `ai.assistant.chat`
- `ai.assistant.generate`
- `ai.assistant.search`

## Frontend UX Model
- `AI Assistant Page`
- a dedicated workspace for chat, customer intelligence, and natural language search

- `Customer Detail AI Card`
- quick access to summary, probability, next best action, and recommended messages

- `Capability Panels`
- summary card
- recovery probability card
- settlement recommendation card
- message generation card
- manager recommendation card
- sentiment/call analysis card

## Explainability Model
- Every result should contain:
- `summary`
- `confidenceScore`
- `signals`
- `recommendedActions`
- `generatedAt`

## Extension Path
- Add provider adapters for OpenAI, Azure OpenAI, or local model routing.
- Cache stable inference results in Redis.
- Move expensive capabilities to BullMQ jobs.
- Publish AI job completion and conversation updates over Socket.IO.
- Persist conversations, prompts, and evaluations in dedicated AI tables.

## Current Implementation Scope
- Enterprise-ready deterministic orchestration over real customer context.
- Full frontend and backend module surfaces for all requested capabilities.
- Structured outputs ready for later model-provider replacement.
