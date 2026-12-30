import { expect, test } from "@playwright/test";
import { mockMarket } from "./market-fixtures";

test("benchmark selection, chart periods and keyboard inspection work from a single snapshot", async ({ page }) => {
  const market = await mockMarket(page);
  let snapshots = 0;
  page.on("request", (request) => { if (request.url().endsWith("/api/benchmarks")) snapshots++; });
  await page.goto("/");
  const plot = page.getByRole("slider", { name: "Inspect daily close" });
  await expect(plot).toBeVisible();
  const original = Number(await plot.getAttribute("aria-valuemax"));
  const instrument = page.getByRole("button", { name: /Nasdaq/ });
  await instrument.click();
  await expect(instrument).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { name: "Nasdaq" })).toBeVisible();
  await page.getByRole("button", { name: "1W", exact: true }).click();
  expect(Number(await plot.getAttribute("aria-valuemax"))).toBeLessThan(original);
  await plot.press("Home");
  await expect(plot).toHaveAttribute("aria-valuenow", "0");
  const initialClose = await plot.getAttribute("aria-valuetext");
  await plot.press("ArrowRight");
  await expect(plot).toHaveAttribute("aria-valuenow", "1");
  expect(await plot.getAttribute("aria-valuetext")).not.toEqual(initialClose);
  expect(snapshots).toBe(1);
  expect(market.quotes).toBe(0);
  const detail = page.getByRole("link", { name: "View analysis" });
  await expect(detail).toHaveAttribute("href", "/stocks/%5EIXIC");
  await detail.click();
  await expect(page.getByRole("heading", { name: "^IXIC", exact: true })).toBeVisible();
});

test("a missing benchmark leaves the other markets usable and can be retried", async ({ page }) => {
  await mockMarket(page);
  await page.route("**/api/benchmarks", (route) => route.fulfill({
    json: { "THB=X": { stale: false, points: [{ date: "2025-12-04", close: 32.5 }, { date: "2025-12-08", close: 33 }] } }
  }), { times: 1 });
  await page.goto("/");
  await expect(page.getByText(/Some markets are unavailable/)).toBeVisible();
  await expect(page.getByRole("slider")).toHaveCount(0);
  await page.getByRole("button", { name: /USD\/THB/ }).click();
  await expect(page.getByRole("slider")).toHaveAttribute("aria-valuetext", /33\.000/);
  await expect(page.getByRole("link", { name: "View analysis" })).toHaveAttribute("href", "/stocks/THB%3DX");
  await page.getByRole("button", { name: /S&P 500/ }).click();
  await page.locator("#benchmark-chart").getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("slider")).toBeVisible();
  await expect(page.getByText(/Some markets are unavailable/)).toHaveCount(0);
});

test("a failed refresh keeps the displayed close and a retry clears its stale label", async ({ page }) => {
  await mockMarket(page);
  await page.goto("/");
  const plot = page.getByRole("slider");
  await expect(plot).toBeVisible();
  const previous = await plot.getAttribute("aria-valuetext");
  await page.route("**/api/benchmarks", (route) => route.fulfill({ status: 502, json: {} }), { times: 1 });
  const refresh = page.getByRole("button", { name: "Refresh markets" });
  await refresh.click();
  const stale = page.locator("#benchmark-chart").getByText(/Stale/);
  await expect(stale).toBeVisible();
  await expect(plot).toHaveAttribute("aria-valuetext", previous!);
  await refresh.click();
  await expect(stale).toHaveCount(0);
  await expect(plot).toBeVisible();
});

test("market movers switch category and save a symbol to the existing watchlist", async ({ page }) => {
  await mockMarket(page);
  await page.goto("/");
  const movers = page.getByRole("region", { name: "Market movers" });
  const response = page.waitForResponse("**/api/rankings/top-gainers");
  await movers.getByRole("button", { name: "Gainers" }).click();
  await response;
  await expect(movers.getByRole("link", { name: "View all" })).toHaveAttribute("href", "/rankings/top-gainers");
  await movers.getByRole("button", { name: "Add MSFT to watchlist" }).click();
  await page.goto("/watchlist");
  await expect(page.getByRole("heading", { name: "MSFT" })).toBeVisible();
  await expect(page.getByText("Microsoft Corporation")).toBeVisible();
});

test("theme survives reload and the small-screen menu dismisses with Escape and navigation", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await mockMarket(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
  const trigger = page.getByRole("button", { name: "Toggle menu" });
  const dialog = page.getByRole("dialog", { name: "Mobile menu" });
  await trigger.click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await dialog.getByRole("link", { name: "Screener" }).click();
  await expect(page).toHaveURL(/\/screener$/);
  await expect(dialog).toBeHidden();
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await expect(page.locator("html")).not.toHaveClass(/dark/);
});
