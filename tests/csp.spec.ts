import { readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { expect, type Page, test } from "@playwright/test";

// Checks the Content-Security-Policy added by scripts/add-csp.mjs: no page
// of the export may have a resource or script blocked by it.
// Requires a production build: `pnpm build && pnpm start`.
const baseUrl = process.env.CSP_BASE_URL ?? "http://localhost:3000";

/** Every page of the export, as a URL path. */
function exportedPaths(dir = "out"): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      return entry.name === "_next" || entry.name === "storybook"
        ? []
        : exportedPaths(path);
    }
    if (entry.name !== "index.html") return [];
    const folder = relative("out", dir).split(sep).join("/");
    return [folder ? `/${folder}/` : "/"];
  });
}

/** Collects the violations the page reports, from its very first script. */
async function watchViolations(page: Page): Promise<() => Promise<string[]>> {
  await page.addInitScript(() => {
    const seen: string[] = [];
    Object.assign(window, { __cspViolations: seen });
    document.addEventListener("securitypolicyviolation", (event) => {
      seen.push(`${event.effectiveDirective} blocked ${event.blockedURI}`);
    });
  });
  return () =>
    page.evaluate(
      () =>
        (window as unknown as { __cspViolations: string[] }).__cspViolations,
    );
}

test.describe("Content-Security-Policy", () => {
  test.beforeAll(async ({ request }) => {
    const html = await (await request.get(`${baseUrl}/`)).text();
    expect(
      html,
      `${baseUrl} serves no CSP: it must be the built site (pnpm build, then serve out), not pnpm dev`,
    ).toContain('http-equiv="Content-Security-Policy"');
  });

  for (const path of exportedPaths()) {
    test(`blocks nothing the site needs on ${path}`, async ({ page }) => {
      const violations = await watchViolations(page);
      await page.goto(baseUrl + path, { waitUntil: "networkidle" });
      expect(await violations()).toEqual([]);
    });
  }

  test("allows the YouTube replay player", async ({ page }) => {
    const violations = await watchViolations(page);
    await page.goto(`${baseUrl}/evenements/`, { waitUntil: "networkidle" });
    const play = page.getByRole("button", { name: /lancer la vidéo/i }).first();
    test.skip((await play.count()) === 0, "no replay on this build");
    await play.click();
    await expect(page.locator("iframe[src*='youtube-nocookie']")).toHaveCount(
      1,
    );
    expect(await violations()).toEqual([]);
  });

  test("lets the router navigate without reloading the page", async ({
    page,
  }) => {
    const violations = await watchViolations(page);
    await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
    await page.evaluate(() => Object.assign(window, { __sameDocument: true }));
    await page
      .getByRole("navigation", { name: "Navigation principale" })
      .getByRole("link", { name: "Contact" })
      .click();
    await page.waitForURL(/\/contact\/?$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => "__sameDocument" in window)).toBe(true);
    expect(await violations()).toEqual([]);
  });

  test("blocks a script injected into the page", async ({ page }) => {
    const violations = await watchViolations(page);
    await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
    await page.evaluate(() => {
      const script = document.createElement("script");
      script.textContent = "window.__injected = true";
      document.body.append(script);
    });
    expect(await page.evaluate(() => "__injected" in window)).toBe(false);
    expect(await violations()).toContainEqual(
      expect.stringContaining("script-src"),
    );
  });
});
