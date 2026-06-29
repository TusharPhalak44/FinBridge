import AutoGraphIcon from "@mui/icons-material/AutoGraph";
import CallIcon from "@mui/icons-material/Call";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import PlaceIcon from "@mui/icons-material/Place";
import PaymentsIcon from "@mui/icons-material/Payments";
import PsychologyIcon from "@mui/icons-material/Psychology";
import {
  Box,
  Button,
  Chip,
  Divider,
  Grid,
  Stack,
  Typography
} from "@mui/material";
import {
  DashboardSectionCard,
  ExecutiveKpiCard,
  FeedList,
  FunnelStages,
  HeatMapGrid,
  MetricRows,
  RankedList,
  SparkBars
} from "../components/DashboardPrimitives";

const executiveKpis = [
  { title: "Portfolio Outstanding", value: "$18.4M", delta: "+4.8%", trend: "up" as const, note: "vs last 7 days" },
  { title: "Collected Today", value: "$412K", delta: "+9.2%", trend: "up" as const, note: "target attainment 86%" },
  { title: "Recovery Rate", value: "68.4%", delta: "+2.1%", trend: "up" as const, note: "month to date" },
  { title: "PTP Kept", value: "74.2%", delta: "-1.4%", trend: "down" as const, note: "daily execution" },
  { title: "High Risk Accounts", value: "1,248", delta: "-3.7%", trend: "up" as const, note: "better than yesterday" },
  { title: "Pending Approvals", value: "37", delta: "+6", trend: "down" as const, note: "needs manager attention" }
];

const funnelStages = [
  { label: "Accounts Assigned", value: "12,480", width: "100%", color: "#12324A" },
  { label: "Customers Contacted", value: "9,240", width: "82%", color: "#1B5678" },
  { label: "PTP Secured", value: "4,860", width: "64%", color: "#1F7A8C" },
  { label: "Settlements Offered", value: "2,180", width: "44%", color: "#4B97A3" },
  { label: "Recovered", value: "$412K", width: "30%", color: "#6CB3A8" }
];

const branchPerformance = [
  { label: "Mumbai Central", value: "92%", helper: "$121K collected", progress: 92, tone: "success" as const },
  { label: "Delhi North", value: "86%", helper: "$98K collected", progress: 86, tone: "info" as const },
  { label: "Bengaluru East", value: "79%", helper: "$81K collected", progress: 79, tone: "warning" as const },
  { label: "Pune West", value: "73%", helper: "$64K collected", progress: 73, tone: "warning" as const }
];

const liveCallMetrics = [
  { label: "Active Calls", value: "42", helper: "11 escalated cases" },
  { label: "Answer Rate", value: "63%", helper: "rolling 30 min", progress: 63, tone: "info" as const },
  { label: "Avg Talk Time", value: "6m 18s", helper: "healthy engagement" },
  { label: "Queue Pressure", value: "Medium", helper: "8 customers waiting", progress: 58, tone: "warning" as const }
];

const bucketAnalytics = [
  { label: "0-30 DPD", value: "31%", helper: "best recovery opportunity", progress: 31 },
  { label: "31-60 DPD", value: "26%", helper: "stable contactability", progress: 26 },
  { label: "61-90 DPD", value: "21%", helper: "watch settlement requests", progress: 21, tone: "warning" as const },
  { label: "90+ DPD", value: "22%", helper: "high risk inventory", progress: 22, tone: "error" as const }
];

const riskDistribution = [
  { label: "Low Risk", value: "24%", helper: "steady payment behavior", progress: 24, tone: "success" as const },
  { label: "Medium Risk", value: "38%", helper: "needs follow-up discipline", progress: 38, tone: "info" as const },
  { label: "High Risk", value: "27%", helper: "higher settlement demand", progress: 27, tone: "warning" as const },
  { label: "Critical Risk", value: "11%", helper: "legal/watchlist candidates", progress: 11, tone: "error" as const }
];

