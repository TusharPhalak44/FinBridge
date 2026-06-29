import type { CustomerDetail, CustomerListItem, DuplicateResult } from "../../../shared/types/customer";
import { apiClient } from "../../auth/api/authApi";

export interface CustomerListFilters {
  search?: string;
  status?: string;
  riskLevel?: string;
  delinquencyBucket?: string;
}

function authHeaders(accessToken: string) {
  return {
    Authorization: `Bearer ${accessToken}`
  };
}

export async function fetchCustomers(
  accessToken: string,
  filters: CustomerListFilters
): Promise<CustomerListItem[]> {
  const response = await apiClient.get<CustomerListItem[]>("/customers", {
    headers: authHeaders(accessToken),
    params: filters
  });

  return response.data;
}

export async function fetchCustomerById(
  accessToken: string,
  customerId: string
): Promise<CustomerDetail> {
  const response = await apiClient.get<CustomerDetail>(`/customers/${customerId}`, {
    headers: authHeaders(accessToken)
  });

  return response.data;
}

export async function fetchCustomerDuplicates(
  accessToken: string,
  customerId: string
): Promise<DuplicateResult> {
  const response = await apiClient.get<DuplicateResult>(`/customers/${customerId}/duplicates`, {
    headers: authHeaders(accessToken)
  });

  return response.data;
}

export async function exportCustomers(
  accessToken: string,
  filters: CustomerListFilters
): Promise<{ exportedAt: string; rowCount: number; rows: CustomerListItem[] }> {
  const response = await apiClient.get("/customers/export", {
    headers: authHeaders(accessToken),
    params: filters
  });

  return response.data;
}
