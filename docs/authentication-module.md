# FinBridge Authentication Module

## 1. Business Analysis
- The Authentication Module protects every tenant-aware workflow inside `FinBridge`.
- The module balances low-friction access with enterprise security, auditability, and tenant isolation.
- It must support human users first, with a clean expansion path for MFA, SSO, API keys, and delegated administration.
- Business value comes from secure access, reduced operational risk, session visibility, and traceable security events.

## 2. Functional Requirements
- Authenticate users with email and password.
- Resolve active tenant membership during sign-in.
- Issue short-lived access tokens and rotatable refresh tokens.
- Revoke sessions on logout or security action.
- Return current identity, tenant, role, and permission summary.
- Protect private API routes with bearer authentication.
- Log every security-sensitive authentication event.

## 3. User Stories
- As an operations analyst, I sign in quickly and reach my tenant workspace.
- As a tenant admin, I need clear feedback when a user lacks active tenant access.
- As a security owner, I need login, refresh, and logout events to be searchable.
- As a user, I need my expired access token to recover seamlessly through refresh.
- As a platform admin, I need revocable sessions to reduce account compromise risk.

## 4. Business Workflow
1. User submits credentials.
2. System validates payload and resolves user identity.
3. System checks password, user status, tenant status, and active membership.
4. System creates a revocable session and returns token pair plus permission context.
5. Application stores auth state and unlocks protected routes.
6. Subsequent requests use access token authentication.
7. Refresh rotates tokens and replaces the active session lineage.
8. Logout revokes the current session and clears client state.

## 5. Screen Flow
1. `Login Screen`
2. `Submitting State`
3. `Success -> Protected App Shell`
4. `Session Bootstrap -> Dashboard`
5. `Expired Access Token -> Silent Refresh`
6. `Refresh Failure -> Login Redirect`
7. `Profile / Session Surface -> Logout`

## 6. UX
- Keep sign-in focused, minimal, and low-noise.
- Show one primary action only: `Sign In`.
- Surface errors without exposing security details.
- Preserve intended route on auth redirect.
- Make session loss understandable and recoverable.

## 7. UI Components
- Login card
- Email field
- Password field
- Tenant slug field
- Submit button
- Error alert
- Full-page bootstrap state
- Protected route wrapper
- App-shell header logout control

## 8. Database
- `users` stores global identity.
- `tenants` stores tenant root context.
- `roles` and `permissions` store authorization vocabulary.
- `memberships` connects users to tenants and roles.
- `sessions` stores hashed refresh-token sessions with revoke state.
- `audit_events` stores immutable auth activity.

## 9. Prisma Schema
- `User`: unique email, status, password hash, last login time.
- `Tenant`: unique slug, status, timestamps.
- `Role`: unique code and many-to-many permissions.
- `Permission`: unique code and descriptive name.
- `Membership`: unique `(tenantId, userId)` with role assignment.
- `Session`: unique `refreshTokenHash`, tenant/user/membership FKs, expiry, revocation.
- `AuditEvent`: actor, action, resource metadata, timestamp.

## 10. REST APIs
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/me`
- Future additions:
- `GET /api/v1/auth/sessions`
- `DELETE /api/v1/auth/sessions/:sessionId`
- `POST /api/v1/auth/password/forgot`
- `POST /api/v1/auth/password/reset`

## 11. Validation
- Email must be valid and normalized to lowercase.
- Password is required and must meet minimum length.
- Refresh and logout requests require a non-empty refresh token.
- Disabled users, disabled tenants, and revoked memberships are blocked.
- Invalid credentials return safe generic responses.

## 12. Permissions
- Base auth permissions are:
- `auth.login`
- `auth.refresh`
- `auth.logout`
- `auth.session.read`
- `auth.session.revoke`
- Tenant-scoped permissions are resolved from active membership role.
- Frontend uses permissions for visibility; backend enforces them.

## 13. Notifications
- Suspicious login notification
- Forced logout notification
- Password reset completion notification
- Future MFA enrollment confirmation
- Optional tenant admin alerts for repeated auth failures

## 14. Reports
- Successful logins by day
- Failed logins by tenant
- Active sessions by tenant
- Revoked sessions by actor
- Top auth failure reasons
- Future MFA adoption metrics

## 15. AI Features
- Risk scoring for suspicious auth behavior
- Natural-language investigation summaries for security reviewers
- Login anomaly suggestions based on location, device, and velocity
- Human-confirmed security action recommendations only

## 16. Edge Cases
- Valid user with no active membership
- Valid user in disabled tenant
- Expired refresh token
- Refresh token replay
- Logout request for already revoked session
- Multiple tenant memberships with missing tenant selection

## 17. Unit Testing
- Password verification
- Access token issuance
- Refresh token issuance and hashing
- Refresh token verification
- Login validation
- Auth error mapping
- Permission extraction from membership

## 18. Integration Testing
- Login success and failure
- Refresh success and replay failure
- Logout revocation behavior
- Protected route rejection without token
- Protected route success with token
- Audit event creation on login and logout

## 19. API Testing
- Status code coverage for auth endpoints
- Response shape validation
- Invalid payload handling
- Invalid token handling
- Rate-limit behavior on login
- Authorization header parsing

## 20. React Implementation
- `Redux Toolkit` stores auth session summary.
- `React Query` handles async mutation and future `me` query hydration.
- `React Router` protects private routes.
- `Material UI` provides enterprise login and shell components.
- Implemented files:
- `apps/web/src/features/auth/*`
- `apps/web/src/shared/components/ProtectedRoute.tsx`
- `apps/web/src/shared/layouts/AppShellLayout.tsx`

## 21. Express Implementation
- `Express` exposes versioned auth routes.
- `Zod` validates payloads.
- `Prisma` repositories access user, membership, session, and audit data.
- `JWT` issues and verifies token pairs.
- `Helmet`, rate limiting, structured logging, and central error handling are included.
- Implemented files:
- `apps/api/src/modules/auth/*`
- `apps/api/src/modules/audit/application/audit.service.ts`
- `apps/api/src/core/*`

## 22. Documentation
- This document defines the business and technical contract for the Authentication Module.
- Code scaffold aligns with the documented flows, entities, validation, and audit rules.
- Recommended next expansions are MFA, SSO, password reset, session management UI, Redis-backed revocation cache, and BullMQ-driven security notifications.
