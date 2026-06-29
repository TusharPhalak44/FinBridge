# FinBridge Customer Management Module

## Overview
- The Customer Management module is the system of record for collection and recovery-facing customer data inside `FinBridge`.
- It centralizes customer profile, KYC, addresses, employment, guarantors, references, documents, communication history, recovery history, risk profile, AI summary, duplicate detection, and bulk operations.
- The module is tenant-scoped, audit-ready, permission-aware, and designed for operational collections teams, recovery agents, supervisors, and risk managers.

## Business Goals
- Give operations and recovery teams a single trusted customer view.
- Reduce fragmented customer data across spreadsheets, CRMs, and case notes.
- Improve contact strategy, risk evaluation, and recovery outcomes with better customer context.
- Detect duplicate customers early to prevent operational leakage and inconsistent recovery actions.
- Support enterprise workloads through import/export, auditability, and scalable section-based views.

## Core Features
- Customer Profile
- KYC
- Addresses
- Employment
- Guarantors
- References
- Timeline
- Documents
- Communication History
- Recovery History
- Risk Profile
- AI Summary
- Duplicate Detection
- Bulk Import
- Bulk Export

## Primary Users
- Recovery Agent
- Team Lead
- Branch Manager
- Risk Analyst
- Operations Administrator

## Workflow Summary
1. Create or import customer.
2. System checks for possible duplicates.
3. Agent reviews profile, KYC, addresses, employment, references, and linked history.
4. Documents, communications, and recovery actions enrich the customer timeline.
5. Risk profile and AI summary help prioritize action strategy.
6. Supervisors use bulk operations, filters, and exports for control and reporting.

## Enterprise Design Rules
- Every customer entity is tenant-scoped.
- Mutable customer records include soft delete and optimistic versioning.
- All high-value customer changes are auditable.
- Customer pages must support investigation-first UX with sectioned detail views.
- Duplicate detection should combine exact and fuzzy signals.
- Bulk import/export must be asynchronous-ready even if first implementation is synchronous or simplified.

## Data Domains
- `Customer`: master record
- `KycRecord`: identity verification data
- `CustomerAddress`: multiple addresses with type and primary flag
- `CustomerEmployment`: current employment and income context
- `CustomerGuarantor`: guarantor parties
- `CustomerReference`: personal or business references
- `CustomerDocument`: uploaded artifacts and proof documents
- `CustomerCommunication`: call, SMS, email, visit, note history
- `CustomerRecoveryHistory`: promise, settlement, collection, legal, and recovery outcomes
- `CustomerRiskProfile`: operational risk and collectability profile
- `CustomerAiSummary`: AI-generated synopsis and recommendations
- `CustomerTimelineEvent`: unified timeline surface

## Duplicate Detection Strategy
- Exact match signals:
- national ID / KYC number
- phone
- email
- external customer code

- Fuzzy match signals:
- full name similarity
- date of birth similarity
- address overlap
- guarantor overlap

- Output:
- risk score
- duplicate candidates
- recommended action: merge review, manual review, no issue

## Bulk Operations Strategy
- Bulk Import:
- CSV or structured payload intake
- row validation
- duplicate pre-check
- accepted / rejected row summary
- audit event

- Bulk Export:
- filter-driven export
- selected columns
- audit trail
- async-ready delivery pattern

## Permissions
- `customer.read`
- `customer.create`
- `customer.update`
- `customer.delete`
- `customer.document.read`
- `customer.document.upload`
- `customer.communication.read`
- `customer.communication.create`
- `customer.recovery.read`
- `customer.risk.read`
- `customer.ai.read`
- `customer.import`
- `customer.export`

## UI Model
- `Customer List`
- searchable, filterable, duplicate-aware table

- `Customer Detail`
- profile header, risk chip, AI summary, primary actions

- `Section Tabs`
- Overview
- KYC
- Addresses
- Employment
- Guarantors
- References
- Documents
- Communications
- Recovery
- Timeline

- `Bulk Operations`
- import card
- export action

## Initial API Surface
- `GET /api/v1/customers`
- `POST /api/v1/customers`
- `GET /api/v1/customers/:customerId`
- `PUT /api/v1/customers/:customerId`
- `GET /api/v1/customers/:customerId/duplicates`
- `POST /api/v1/customers/import`
- `GET /api/v1/customers/export`

## Notes For Current Implementation
- Initial implementation will establish the backend and frontend skeleton with live CRUD for primary customer record and read-only supporting sections backed by Prisma entities.
- Duplicate detection will be implemented as deterministic exact matching on key fields with a scored response shape.
- Bulk import/export will be implemented as enterprise-friendly endpoints with current simplified processing and clear extension points for Redis/BullMQ jobs.
