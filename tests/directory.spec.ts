import { expect, test } from "@playwright/test";

// Keyboard behavior of the directory profile, with real key presses (a
// modal <dialog> ignores the synthetic Escape of Storybook tests).
// Requires `pnpm dev`: without the directory repository, it shows the
// sample profiles.
const baseUrl = "http://localhost:3000";

test.describe("Directory profile", () => {
  test("Escape closes the profile and gives the focus back to its card", async ({
    page,
  }) => {
    await page.goto(`${baseUrl}/annuaire/`);
    const card = page.locator(".directory-card").first();
    await card.click();
    const dialog = page.getByRole("dialog");
    await dialog.waitFor();

    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });

    await expect(card).toBeFocused();
  });

  test("keeps the focus inside the open profile", async ({ page }) => {
    await page.goto(`${baseUrl}/annuaire/`);
    await page.locator(".directory-card").first().click();
    const dialog = page.getByRole("dialog");
    await dialog.waitFor();

    for (let press = 0; press < 5; press++) await page.keyboard.press("Tab");

    expect(
      await dialog.evaluate((element) =>
        element.contains(document.activeElement),
      ),
    ).toBe(true);
  });
});
