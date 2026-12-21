import { expect, test } from "@playwright/test";
import { PRINT_MODE_ATTRIBUTE } from "../src/lib/print-mode";

test.describe("print mode visual state", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ media: "screen", reducedMotion: "reduce" });
    await page.goto("/");
    await page.waitForFunction((attribute) => {
      window.dispatchEvent(new Event("beforeprint"));
      return document.documentElement.hasAttribute(attribute);
    }, PRINT_MODE_ATTRIBUTE);
  });

  test("beforeprint puts html in print mode", async ({ page }) => {
    await expect(page.locator("html")).toHaveAttribute(
      PRINT_MODE_ATTRIBUTE,
      "",
    );
  });

  test("download pill is hidden", async ({ page }) => {
    await expect(page.locator("[data-pdf-trigger]")).toBeHidden();
  });

  test("page grain pseudo-element is hidden", async ({ page }) => {
    const display = await page.evaluate(() => {
      const main = document.querySelector("main");
      if (!main) return null;
      return window.getComputedStyle(main, "::before").display;
    });
    expect(display).toBe("none");
  });

  test("pulse ring animation is suppressed under reducedMotion", async ({
    page,
  }) => {
    const animationName = await page.evaluate(() => {
      const el = document.querySelector('[class*="animatePulseRing"]');
      if (!el) return null;
      return window.getComputedStyle(el).animationName;
    });
    if (animationName !== null) {
      expect(animationName).toBe("none");
    }
  });

  test("AnimateIn wrappers are not stuck at opacity 0", async ({ page }) => {
    const wrappers = page.locator("main div").filter({
      has: page.locator("section"),
    });
    const count = await wrappers.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      await expect(wrappers.nth(i)).toHaveCSS("opacity", "1");
    }
  });
});

test("dark mode prints light with employer names and readable technology lists", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await page.getByRole("button", { name: "Dark", exact: true }).click();
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
  await expect(page.getByRole("group", { name: "Color theme" })).toBeHidden();
  const jobs = page.locator("[data-timeline-wrap] article");
  for (const job of await jobs.all()) {
    await expect(job.locator("h3")).not.toHaveText("");
    await expect(job.locator(".company-logo")).toBeHidden();
    await expect(
      job.locator("p").filter({ hasText: /^Technologies:/ }),
    ).toBeVisible();
  }
  await expect(
    page.locator("header").getByRole("link", { name: /github\.com\/baotoq/ }),
  ).toHaveAttribute("href", "https://github.com/baotoq");
  await expect(page.locator("[data-github-stats]")).toBeHidden();
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
});
