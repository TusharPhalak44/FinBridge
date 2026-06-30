import AutoGraphIcon from "@mui/icons-material/AutoGraph";
import CallIcon from "@mui/icons-material/Call";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import PlaceIcon from "@mui/icons-material/Place";
import PaymentsIcon from "@mui/icons-material/Payments";
import PsychologyIcon from "@mui/icons-material/Psychology";
import {
  Alert,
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
import { ErrorState, LoadingState, EmptyState } from "../../../shared/components/DataState";
import { isDemoModeEnabled } from "../../../shared/config/runtime";
import { useExecutiveDashboard } from "../hooks/useExecutiveDashboard";

export function DashboardPage() {
  const dashboardQuery = useExecutiveDashboard();
  const data = dashboardQuery.data;

  if (dashboardQuery.isLoading) {
    return (
      <LoadingState
        title="Loading Executive Dashboard"
        description="FinBridge is loading the latest collections, recovery, and branch performance data."
      />
    );
  }

  if (dashboardQuery.isError) {
    return (
      <ErrorState
        title="Executive dashboard is unavailable"
        description="Live executive metrics could not be loaded. Please retry after the dashboard API is available."
        actionLabel="Retry"
        onAction={() => void dashboardQuery.refetch()}
      />
    );
  }

  if (!data || data.executiveKpis.length === 0) {
    return (
      <EmptyState
        title="No executive dashboard data"
        description="FinBridge does not have executive dashboard data to display for the current tenant."
      />
    );
  }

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

      {isDemoModeEnabled ? (
        <Alert severity="info">
          `DEMO_MODE` is enabled, so the executive dashboard is rendering centralized preview data.
        </Alert>
      ) : null}

      <Grid container spacing={3}>
        {data.executiveKpis.map((item) => (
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
            <FunnelStages stages={data.funnelStages} />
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
            <MetricRows items={data.branchPerformance} />
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <DashboardSectionCard title="Agent Leaderboard" subtitle="Top collectors by realized value">
            <RankedList items={data.agents} />
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <DashboardSectionCard title="Live Calls" subtitle="Realtime dialer and queue pressure" chipLabel="42 Live" chipColor="info">
            <MetricRows items={data.liveCallMetrics} />
            <Stack direction="row" spacing={1} sx={{ mt: 3 }}>
              <Chip icon={<CallIcon />} label="Answered 63%" size="small" />
              <Chip label="Connect Rate 39%" size="small" />
            </Stack>
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <DashboardSectionCard title="AI Insights" subtitle="Model-generated operating recommendations" chipLabel="3 Signals" chipColor="secondary">
            <FeedList items={data.aiInsights} />
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <DashboardSectionCard title="Alerts" subtitle="Issues requiring leadership attention" chipLabel="High Priority" chipColor="warning">
            <FeedList items={data.alerts} />
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <DashboardSectionCard title="Collection Heat Map" subtitle="Branch and delinquency intensity" chipLabel="Live View">
            <HeatMapGrid cells={data.heatMapCells} />
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <DashboardSectionCard title="Bucket Analytics" subtitle="Collections inventory by delinquency">
            <MetricRows items={data.bucketAnalytics} />
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <DashboardSectionCard title="Risk Distribution" subtitle="Portfolio concentration by risk band">
            <MetricRows items={data.riskDistribution} />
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
            <FeedList items={data.latestActivities} />
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 3 }}>
          <DashboardSectionCard title="Recent Payments" subtitle="Latest successful receipts">
            <FeedList items={data.recentPayments} />
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 3 }}>
          <DashboardSectionCard title="Upcoming Follow Ups" subtitle="Next contact priorities">
            <FeedList items={data.followUps} />
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 3 }}>
          <DashboardSectionCard title="Pending Approvals" subtitle="Items blocking recovery actions" chipLabel="37 Waiting" chipColor="warning">
            <FeedList items={data.approvals} />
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
