export interface DashboardKpi {
  title: string;
  value: string;
  delta: string;
  trend: "up" | "down";
  note: string;
}

export interface DashboardMetricItem {
  label: string;
  value: string;
  helper: string;
  progress?: number;
  tone?: "success" | "info" | "warning" | "error";
}

export interface DashboardFeedItem {
  title: string;
  subtitle: string;
  meta: string;
  severity?: "warning";
}

export interface DashboardExecutiveData {
  executiveKpis: DashboardKpi[];
  funnelStages: Array<{ label: string; value: string; width: string; color: string }>;
  branchPerformance: DashboardMetricItem[];
  liveCallMetrics: DashboardMetricItem[];
  bucketAnalytics: DashboardMetricItem[];
  riskDistribution: DashboardMetricItem[];
  agents: Array<{ name: string; value: string; secondary: string }>;
  aiInsights: DashboardFeedItem[];
  alerts: DashboardFeedItem[];
  heatMapCells: Array<{ label: string; value: number }>;
  latestActivities: DashboardFeedItem[];
  recentPayments: DashboardFeedItem[];
  followUps: DashboardFeedItem[];
  approvals: DashboardFeedItem[];
}