const agents = [
  { name: "Aisha Khan", value: "$48K", secondary: "82% recovery | 17 cases closed" },
  { name: "Rohan Mehta", value: "$44K", secondary: "76% recovery | 14 PTP kept" },
  { name: "Priya Nair", value: "$39K", secondary: "71% recovery | 29 follow-ups" },
  { name: "Vikram Patel", value: "$35K", secondary: "69% recovery | 9 settlements" }
];

const aiInsights = [
  {
    title: "Settlement propensity increased in 61-90 DPD bucket",
    subtitle: "AI recommends pushing guided settlement offers in Bengaluru East and Pune West.",
    meta: "Confidence 91%"
  },
  {
    title: "PTP slippage risk rising for weekend commitments",
    subtitle: "Consider supervisor review for promises above $5K with no callback in 24h.",
    meta: "Confidence 87%",
    severity: "warning" as const
  },
  {
    title: "Top agents outperforming after 11 AM campaigns",
    subtitle: "Replicate call windows across Delhi North to improve contact rates.",
    meta: "Confidence 84%"
  }
];

const alerts = [
  { title: "Branch target at risk", subtitle: "Pune West has missed hourly collection target for 3 consecutive slots.", meta: "5 min ago", severity: "warning" as const },
  { title: "Approval backlog", subtitle: "7 high-value settlements are waiting for manager approval.", meta: "12 min ago", severity: "warning" as const },
  { title: "Critical bucket growth", subtitle: "90+ DPD balance increased 3.4% since yesterday.", meta: "18 min ago", severity: "warning" as const }
];

const heatMapCells = [
  { label: "Mumbai / 0-30", value: 82 },
  { label: "Mumbai / 31-60", value: 71 },
  { label: "Delhi / 61-90", value: 64 },
  { label: "Delhi / 90+", value: 52 },
  { label: "Bengaluru / 0-30", value: 61 },
  { label: "Bengaluru / 31-60", value: 57 },
  { label: "Pune / 61-90", value: 49 },
  { label: "Pune / 90+", value: 43 }
];

const latestActivities = [
  { title: "Settlement approved", subtitle: "Branch manager approved discount for case FB-29184.", meta: "2 min ago" },
  { title: "Promise kept", subtitle: "Customer paid as committed in Delhi North.", meta: "7 min ago" },
  { title: "Escalation opened", subtitle: "High-value account escalated to legal review.", meta: "11 min ago", severity: "warning" as const },
  { title: "Campaign imported", subtitle: "Morning collections list synced from dialer.", meta: "15 min ago" }
];

const recentPayments = [
  { title: "$12,400 received", subtitle: "FB-28391 | UPI | Mumbai Central", meta: "09:42 AM" },
  { title: "$8,950 received", subtitle: "FB-28813 | NetBanking | Delhi North", meta: "09:30 AM" },
  { title: "$5,200 received", subtitle: "FB-27944 | Card | Bengaluru East", meta: "09:18 AM" },
  { title: "$4,100 received", subtitle: "FB-28777 | Cash Branch | Pune West", meta: "09:05 AM" }
];

const followUps = [
  { title: "High-value callback", subtitle: "Call customer for restructured payment plan review.", meta: "10:30 AM" },
  { title: "PTP confirmation", subtitle: "Confirm promised transfer before noon cutoff.", meta: "11:00 AM" },
  { title: "Settlement reminder", subtitle: "Reminder for approved settlement expiring today.", meta: "01:15 PM" },
  { title: "Risk review", subtitle: "Supervisor follow-up for repeated promise breaks.", meta: "03:00 PM" }
];

const approvals = [
  { title: "Settlement discount 18%", subtitle: "Needs regional manager approval for FB-29184.", meta: "Priority High", severity: "warning" as const },
  { title: "Write-off recommendation", subtitle: "Compliance review pending for legacy account.", meta: "Priority High", severity: "warning" as const },
  { title: "Payment plan override", subtitle: "Agent requested 6-month structured plan exception.", meta: "Priority Medium" },
  { title: "Branch target correction", subtitle: "Finance validation required for revised daily target.", meta: "Priority Medium" }
];

