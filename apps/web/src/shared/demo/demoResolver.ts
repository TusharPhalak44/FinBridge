import { isDemoModeEnabled } from "../config/runtime";

export class AuthenticationRequiredError extends Error {
  constructor() {
    super("Authentication is required to load this resource.");
    this.name = "AuthenticationRequiredError";
  }
}

interface DemoResolverOptions<T> {
  accessToken: string | null;
  loadLive: (accessToken: string) => Promise<T>;
  loadDemo: () => Promise<T> | T;
  demoMode?: boolean;
}

export async function resolveDemoableData<T>({
  accessToken,
  loadLive,
  loadDemo,
  demoMode = isDemoModeEnabled
}: DemoResolverOptions<T>): Promise<T> {
  if (demoMode) {
    if (!accessToken) {
      return await loadDemo();
    }

    try {
      return await loadLive(accessToken);
    } catch {
      return await loadDemo();
    }
  }

  if (!accessToken) {
    throw new AuthenticationRequiredError();
  }

  return loadLive(accessToken);
}
