import { describe, expect, it, vi } from "vitest";
import { AuthenticationRequiredError, resolveDemoableData } from "./demoResolver";

describe("resolveDemoableData", () => {
  it("returns demo data when demo mode is enabled and no access token exists", async () => {
    const result = await resolveDemoableData({
      accessToken: null,
      demoMode: true,
      loadLive: vi.fn(),
      loadDemo: () => ({ source: "demo" })
    });

    expect(result).toEqual({ source: "demo" });
  });

  it("falls back to demo data when demo mode is enabled and live loading fails", async () => {
    const result = await resolveDemoableData({
      accessToken: "token",
      demoMode: true,
      loadLive: async () => {
        throw new Error("network failure");
      },
      loadDemo: () => ({ source: "demo" })
    });

    expect(result).toEqual({ source: "demo" });
  });

  it("throws the live error in production mode instead of fabricating data", async () => {
    await expect(
      resolveDemoableData({
        accessToken: "token",
        demoMode: false,
        loadLive: async () => {
          throw new Error("network failure");
        },
        loadDemo: () => ({ source: "demo" })
      })
    ).rejects.toThrow("network failure");
  });

  it("throws AuthenticationRequiredError in production mode when access token is missing", async () => {
    await expect(
      resolveDemoableData({
        accessToken: null,
        demoMode: false,
        loadLive: async () => ({ source: "live" }),
        loadDemo: () => ({ source: "demo" })
      })
    ).rejects.toBeInstanceOf(AuthenticationRequiredError);
  });
});