export function DashboardPage() {
  return (
    <Stack spacing={3}>
      <Box>
        <Stack
          direction={{ xs: "column", md: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", md: "center" }}
          spacing={2}
        >
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, color: "primary.main" }}>
              Executive Dashboard
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
              Collections, recovery, risk, and branch intelligence for today’s operating window.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Chip icon={<CheckCircleOutlineIcon />} label="Portfolio Stable" color="success" variant="outlined" />
            <Button variant="outlined" startIcon={<AutoGraphIcon />}>
              Export Summary
            </Button>
            <Button variant="contained" startIcon={<PsychologyIcon />}>
              AI Briefing
            </Button>
          </Stack>
        </Stack>
      </Box>

      <Grid container spacing={3}>
        {executiveKpis.map((item) => (
          <Grid key={item.title} size={{ xs: 12, sm: 6, xl: 2 }}>
            <ExecutiveKpiCard {...item} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 4 }}>
          <DashboardSectionCard
            title="Today's Collections"
            subtitle="Target vs realized cash inflow"
            chipLabel="On Track"
            chipColor="success"
          >
            <Typography variant="h3" sx={{ fontWeight: 700, color: "primary.main" }}>
              $412K
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              86% of the daily target has been achieved with stronger branch contribution from Mumbai Central.
            </Typography>
            <Box sx={{ mt: 3 }}>
              <MetricRows
                items={[
                  { label: "Daily Target", value: "$480K", progress: 86, helper: "short by $68K", tone: "success" },
                  { label: "Cash Realized", value: "$271K", helper: "65.8% of total collections" },
                  { label: "Digital Payments", value: "$141K", helper: "UPI + NetBanking mix" }
                ]}
              />
            </Box>
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <DashboardSectionCard title="PTP" subtitle="Promise-to-pay tracking" chipLabel="74.2% Kept" chipColor="info">
            <MetricRows
              items={[
                { label: "Promises Due Today", value: "184", helper: "portfolio spread across 4 branches" },
                { label: "Promises Kept", value: "136", progress: 74, helper: "48 still open", tone: "success" },
                { label: "Promises Broken", value: "23", helper: "requires same-day callback", progress: 26, tone: "warning" },
                { label: "Avg PTP Ticket", value: "$1,820", helper: "slightly above weekly average" }
              ]}
            />
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <DashboardSectionCard title="Recovery Funnel" subtitle="Conversion from assignment to recovery">
            <FunnelStages stages={funnelStages} />
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 3 }}>
          <DashboardSectionCard title="Recovery Rate" subtitle="Rolling recovery effectiveness">
            <Typography variant="h3" sx={{ fontWeight: 700 }}>
              68.4%
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Month-to-date recovery is trending above plan with settlement conversion improving.
            </Typography>
            <Box sx={{ mt: 3 }}>
              <SparkBars values={[48, 51, 55, 57, 61, 64, 68]} />
            </Box>
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <DashboardSectionCard title="Branch Performance" subtitle="Target attainment by branch" chipLabel="4 Active Branches">
            <MetricRows items={branchPerformance} />
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <DashboardSectionCard title="Agent Leaderboard" subtitle="Top collectors by realized value">
            <RankedList items={agents} />
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <DashboardSectionCard title="Live Calls" subtitle="Realtime dialer and queue pressure" chipLabel="42 Live" chipColor="info">
            <MetricRows items={liveCallMetrics} />
            <Stack direction="row" spacing={1} sx={{ mt: 3 }}>
              <Chip icon={<CallIcon />} label="Answered 63%" size="small" />
              <Chip label="Connect Rate 39%" size="small" />
            </Stack>
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <DashboardSectionCard title="AI Insights" subtitle="Model-generated operating recommendations" chipLabel="3 Signals" chipColor="secondary">
            <FeedList items={aiInsights} />
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <DashboardSectionCard title="Alerts" subtitle="Issues requiring leadership attention" chipLabel="High Priority" chipColor="warning">
            <FeedList items={alerts} />
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <DashboardSectionCard title="Collection Heat Map" subtitle="Branch and delinquency intensity" chipLabel="Live View">
            <HeatMapGrid cells={heatMapCells} />
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <DashboardSectionCard title="Bucket Analytics" subtitle="Collections inventory by delinquency">
            <MetricRows items={bucketAnalytics} />
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <DashboardSectionCard title="Risk Distribution" subtitle="Portfolio concentration by risk band">
            <MetricRows items={riskDistribution} />
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <DashboardSectionCard title="Settlement Trends" subtitle="Settlement movement over 7 days">
            <Typography variant="h4" sx={{ fontWeight: 700 }}>
              184
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Settlements proposed this week with 42.6% accepted.
            </Typography>
            <Box sx={{ mt: 3 }}>
              <SparkBars values={[12, 16, 14, 20, 22, 28, 31]} />
            </Box>
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <DashboardSectionCard title="Cash Collection" subtitle="Realized cash by payment mode">
            <MetricRows
              items={[
                { label: "Branch Cash", value: "$95K", progress: 35, helper: "strong walk-in recoveries" },
                { label: "UPI", value: "$121K", progress: 44, helper: "highest digital share", tone: "success" },
                { label: "NetBanking", value: "$88K", progress: 32, helper: "corporate accounts heavy" },
                { label: "Card / Other", value: "$67K", progress: 24, helper: "stable conversion" }
              ]}
            />
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <DashboardSectionCard title="Performance Charts" subtitle="Target, actual, and recovery momentum">
            <Stack spacing={2}>
              <Box>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2">Target Achievement</Typography>
                  <Typography variant="subtitle2">86%</Typography>
                </Stack>
                <LinearMetric value={86} color="#12324A" />
              </Box>
              <Box>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2">Recovery Momentum</Typography>
                  <Typography variant="subtitle2">68%</Typography>
                </Stack>
                <LinearMetric value={68} color="#1F7A8C" />
              </Box>
              <Box>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2">Settlement Conversion</Typography>
                  <Typography variant="subtitle2">43%</Typography>
                </Stack>
                <LinearMetric value={43} color="#4F7C96" />
              </Box>
            </Stack>
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 3 }}>
          <DashboardSectionCard title="Latest Activities" subtitle="Live operating activity">
            <FeedList items={latestActivities} />
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 3 }}>
          <DashboardSectionCard title="Recent Payments" subtitle="Latest successful receipts">
            <FeedList items={recentPayments} />
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 3 }}>
          <DashboardSectionCard title="Upcoming Follow Ups" subtitle="Next contact priorities">
            <FeedList items={followUps} />
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 3 }}>
          <DashboardSectionCard title="Pending Approvals" subtitle="Items blocking recovery actions" chipLabel="37 Waiting" chipColor="warning">
            <FeedList items={approvals} />
          </DashboardSectionCard>
        </Grid>
      </Grid>

      <Divider />

      <Stack direction={{ xs: "column", md: "row" }} spacing={2} alignItems={{ xs: "flex-start", md: "center" }}>
        <Chip icon={<PlaceIcon />} label="Collection Heat Map Active" variant="outlined" />
        <Chip icon={<PaymentsIcon />} label="Cash Collection Feed Live" variant="outlined" />
        <Chip icon={<PendingActionsIcon />} label="Approval Queue Connected" variant="outlined" />
      </Stack>
    </Stack>
  );
}

function LinearMetric({ value, color }: { value: number; color: string }) {
  return (
    <Box
      sx={{
        mt: 1,
        height: 10,
        borderRadius: 999,
        backgroundColor: "rgba(18, 50, 74, 0.08)",
        overflow: "hidden"
      }}
    >
      <Box
        sx={{
          width: `${value}%`,
          height: "100%",
          borderRadius: 999,
          backgroundColor: color
        }}
      />
    </Box>
  );
}
