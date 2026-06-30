import { useQuery } from "@tanstack/react-query";
import { demoExecutiveDashboardData } from "../../../shared/demo/dashboardDemoData";
import { resolveDemoableData } from "../../../shared/demo/demoResolver";
import { useAuth } from "../../auth/hooks/useAuth";
import { fetchExecutiveDashboard } from "../api/dashboardApi";

export function useExecutiveDashboard() {
  const {
    auth: { accessToken }
  } = useAuth();

  return useQuery({
    queryKey: ["executive-dashboard", accessToken],
    queryFn: () =>
      resolveDemoableData({
        accessToken,
        loadLive: (token) => fetchExecutiveDashboard(token),
        loadDemo: () => demoExecutiveDashboardData
      })
  });
}
