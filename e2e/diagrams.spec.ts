import { expect, test } from "@playwright/test";

const PIXEL = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

test("shows the diagrams only after the correct password", async ({ page }) => {
  const serviceMap = Promise.withResolvers<void>();
  await page.route(/\/api\/diagrams/, async (route) => {
    const request = route.request();
    if (request.method() === "GET") {
      if (request.url().endsWith("service-map")) await serviceMap.promise;
      return route.fulfill({ contentType: "image/png", body: PIXEL });
    }
    const correct = request.postDataJSON().password === "open sesame";
    return route.fulfill({ status: correct ? 204 : 401 });
  });
  await page.goto("/");
  await page
    .getByRole("button", { name: "View architecture diagrams" })
    .click();
  const dialog = page.getByRole("dialog");

  await dialog.getByLabel("Password").fill("wrong");
  await dialog.getByRole("button", { name: "Show diagrams" }).click();
  await expect(dialog.getByRole("alert")).toHaveText(/Wrong password/);
  await expect(dialog.getByRole("img")).toHaveCount(0);

  await dialog.getByLabel("Password").fill("open sesame");
  await dialog.getByRole("button", { name: "Show diagrams" }).click();
  const flow = dialog.getByRole("img", {
    name: "Upmesh comments-to-carts flow",
  });
  await expect(flow).toBeVisible();

  await dialog.getByRole("button", { name: "Next image" }).click();
  await expect(flow).toBeHidden();
  serviceMap.resolve();
  await expect(
    dialog.getByRole("img", { name: "Upmesh service map" }),
  ).toBeVisible();
});
