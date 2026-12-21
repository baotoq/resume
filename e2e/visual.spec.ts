import { expect, test } from "@playwright/test";

test.skip(
  process.platform !== "linux",
  "Baselines are rendered in the Playwright Linux image by the update-snapshots workflow",
);

for (const theme of ["Dark", "Light"]) {
  test(`resume page matches the ${theme.toLowerCase()} theme baseline`, async ({
    page,
  }) => {
    // Arrange
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.getByRole("button", { name: theme, exact: true }).click();
    await page.evaluate(async () => {
      for (const img of document.images) img.loading = "eager";
      await Promise.all(
        [...document.images].map((img) => img.decode().catch(() => {})),
      );
      await document.fonts.ready;
    });

    // Act & Assert
    await expect(page).toHaveScreenshot(`resume-${theme.toLowerCase()}.png`, {
      fullPage: true,
    });
  });
}
