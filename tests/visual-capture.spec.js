const path = require("path");
const { pathToFileURL } = require("url");
const { test, expect, devices } = require("@playwright/test");
const appUrl = pathToFileURL(path.resolve(__dirname, "../index.html")).href;

async function openPageByNav(page, label) {
  await page.getByRole("button", { name: label, exact: true }).click();
  await page.waitForTimeout(150);
}

test("capture representative PR screenshots", async ({ browser, page }, testInfo) => {
  await page.goto(appUrl, { waitUntil: "load" });
  await expect(page.locator("#theme-segment-header")).toBeVisible();
  await page.getByRole("button", { name: "Claro", exact: true }).first().click();
  await expect(page.locator("body")).toHaveAttribute("data-theme", "light");

  await page.screenshot({ path: testInfo.outputPath("home-light.png"), fullPage: true });

  await openPageByNav(page, "Explorar");
  await expect(page.locator("body")).toHaveAttribute("data-page", "browse");
  await page.screenshot({ path: testInfo.outputPath("browse-light.png"), fullPage: true });

  await openPageByNav(page, "Archivo");
  await expect(page.locator("body")).toHaveAttribute("data-page", "archive");
  await page.screenshot({ path: testInfo.outputPath("archive-light.png"), fullPage: true });

  await openPageByNav(page, "Azar");
  await expect(page.locator("body")).toHaveAttribute("data-page", "random");
  await page.screenshot({ path: testInfo.outputPath("random-light.png"), fullPage: true });

  await openPageByNav(page, "Ajustes");
  await expect(page.locator("#theme-segment-settings")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("settings-light.png"), fullPage: true });

  await page.getByRole("button", { name: "Oscuro", exact: true }).first().click();
  await expect(page.locator("body")).toHaveAttribute("data-theme", "dark");
  await page.screenshot({ path: testInfo.outputPath("settings-dark.png"), fullPage: true });

  await openPageByNav(page, "Explorar");
  await page.screenshot({ path: testInfo.outputPath("browse-dark.png"), fullPage: true });

  await openPageByNav(page, "Archivo");
  await page.screenshot({ path: testInfo.outputPath("archive-dark.png"), fullPage: true });

  const mobile = await browser.newContext({
    ...devices["iPhone 13"],
    colorScheme: "dark"
  });
  const mobilePage = await mobile.newPage();
  await mobilePage.goto(appUrl, { waitUntil: "load" });
  await mobilePage.getByRole("button", { name: "Ajustes", exact: true }).click();
  await expect(mobilePage.locator(".theme-switch")).toBeVisible();
  await mobilePage.screenshot({ path: testInfo.outputPath("settings-mobile-dark.png"), fullPage: true });
  await mobile.close();
});

for (const theme of ["light", "dark"]) {
  test(`capture mobile Random and Filters in ${theme}`, async ({ browser }, testInfo) => {
    const context = await browser.newContext({
      ...devices["iPhone 13"], viewport: { width: 390, height: 844 }, colorScheme: theme
    });
    try {
      const page = await context.newPage();
      await page.addInitScript((theme) => {
        localStorage.setItem("bgg-library-preferences-v4", JSON.stringify({ theme, language: "es" }));
      }, theme);
      await page.goto(`${appUrl}#/browse`, { waitUntil: "load" });
      await page.locator("#toolbar-random").click();
      await page.locator('[data-wizard-choice="6"]').click();
      await expect(page.locator("[data-wizard-next]")).toBeInViewport({ ratio: 1 });
      await page.screenshot({ path: testInfo.outputPath(`random-first-step-mobile-${theme}.png`) });

      await page.goto(`${appUrl}#/random?search=sagrada&players=6&step=4`, { waitUntil: "load" });
      const draw = page.locator("[data-wizard-draw]");
      if (await draw.isDisabled()) await page.goto(`${appUrl}#/random?step=4`, { waitUntil: "load" });
      await draw.click();
      await expect(page.locator(".random-result-card h4").first()).toBeFocused();
      await page.screenshot({ path: testInfo.outputPath(`random-result-mobile-${theme}.png`) });

      await page.goto(`${appUrl}#/browse?players=6`, { waitUntil: "load" });
      await page.locator("#open-filters").click();
      await expect(page.locator("#show-filter-results")).toBeInViewport({ ratio: 1 });
      await page.screenshot({ path: testInfo.outputPath(`browse-filters-mobile-${theme}.png`) });
    } finally {
      await context.close();
    }
  });
}
