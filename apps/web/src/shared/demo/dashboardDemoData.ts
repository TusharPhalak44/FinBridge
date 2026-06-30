import type { DashboardExecutiveData } from "../types/dashboard";

export const demoExecutiveDashboardData: DashboardExecutiveData = {
  executiveKpis: [
    { title: "Portfolio Outstanding", value: "$18.4M", delta: "+4.8%", trend: "up", note: "vs last 7 days" },
    { title: "Collected Today", value: "$412K", delta: "+9.2%", trend: "up", note: "target attainment 86%" },
    { title: "Recovery Rate", value: "68.4%", delta: "+2.1%", trend: "up", note: "month to date" },
    { title: "PTP Kept", value: "74.2%", delta: "-1.4%", trend: "down", note: "daily execution" },
    { title: "High Risk Accounts", value: "1,248", delta: "-3.7%", trend: "up", note: "better than yesterday" },
    { title: "Pending Approvals", value: "37", delta: "+6", trend: "down", note: "needs manager attention" }
  ],
  funnelStages: [
    { label: "Accounts Assigned", value: "12,480", width: "100%", color: "#12324A" },
    { label: "Customers Contacted", value: "9,240", width: "82%", color: "#1B5678" },
    { label: "PTP Secured", value: "4,860", width: "64%", color: "#1F7A8C" },
    { label: "Settlements Offered", value: "2,180", width: "44%", color: "#4B97A3" },
    { label: "Recovered", value: "$412K", width: "30%", color: "#6CB3A8" }
  ],
  branchPerformance: [
    { label: "Mumbai Central", value: "92%", helper: "$121K collected", progress: 92, tone: "success" },
    { label: "Delhi North", value: "86%", helper: "$98K collected", progress: 86, tone: "info" },
    { label: "Bengaluru East", value: "79%", helper: "$81K collected", progress: 79, tone: "warning" },
    { label: "Pune West", value: "73%", helper: "$64K collected", progress: 73, tone: "warning" }
  ],
  liveCallMetrics: [
    { label: "Active Calls", value: "42", helper: "11 escalated cases" },
    { label: "Answer Rate", value: "63%", helper: "rolling 30 min", progress: 63, tone: "info" },
    { label: "Avg Talk Time", value: "6m 18s", helper: "healthy engagement" },
    { label: "Queue Pressure", value: "Medium", helper: "8 customers waiting", progress: 58, tone: "warning" }
  ],
  bucketAnalytics: [
    { label: "0-30 DPD", value: "31%", helper: "best recovery opportunity", progress: 31 },
    { label: "31-60 DPD", value: "26%", helper: "stable contactability", progress: 26 },
    { label: "61-90 DPD", value: "21%", helper: "watch settlement requests", progress: 21, tone: "warning" },
    { label: "90+ DPD", value: "22%", helper: "high risk inventory", progress: 22, tone: "error" }
  ],
  riskDistribution: [
    { label: "Low Risk", value: "24%", helper: "steady payment behavior", progress: 24, tone: "success" },
    { label: "Medium Risk", value: "38%", helper: "needs follow-up discipline", progress: 38, tone: "info" },
    { label: "High Risk", value: "27%", helper: "higher settlement demand", progress: 27, tone: "warning" },
    { label: "Critical Risk", value: "11%", helper: "legal/watchlist candidates", progress: 11, tone: "error" }
  ],
  agents: [
    { name: "Aisha Khan", value: "$48K", secondary: "82% recovery | 17 cases closed" },
    { name: "Rohan Mehta", value: "$44K", secondary: "76% recovery | 14 PTP kept" },
    { name: "Priya Nair", value: "$39K", secondary: "71% recovery | 29 follow-ups" },
    { name: "Vikram Patel", value: "$35K", secondary: "69% recovery | 9 settlements" }
  ],
  aiInsights: [
    {
      title: "Settlement propensity increased in 61-90 DPD bucket",
      subtitle: "AI recommends pushing guided settlement offers in Bengaluru East and Pune West.",
      meta: "Confidence 91%"
    },
    {
      title: "PTP slippage risk rising for weekend commitments",
      subtitle: "Consider supervisor review for promises above $5K with no callback in 24h.",
      meta: "Confidence 87%",
      severity: "warning"
    },
    {
      title: "Top agents outperforming after 11 AM campaigns",
      subtitle: "Replicate call windows across Delhi North to improve contact rates.",
      meta: "Confidence 84%"
    }
  ],
  alerts: [
    { title: "Branch target at risk", subtitle: "Pune West has missed hourly collection target for 3 consecutive slots.", meta: "5 min ago", severity: "warning" },
    { title: "Approval backlog", subtitle: "7 high-value settlements are waiting for manager approval.", meta: "12 min ago", severity: "warning" },
    { title: "Critical bucket growth", subtitle: "90+ DPD balance increased 3.4% since yesterday.", meta: "18 min ago", severity: "warning" }
  ],
  heatMapCells: [
    { label: "Mumbai / 0-30", value: 82 },
    { label: "Mumbai / 31-60", value: 71 },
    { label: "Delhi / 61-90", value: 64 },
    { label: "Delhi / 90+", value: 52 },
    { label: "Bengaluru / 0-30", value: 61 },
    { label: "Bengaluru / 31-60", value: 57 },
    { label: "Pune / 61-90", value: 49 },
    { label: "Pune / 90+", value: 43 }
  ],
  latestActivities: [
    { title: "Settlement approved", subtitle: "Branch manager approved discount for case FB-29184.", meta: "2 min ago" },
    { title: "Promise kept", subtitle: "Customer paid as committed in Delhi North.", meta: "7 min ago" },
    { title: "Escalation opened", subtitle: "High-value account escalated to legal review.", meta: "11 min ago", severity: "warning" },
    { title: "Campaign imported", subtitle: "Morning collections list synced from dialer.", meta: "15 min ago" }
  ],
  recentPayments: [
    { title: "$12,400 received", subtitle: "FB-28391 | UPI | Mumbai Central", meta: "09:42 AM" },
    { title: "$8,950 received", subtitle: "FB-28813 | NetBanking | Delhi North", meta: "09:30 AM" },
    { title: "$5,200 received", subtitle: "FB-27944 | Card | Bengaluru East", meta: "09:18 AM" },
    { title: "$4,100 received", subtitle: "FB-28777 | Cash Branch | Pune West", meta: "09:05 AM" }
  ],
  followUps: [
    { title: "High-value callback", subtitle: "Call customer for restructured payment plan review.", meta: "10:30 AM" },
    { title: "PTP confirmation", subtitle: "Confirm promised transfer before noon cutoff.", meta: "11:00 AM" },
    { title: "Settlement reminder", subtitle: "Reminder for approved settlement expiring today.", meta: "01:15 PM" },
    { title: "Risk review", subtitle: "Supervisor follow-up for repeated promise breaks.", meta: "03:00 PM" }
  ],
  approvals: [
    { title: "Settlement discount 18%", subtitle: "Needs regional manager approval for FB-29184.", meta: "Priority High", severity: "warning" },
    { title: "Write-off recommendation", subtitle: "Compliance review pending for legacy account.", meta: "Priority High", severity: "warning" },
    { title: "Payment plan override", subtitle: "Agent requested 6-month structured plan exception.", meta: "Priority Medium" },
    { title: "Branch target correction", subtitle: "Finance validation required for revised daily target.", meta: "Priority Medium" }
  ]
};
