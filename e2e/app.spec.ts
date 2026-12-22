import { expect, test, type Page } from "@playwright/test";

async function hydrate(page: Page) {
  await page.waitForFunction(() => {
    const candidates = [
      document.body,
      document.querySelector('[role="tab"]'),
      document.querySelector("button"),
    ].filter((element): element is Element => element !== null);
    return candidates.some((element) =>
      Object.keys(element).some(
        (key) =>
          key.startsWith("__reactProps") ||
          key.startsWith("__reactFiber") ||
          key.startsWith("__reactContainer"),
      ),
    );
  });
}

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return errors;
}

test("rotates the CSP nonce and applies it to every script", async ({ request }) => {
  const nonces: string[] = [];
  for (let index = 0; index < 2; index += 1) {
    const response = await request.get("/");
    expect(response.status()).toBe(200);
    const policy = response.headers()["content-security-policy"] ?? "";
    const nonce = policy.match(/script-src 'self' 'nonce-([^']+)'/)?.[1];
    expect(nonce).toBeTruthy();
    nonces.push(nonce!);

    const html = await response.text();
    const scripts = [...html.matchAll(/<script\b([^>]*)>/g)].map((match) => match[1]);
    expect(scripts.length).toBeGreaterThan(0);
    for (const attributes of scripts) expect(attributes).toContain(`nonce="${nonce}"`);
    expect(html).toContain(`<meta property="csp-nonce" content="${nonce}"/>`);
  }
  expect(nonces[0]).not.toBe(nonces[1]);
});

test("keeps KPI filters, scenario honesty, and timeline controls working under CSP", async ({
  page,
}) => {
  const errors = watchErrors(page);
  await page.goto("/#overview");
  await hydrate(page);

  await page.getByRole("button", { name: /Quota Compliance Risk.*Trigger:.*Show signals/ }).click();
  await expect(page.getByText("15 signals shown", { exact: true })).toBeVisible();
  await page.reload();
  await hydrate(page);
  await expect(page.getByText("15 signals shown", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Clear filters", exact: true }).click();
  await expect(page.getByText("92 signals shown", { exact: true })).toBeVisible();

  await page.getByRole("tab", { name: "Scenario Tree", exact: true }).click();
  await expect(page.getByText(/Illustrative example — Within expected base/)).toBeVisible();
  await expect(page.getByText(/analyst review required/)).toBeVisible();

  await page.getByRole("tab", { name: "Timeline (retrospective)", exact: true }).click();
  await expect(page.getByText(/Display cap 20: 72 signals and 0 breaking points/)).toBeVisible();
  const firstEvent = page.getByRole("button", { name: /^Show 1\. / });
  await firstEvent.click();
  await expect(firstEvent).toHaveAttribute("aria-pressed", "true");
  const invalidRows = await page
    .locator("tbody tr")
    .evaluateAll(
      (rows) =>
        rows.filter((row) => row.hasAttribute("tabindex") || row.hasAttribute("aria-selected"))
          .length,
    );
  expect(invalidRows).toBe(0);
  expect(errors).toEqual([]);
});

test("keeps mobile breaking-point controls separate and scrollable", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/#backtest");
  await hydrate(page);

  const buttons = page.locator('button[aria-label^="Breaking point"]:visible');
  await expect(buttons).toHaveCount(6);
  const overlaps = await buttons.evaluateAll((elements) => {
    const rectangles = elements.map((element) => {
      const rect = element.getBoundingClientRect();
      return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
    });
    const collisions: number[][] = [];
    for (let left = 0; left < rectangles.length; left += 1) {
      for (let right = left + 1; right < rectangles.length; right += 1) {
        const a = rectangles[left]!;
        const b = rectangles[right]!;
        if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) {
          collisions.push([left, right]);
        }
      }
    }
    return collisions;
  });
  expect(overlaps).toEqual([]);
  await expect(page.getByText(/Display cap 20: 72 signals/)).toBeVisible();
  expect(errors).toEqual([]);
});

