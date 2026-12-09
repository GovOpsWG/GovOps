import { expect, test } from "@playwright/test";

test("the proposed metrics link opens a preview with editable examples", async ({ page }) => {
  await page.goto("/docs/metrics/proposed_metrics");
  await page.getByRole("link", { name: "Try the metrics calculator (preview)" }).click();
  await expect(page).toHaveURL(/\/metrics\/calculator$/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  const results = page.getByRole("table");
  await expect(results).toContainText("+20 pp");
  await page.getByLabel("May Known other").fill("40");
  await expect(results.getByText("80%")).toHaveCount(0);
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(results).toContainText("+20 pp");
  await page.getByRole("button", { name: /Resolve May/ }).click();
  await expect(results).not.toContainText("+20 pp");
  await page.getByRole("link", { name: "ACD", exact: true }).click();
  await expect(results).toContainText("+€1,500");
  await page.getByRole("checkbox", { name: /equivalent work/ }).uncheck();
  await expect(page.getByText(/Comparison unavailable/)).toBeVisible();
  await expect(results).toHaveCount(0);
  await page.getByRole("link", { name: "MTUP", exact: true }).click();
  await page.getByRole("button", { name: /Confirm May/ }).click();
  await expect(results).toContainText("8 h");
  await page.reload();
  await expect(results).toContainText("66.67%");
});

test("preview is absent from the homepage navigation and sitemap", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator('a[href*="/metrics/calculator"]')).toHaveCount(0);
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("/metrics/calculator");
});
