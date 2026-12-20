import { expect, test } from "@playwright/test";

for (const width of [320, 390, 768]) {
  test(`resume fits a ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    for (const pill of await page
      .locator(".contacts [data-variant='pill']")
      .all()) {
      const box = await pill.boundingBox();
      expect(box).not.toBeNull();
      if (!box) continue;
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      if (width < 640) await expect(pill).toHaveCSS("min-height", "44px");
    }
    await page.getByText(/^Show screenshots/).click();
    await page.getByRole("button", { name: "Project screenshot 1" }).click();
    const next = page.getByRole("button", { name: "Next image" });
    await expect(next).toBeInViewport();
    await next.click();
    await expect(page.getByText("2 / 3")).toBeVisible();
  });
}

test("theme follows the system and remembers a manual choice", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const picker = page.getByLabel("Color theme");
  const body = page.locator("body");
  const dark = await body.evaluate(
    (node) => getComputedStyle(node).backgroundColor,
  );
  await page.emulateMedia({ colorScheme: "light" });
  await expect(body).not.toHaveCSS("background-color", dark);
  await picker.selectOption("dark");
  await expect(body).toHaveCSS("background-color", dark);
  await page.emulateMedia({ colorScheme: "dark" });
  await picker.selectOption("light");
  await page.reload();
  await expect(picker).toHaveValue("light");
  await expect(body).not.toHaveCSS("background-color", dark);
  await picker.selectOption("system");
  await expect(body).toHaveCSS("background-color", dark);
});
