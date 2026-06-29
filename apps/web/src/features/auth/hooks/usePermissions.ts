import { useAuth } from "./useAuth";

export function usePermissions() {
  const {
    auth: { membership }
  } = useAuth();

  const permissions = membership?.permissions ?? [];

  return {
    permissions,
    can: (permission: string) => permissions.includes(permission)
  };
}
