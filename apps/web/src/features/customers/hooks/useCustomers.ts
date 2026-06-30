import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import {
  demoCustomerDetail,
  demoCustomerExport,
  demoCustomers,
  demoDuplicateResult
} from "../../../shared/demo/customerDemoData";
import { resolveDemoableData } from "../../../shared/demo/demoResolver";
import { useAuth } from "../../auth/hooks/useAuth";
import {
  exportCustomers,
  fetchCustomerById,
  fetchCustomerDuplicates,
  fetchCustomers,
  type CustomerListFilters
} from "../api/customersApi";

export function useCustomers(filters: CustomerListFilters) {
  const {
    auth: { accessToken }
  } = useAuth();

  return useQuery({
    queryKey: ["customers", accessToken, filters],
    queryFn: () =>
      resolveDemoableData({
        accessToken,
        loadLive: (token) => fetchCustomers(token, filters),
        loadDemo: () => demoCustomers
      })
  });
}

export function useCustomer(customerId: string) {
  const {
    auth: { accessToken }
  } = useAuth();

  return useQuery({
    queryKey: ["customer", accessToken, customerId],
    queryFn: () =>
      resolveDemoableData({
        accessToken,
        loadLive: (token) => fetchCustomerById(token, customerId),
        loadDemo: () => demoCustomerDetail
      }),
    enabled: Boolean(customerId)
  });
}

export function useCustomerDuplicates(customerId: string) {
  const {
    auth: { accessToken }
  } = useAuth();

  return useQuery({
    queryKey: ["customer-duplicates", accessToken, customerId],
    queryFn: () =>
      resolveDemoableData({
        accessToken,
        loadLive: (token) => fetchCustomerDuplicates(token, customerId),
        loadDemo: () => demoDuplicateResult(customerId)
      }),
    enabled: Boolean(customerId)
  });
}

export function useCustomerExport(filters: CustomerListFilters) {
  const {
    auth: { accessToken }
  } = useAuth();

  return useMemo(() => {
    return () =>
      resolveDemoableData({
        accessToken,
        loadLive: (token) => exportCustomers(token, filters),
        loadDemo: () => demoCustomerExport()
      });
  }, [accessToken, filters]);
}
