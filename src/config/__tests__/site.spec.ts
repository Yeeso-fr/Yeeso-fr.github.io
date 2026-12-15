import { afterEach, describe, expect, it, vi } from "vitest";

// The values are read when the module loads: stub them, then import.
async function loadSite(env: Record<string, string>) {
  for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
  vi.resetModules();
  return import("@/config/site");
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("site", () => {
  it("adds the trailing slash absolute links rely on", async () => {
    const { siteUrl } = await loadSite({
      PUBLIC_SITE_URL: "https://yeeso.org",
    });
    expect(siteUrl).toBe("https://yeeso.org/");
  });

  it("stops the build on a base path that would break every asset", async () => {
    await expect(loadSite({ PAGES_BASE_PATH: "site/" })).rejects.toThrow(
      "PAGES_BASE_PATH",
    );
  });

  it("stops the build on an invalid site URL", async () => {
    await expect(loadSite({ PUBLIC_SITE_URL: "yeeso.org" })).rejects.toThrow(
      "PUBLIC_SITE_URL",
    );
  });
});