test("keeps scripted playback local until the native dashboard finale", async ({ page }) => {
  const errors = watchErrors(page);
  const externalDuringPlayback: string[] = [];
  const externalAfterPlayback: string[] = [];
  let playing = false;
  page.on("request", (request) => {
    const url = request.url();
    if (
      url.startsWith("http://127.0.0.1:4173") ||
      url.startsWith("data:") ||
      url.startsWith("blob:")
    ) {
      return;
    }
    (playing ? externalDuringPlayback : externalAfterPlayback).push(url);
  });

  await page.goto("/");
  await hydrate(page);
  playing = true;
  await page.locator("#analyst-window").waitFor();
  await page.getByRole("button", { name: "Run analysis", exact: true }).click();
  await page.locator("#analyst-window").click({ position: { x: 8, y: 8 } });
  await page.locator(".finale-canvas .leaflet-container").waitFor();
  await expect(page.locator(".finale-offline-note")).toHaveText(
    "Offline vector sketch · indicative positions · no tile service",
  );
  expect(externalDuringPlayback).toEqual([]);

  playing = false;
  const skip = page.locator(".finale-skip");
  if (await skip.count()) await skip.click();
  await expect(page).toHaveURL(/#overview$/);
  await expect(page.getByText("Cobalt supply chain under DRC quota regime")).toBeVisible();
  await page.locator(".leaflet-geo-land-pane path").first().waitFor();
  const landPolygons = await page.locator(".leaflet-geo-land-pane path").count();
  expect(landPolygons).toBeGreaterThan(150);
  expect(externalAfterPlayback).toEqual([]);
  expect(errors).toEqual([]);
});

test("guides the operator end-to-end through all 7 interactive pipeline missions", async ({
  page,
}) => {
  const errors = watchErrors(page);
  const externalRequests: string[] = [];
  page.on("request", (request) => {
    const url = request.url();
    if (
      url.startsWith("http://127.0.0.1:4173") ||
      url.startsWith("data:") ||
      url.startsWith("blob:")
    ) {
      return;
    }
    externalRequests.push(url);
  });

  await page.goto("/#overview");
  await hydrate(page);

  await page.getByRole("button", { name: "Walkthrough", exact: true }).click();
  const tour = page.locator('[data-walkthrough-ui="true"]');
  await expect(tour).toBeVisible();
  await expect(tour).toContainText("01/07");

  // Step 1 -> Step 2
  await tour.getByRole("button", { name: /Start chain audit/ }).click();
  await expect(tour).toContainText("02/07");
  const nextButton = tour.getByRole("button", { name: /Next step/ });
  await expect(nextButton).toBeDisabled();

  // Step 2: switch supply pool to Indonesia
  await page.getByRole("button", { name: "Indonesia", exact: true }).click();
  await expect(tour).toContainText("Mission complete");
  await expect(nextButton).toBeEnabled();
  await nextButton.click();

  // Step 3: drill into Quota Compliance Risk KPI (auto-advances to Step 4 on #signals)
  await expect(tour).toContainText("03/07");
  await page.getByRole("button", { name: /Quota Compliance Risk.*Trigger:.*Show signals/ }).click();
  await expect(page).toHaveURL(/#signals$/);
  await expect(tour).toContainText("04/07");

  // Step 4: inspect a signal drawer
  await page.locator('button[aria-label^="Inspect signal:"]').first().click();
  await expect(tour).toContainText("Mission complete");
  await expect(page.getByRole("heading", { name: "Frozen classification fields" })).toBeVisible();
  await tour.getByRole("button", { name: /Next step/ }).click();

  // Step 5: Scenario Tree -> toggle Show logic
  await expect(page).toHaveURL(/#scenarios$/);
  await expect(tour).toContainText("05/07");
  await page.getByRole("button", { name: "Show logic", exact: true }).click();
  await expect(tour).toContainText("Mission complete");
  await tour.getByRole("button", { name: /Next step/ }).click();

  // Step 6: Backtest Timeline -> select Breaking point 2
  await expect(page).toHaveURL(/#backtest$/);
  await expect(tour).toContainText("06/07");
  await page.locator('button[aria-label^="Breaking point 2:"]:visible').first().click();
  await expect(tour).toContainText("Mission complete");
  await tour.getByRole("button", { name: /Next step/ }).click();

  // Step 7: open Ontology & Method dossier
  await expect(tour).toContainText("07/07");
  await page.locator('header [data-tour="methodology-trigger"]').click();
  await expect(tour).toContainText("Walkthrough complete");
  await tour.getByRole("button", { name: "Finish tour", exact: true }).click();

  await expect(tour).toBeHidden();
  expect(externalRequests).toEqual([]);
  expect(errors).toEqual([]);
});
