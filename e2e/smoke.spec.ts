import { expect, test } from "@playwright/test";

test.describe("resume without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("shows the name and work experience", async ({ page }) => {
    await page.goto("/");

    const sections = page.locator("main > div > div");
    for (const name of [/to quoc bao/i, /work experience/i]) {
      const heading = page.getByRole("heading", { name });
      await expect(heading).toBeVisible();
      await expect(sections.filter({ has: heading })).toHaveCSS("opacity", "1");
      await expect(sections.filter({ has: heading })).toHaveCSS(
        "transform",
        "none",
      );
    }
  });
});

test.describe("resume page smoke", () => {
  test("sections settle on first entry and stay in place after scrolling away", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const last = page.locator("main > div > .resume-section").last();
    await expect(last).toHaveCSS("transition-duration", "0.5s");
    await expect(last).toHaveCSS("transition-delay", "0.4s");
    await expect(last).not.toHaveCSS("transform", "none");
    await last.scrollIntoViewIfNeeded();
    await expect(last).toHaveCSS("transform", "none");
    await page.getByRole("heading", { level: 1 }).scrollIntoViewIfNeeded();
    await expect(last).not.toBeInViewport();
    await expect(last).toHaveAttribute("data-entered", "");
  });

  test("reduced motion keeps offscreen sections in place", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const last = page.locator("main > div > .resume-section").last();
    await expect(last).toHaveCSS("transition-duration", "0s");
    await expect(last).toHaveCSS("transform", "none");
  });

  test("renders with no console errors and shows all major sections", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => consoleErrors.push(err.message));

    const response = await page.goto("/");
    expect(response?.status()).toBe(200);

    await expect(page.locator("main")).toBeVisible();

    await expect(
      page.getByRole("heading", { name: /work experience/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /education/i }),
    ).toBeVisible();

    expect(consoleErrors, consoleErrors.join("\n")).toEqual([]);
  });

  test("email pill copies EMAIL env value to clipboard", async ({
    page,
    context,
  }) => {
    const expected = process.env.EMAIL;
    test.skip(!expected, "EMAIL env not set — skipping clipboard assertion");

    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");

    const copyBtn = page.getByRole("button", { name: /copy email/i });
    await copyBtn.click();

    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip).toBe(expected);
  });
});
