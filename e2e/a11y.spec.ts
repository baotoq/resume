import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

for (const theme of ["Dark", "Light"]) {
  test(`has no detectable WCAG A/AA violations in ${theme.toLowerCase()} theme`, async ({
    page,
  }) => {
    // Arrange
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.getByRole("button", { name: theme, exact: true }).click();
    await page.getByText(/^Show screenshots/).click();

    // Act
    const results = await new AxeBuilder({ page })
      .withTags(WCAG_TAGS)
      .analyze();

    // Assert
    expect(results.violations).toEqual([]);
  });
}
