# FinBridge Executive Dashboard

## Purpose
- The Executive Dashboard is the control tower for collections, recovery, settlement, and branch performance.
- It is designed for leaders who need to scan enterprise health quickly, identify exceptions, and drill into operational bottlenecks.
- The experience should feel similar in clarity and density to Salesforce, HubSpot, and Microsoft Dynamics, while keeping the premium FinBridge banking tone.

## Design Goals
- Surface enterprise KPIs above all else.
- Highlight collections, recovery, and risk signals first.
- Show live operational activity without overwhelming the page.
- Make every widget drill-down ready even when current implementation uses static data.
- Keep the layout desktop-first with strong information hierarchy.

## Primary Layout
- `Header Row`
- Dashboard title, date context, portfolio status chip, and primary actions.

- `Executive KPI Strip`
- Six compact cards for portfolio-level health and movement.

- `Operational Performance Band`
- Today’s Collections
- PTP
- Recovery Funnel
- Recovery Rate

- `Branch and Agent Band`
- Branch Performance
- Agent Leaderboard
- Live Calls

- `Risk and Insight Band`
- AI Insights
- Alerts
- Collection Heat Map
- Bucket Analytics
- Risk Distribution

- `Recovery and Cash Band`
- Settlement Trends
- Cash Collection
- Performance Charts

- `Activity and Decision Band`
- Latest Activities
- Recent Payments
- Upcoming Follow Ups
- Pending Approvals

## Widget Intent
- `Executive KPIs`
- Show top portfolio metrics with trend direction and compact commentary.

- `Today’s Collections`
- Show target vs actual, collected amount, and intraday trend.

- `PTP`
- Show promise-to-pay commitments, kept vs broken ratio, and today’s due promises.

- `Recovery Funnel`
- Show stage drop-off from assigned accounts to recovered cash.

- `Recovery Rate`
- Show month-to-date and rolling-period recovery effectiveness.

- `Branch Performance`
- Compare branches against collection targets and recovery ratios.

- `Agent Leaderboard`
- Rank agents by collected amount, recovery rate, and follow-up quality.

- `Live Calls`
- Show active calls, answered ratio, average talk time, and queue pressure.

- `AI Insights`
- Surface model-generated risk, trend, and anomaly insights with confidence signals.

- `Alerts`
- Show high-severity operational and portfolio issues needing intervention.

- `Collection Heat Map`
- Show collection intensity by branch and delinquency bucket.

- `Bucket Analytics`
- Show distribution of accounts or balances across delinquency buckets.

- `Risk Distribution`
- Show concentration of risk segments across low, medium, high, and critical profiles.

- `Settlement Trends`
- Show settlement count, average discount, and recent settlement trajectory.

- `Cash Collection`
- Show cumulative and daily cash realization performance.

- `Performance Charts`
- Show combined trend view for target, actual, and recovery efficiency.

- `Latest Activities`
- Show operational events across branches, agents, and workflows.

- `Recent Payments`
- Show latest successful payment receipts and important payment metadata.

- `Upcoming Follow Ups`
- Show due follow-up tasks and next-contact priorities.

- `Pending Approvals`
- Show approval bottlenecks that can affect recovery or settlements.

## Visual Hierarchy
- Most important areas: KPI strip, Today’s Collections, Recovery Funnel, Branch Performance, AI Insights, Alerts.
- Secondary areas: Live Calls, Heat Map, Bucket Analytics, Settlement Trends, Performance Charts.
- Tertiary areas: activity feeds, recent payments, follow-ups, approvals.

## Grid Strategy
- Use a 12-column desktop grid.
- KPI cards span `2` columns each on large screens.
- Primary charts span `4` to `8` columns depending on importance.
- Operational lists use `3` to `4` column side panels.
- The page should remain usable from `1280px` upward and gracefully stack below that.

## Interaction Model
- Every card should support a future drill-down action.
- Lists should expose the top 4 to 6 items, with a future `View All` path.
- Alerts and AI insights should visually stand out through border and chip treatment, not loud colors.
- Charts should favor clear labels and operational readability over decorative graphics.

## Enterprise UX Rules
- Show both absolute values and contextual trend.
- Never use color alone for risk or status.
- Keep card headers consistent: title, subtitle, optional chip, optional action.
- Use compact footers for trend summaries and next actions.
- Preserve enough whitespace to feel premium even with dense data.

## Implementation Notes
- Initial implementation uses static mock data for layout validation.
- Build with existing React, TypeScript, and Material UI stack only.
- Prefer reusable dashboard primitives for KPI cards, section cards, list cards, and simple chart blocks.
