import type { DashboardExecutiveData } from "../../../shared/types/dashboard";
import { apiClient } from "../../auth/api/authApi";

function authHeaders(accessToken: string) {
  return {
    Authorization: `Bearer ${accessToken}`
  };
}

export async function fetchExecutiveDashboard(
  accessToken: string
): Promise<DashboardExecutiveData> {
  const response = await apiClient.get<DashboardExecutiveData>("/dashboard/executive", {
    headers: authHeaders(accessToken)
  });

  return response.data;
}
