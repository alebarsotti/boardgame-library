const fs = require("node:fs");
const path = require("path");
const { pathToFileURL } = require("url");
const { test, expect, devices } = require("@playwright/test");
const { games: catalog } = require("../data/games.json");
const mobileDevice = { ...devices["iPhone 13"] };
const appUrl = process.env.BOARDGAME_LIBRARY_TEST_URL || pathToFileURL(path.resolve(__dirname, "../index.html")).href;
const apexChartsResource = "https://cdn.jsdelivr.net/npm/apexcharts@*/dist/apexcharts.min.js";
const localApexCharts = require.resolve("apexcharts/dist/apexcharts.min.js");
const historyGames = [
  { id: 1, name: "Collection December", own: true, acquisitionDate: "2020-12-12" },
  { id: 2, name: "Collection June", own: true, acquisitionDate: "2021-06-10" },
  { id: 3, name: "Collection Undated", own: true },
  { id: 4, name: "Archive December", prevOwned: true, acquisitionDate: "2020-12-25" },
  { id: 5, name: "Archive January", prevOwned: true, acquisitionDate: "2020-01-11" },
  { id: 6, name: "Archive June", prevOwned: true, acquisitionDate: "2021-06-18" },
  { id: 7, name: "Archive Undated", prevOwned: true }
];

delete mobileDevice.defaultBrowserType;

async function useSearchFixture(page, preferences) {
  const games = [
    { id: 1, name: "7 Wonders Duel", own: true, maxPlayers: 2, searchText: "7 wonders duel" },
    { id: 2, name: "Cartógrafos", originalName: "Cartographers", own: true,
      maxPlayers: 1, searchText: "cartógrafos cartographers" },
    { id: 3, name: "Caza Bombas", originalName: "Bomb Busters", nameOverrides: { es: "Cazabombas" },
      own: true, maxPlayers: 2, searchText: "caza bombas bomb busters" },
    { id: 4, name: "Dados de viaje", originalName: "Travel Dice", prevOwned: true, maxPlayers: 2,
      categories: ["Adventure"], mechanics: ["Dice Rolling"], searchText: "dados de viaje travel dice adventure dice rolling nota de café" },
    { id: 5, name: "Otro juego", originalName: "Another Game", prevOwned: true, maxPlayers: 2,
      searchText: "otro juego another game" }
  ].map((game) => ({ minPlayers: 1, ...game }));
  await page.addInitScript(({ games, preferences }) => {
    Object.defineProperty(window, "__BGG_LIBRARY_DATA__", {
      value: {
        summary: { ownCount: 3, prevOwnedCount: 2, recommendations: { quick: 0 } },
        games,
        tagTranslations: { Adventure: "Aventura", "Dice Rolling": "Tirada de dados" }
      }
    });
    localStorage.setItem("bgg-library-preferences-v4", JSON.stringify(preferences));
    localStorage.setItem("bgg-library-name-overrides-v1", JSON.stringify({ 5: { en: "Saved Title", es: "Nombre guardado" } }));
  }, { games, preferences });
}

async function usePlayerCountFixture(page, { withSagradaExpansion = true, language = "es", theme = "light" } = {}) {
  const games = [
    { id: 246784, name: "Cryptid", own: true, minPlayers: 3, maxPlayers: 5 },
    { id: 199561, name: "Sagrada", own: true, minPlayers: 1, maxPlayers: 4, bestPlayers: [4], expansionIds: [244262] },
    { id: 244262, name: "Sagrada: 5-6 Player Expansion", nameOverrides: { es: "Sagrada: Expansión para 5-6 Jugadores" },
      own: true, minPlayers: 5, maxPlayers: 6,
      dependencyType: "expansion", requiresGameId: 199561, requiresGameName: "Sagrada" },
    { id: 325414, name: "Large Table", own: true, minPlayers: 6, maxPlayers: 12 },
    { id: 822, name: "Carcassonne", own: true, minPlayers: 2, maxPlayers: 4 },
    { id: 400738, name: "Carcassonne: The Wonders of Humanity", own: true, minPlayers: 2, maxPlayers: 5,
      dependencyType: "expansion", requiresGameName: "Carcassonne" },
    { id: 428459, name: "Carcassonne: The Wonders of Humanity Set II", own: true, minPlayers: 2, maxPlayers: 4,
      bggItemType: "boardgameexpansion", requiresGameName: "Carcassonne" },
    { id: 7, name: "Archived Party Game", prevOwned: true, minPlayers: 6, maxPlayers: 15 }
  ].filter((game) => withSagradaExpansion || game.id !== 244262);
  await page.addInitScript(({ games, language, theme }) => {
    const summary = {
      ownCount: games.filter((game) => game.own).length,
      prevOwnedCount: games.filter((game) => game.prevOwned).length,
      recommendations: { quick: 0 }
    };
    Object.defineProperty(window, "__BGG_LIBRARY_DATA__", { value: { games, summary } });
    localStorage.setItem("bgg-library-preferences-v4", JSON.stringify({ language, theme }));
  }, { games, language, theme });
}

async function useMobileDrawFixture(page, language, theme) {
  const games = Array.from({ length: 6 }, (_, index) => ({
    id: index + 1, name: `Table game ${index + 1}`, own: true, minPlayers: 1, maxPlayers: 8,
    timeBand: "standard", weightBand: "light"
  }));
  await useCatalogFixture(page, games, { language, theme });
}

async function useCatalogFixture(page, games, { language = "es", theme = "light" } = {}) {
  await page.addInitScript(({ games, language, theme }) => {
    const summary = {
      ownCount: games.filter((game) => game.own).length,
      prevOwnedCount: games.filter((game) => game.prevOwned).length,
      recommendations: { quick: 0 }
    };
    Object.defineProperty(window, "__BGG_LIBRARY_DATA__", { value: { games, summary } });
    localStorage.setItem("bgg-library-preferences-v4", JSON.stringify({ language, theme }));
  }, { games, language, theme });
}

function randomCandidateCount(page) {
  return page.locator("#random-page-summary .random-summary__metric").filter({
    hasText: /Opciones posibles|Eligible candidates/
  }).locator("strong");
}

async function getSearchResultIds(page) {
  return page.evaluate(() => state.filteredGames.map((game) => game.id).sort((a, b) => a - b));
}

async function openPageByNav(page, label) {
  await page.getByRole("button", { name: label, exact: true }).click();
}

function useLocalHistoryCharts(page) {
  return page.route(apexChartsResource, (route) => route.fulfill({ path: localApexCharts }));
}

async function expectVisibleFocus(control) {
  await expect(control).toBeFocused();
  await expect(control).toBeInViewport({ ratio: 1 });
  await expect(control).toHaveCSS("outline-style", "solid");
  await expect(control).toHaveCSS("outline-width", "2px");
  expect(await control.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return element.contains(document.elementFromPoint(x + width / 2, y + height / 2));
  })).toBe(true);
}

async function openFirstDetail(page) {
  await page.locator(".game-card__button").first().click();
  await expect(page.locator("#details-dialog")).toBeVisible();
  await expect(page.locator("#detail-hero")).toBeVisible();
  await expect(page.locator("#detail-summary-row")).toBeVisible();
}

async function getBaseGameWithExpansionFixture(page) {
  return page.evaluate(() => {
    const games = window.__BGG_LIBRARY_DATA__?.games || [];
    const findGameById = (id) => games.find((game) => game.id === id);
    const baseGame = games.find((game) =>
      game.own &&
      Array.isArray(game.expansionIds) &&
      game.expansionIds.some((expansionId) => {
        const expansion = findGameById(expansionId);
        return expansion?.requiresGameId === game.id;
      })
    );

    if (!baseGame) return null;

    const expansionId = baseGame.expansionIds.find((candidateId) => {
      const expansion = findGameById(candidateId);
      return expansion?.requiresGameId === baseGame.id;
    });
    const expansion = findGameById(expansionId);
    if (!expansion) return null;

    return {
      baseId: baseGame.id,
      baseName: baseGame.name,
      expansionId: expansion.id,
      expansionName: expansion.name
    };
  });
}

test("desktop smoke covers theme, nav, browse, random, and footer", async ({ page }) => {
  await useLocalHistoryCharts(page);
  await page.goto(appUrl, { waitUntil: "load" });

  await expect(page.locator("#theme-segment-header")).toBeVisible();
  await expect(page.locator("body")).toHaveAttribute("data-page", "home");
  await expect(page.locator("body")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator(".site-footer__brand img")).toBeVisible();
  await expect(page.locator(".site-footer__brand")).toHaveAttribute("href", "https://boardgamegeek.com/");
  await expect(page.locator(".page-nav .segment-button svg")).toHaveCount(6);
  await expect(page.locator("#home-browse-action svg")).toBeVisible();
  await expect(page.locator("#home-random-action svg")).toBeVisible();

  await openPageByNav(page, "Explorar");
  await expect(page.locator("body")).toHaveAttribute("data-page", "browse");
  await expect(page.locator("#workspace-panel")).toBeVisible();
  await expect(page.locator("[data-i18n='searchLabel'] svg")).toBeVisible();
  await expect(page.locator("#recommendation-chips .chip svg").first()).toBeVisible();
  await page.getByRole("button", { name: "Rápidos", exact: true }).click();
  await expect(page.locator(".active-filters__list .chip svg").first()).toBeVisible();
  await openFirstDetail(page);
  await expect(page.locator("#detail-title")).toBeVisible();
  await expect(page.locator("#detail-cover")).toBeVisible();
  await expect(page.locator("#detail-quick-facts")).toBeVisible();
  await expect(page.locator("#details-dialog")).toHaveJSProperty("open", true);
  await page.locator("#details-close").click();
  await expect(page.locator("#details-dialog")).not.toBeVisible();

  await openPageByNav(page, "Archivo");
  await expect(page.locator("body")).toHaveAttribute("data-page", "archive");
  await expect(page.locator("#workspace-panel")).toBeVisible();

  await openPageByNav(page, "Azar");
  await expect(page.locator("body")).toHaveAttribute("data-page", "random");
  await expect(page.locator("#random-panel")).toBeVisible();
  await expect(page.locator("#random-browse-action svg")).toBeVisible();
  await expect(page.locator("#random-menu-toggle")).toBeHidden();
  await expect(page.locator(".random-page-layout")).toHaveCSS("grid-template-areas", '"sidebar stage"');

  await openPageByNav(page, "Historial");
  await expect(page.locator("body")).toHaveAttribute("data-page", "history");
  await expect(page.locator("#history-panel")).toBeVisible();
  await expect(page.locator(".history-chart")).toBeVisible();
  await expect(page.locator(".history-month-chart")).toBeVisible();
  await expect(page.locator("#history-year-chart .apexcharts-canvas")).toBeVisible();
  await expect(page.locator("#history-month-chart .apexcharts-canvas")).toBeVisible();
  await page.locator("[data-history-chart-mode='line']").click();
  await expect(page.locator(".history-chart")).toHaveAttribute("data-chart-mode", "line");
  await expect(page.locator(".history-month-chart")).toHaveAttribute("data-chart-mode", "line");

  await openPageByNav(page, "Ajustes");
  await expect(page.locator("body")).toHaveAttribute("data-page", "settings");
  await expect(page.locator("#theme-segment-settings")).toBeVisible();

  await page.getByRole("button", { name: "Oscuro", exact: true }).first().click();
  await expect(page.locator("body")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("button", { name: "Oscuro", exact: true }).first()).toHaveClass(/is-active/);

  await page.reload({ waitUntil: "networkidle" });
  await openPageByNav(page, "Ajustes");
  await expect(page.locator("body")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("button", { name: "Oscuro", exact: true }).first()).toHaveClass(/is-active/);
  await expect(page.locator("#theme-segment-settings").getByRole("button", { name: "Oscuro", exact: true })).toHaveClass(/is-active/);
});

test("Home shortcuts match Browse and link to a clean, shareable collection route", async ({ page }) => {
  await useCatalogFixture(page, [
    { id: 1, name: "Duel", own: true, bestPlayers: [2], timeBand: "quick" },
    { id: 2, name: "Easy", own: true, bestPlayers: [4], tags: ["teaching-friendly"] },
    { id: 3, name: "Grouped expansion", own: true, bestPlayers: [2], timeBand: "quick",
      dependencyType: "expansion", requiresGameId: 1, tags: ["teaching-friendly"] },
    { id: 4, name: "Unresolved expansion", own: true, timeBand: "quick", bggItemType: "boardgameexpansion" },
    { id: 5, name: "Archived", prevOwned: true, bestPlayers: [2], timeBand: "quick", tags: ["teaching-friendly"] }
  ]);
  await page.goto(`${appUrl}#/archive?search=archived&players=6&duration=standard&rec=heavy`);
  const previousRoute = page.url();
  const previousFilters = await page.evaluate(() => state.filters);
  await openPageByNav(page, "Inicio");
  await expect(page.locator("#home-stats li")).toHaveText([
    "4Cajas en estantería", "2Juegos base", "2Expansiones", "3Resultados en Explorar"
  ]);
  expect(await page.evaluate(() => state.filters)).toEqual(previousFilters);

  for (const { label, filter, value, ids } of [
    { label: "Para dos", filter: "Ideal para 2", value: "duo", ids: [1] },
    { label: "Rápidos", filter: "Rápidos", value: "quick", ids: [1, 4] },
    { label: "Fáciles de enseñar", filter: "Fáciles de enseñar", value: "teach", ids: [2] }
  ]) {
    const count = `${ids.length} ${ids.length === 1 ? "resultado" : "resultados"}`;
    const link = page.getByRole("link", { name: `${label}, ${count}`, exact: true });
    const href = await link.getAttribute("href");
    const routeParams = new URLSearchParams(href.split("?")[1]);
    expect(Object.fromEntries(routeParams)).toEqual({ sort: "name", dir: "asc", view: "grid", rec: value });
    await link.press("Enter");
    await expect(page).toHaveURL(`${appUrl}${href}`);
    const resultsCount = page.locator("#results-count");
    await expect(resultsCount).toHaveText(count);
    await expect(resultsCount).toBeFocused();
    await expect(page.locator("#active-filters [data-remove-filter]")).toHaveText([`Recomendaciones: ${filter}`]);
    expect(await getSearchResultIds(page)).toEqual(ids);

    await page.reload();
    await expect(page.locator("#results-count")).toHaveText(count);
    expect(await getSearchResultIds(page)).toEqual(ids);
    await page.goBack();
    await expect(page).toHaveURL(`${appUrl}#/home`);
    await expect(link).toBeVisible();
  }

  await page.goBack();
  await expect(page).toHaveURL(previousRoute);
  expect(await page.evaluate(() => state.filters)).toEqual(previousFilters);
});

test("Home Quick games agrees with the current catalog", async ({ page }) => {
  const catalogIds = new Set(catalog.map((game) => game.id));
  const expected = catalog.filter((game) =>
    game.own && game.timeBand === "quick" &&
    !((game.dependencyType === "expansion" || game.bggItemType === "boardgameexpansion") && catalogIds.has(game.requiresGameId))
  );

  await page.goto(`${appUrl}#/home`);
  const count = `${expected.length} resultados`;
  await page.getByRole("link", { name: `Rápidos, ${count}`, exact: true }).click();
  await expect(page.locator("#results-count")).toHaveText(count);
});

test("Home shows six dated collection additions and opens History in collection scope", async ({ page }) => {
  const games = Array.from({ length: 7 }, (_, index) => ({
    id: index + 1, name: `Owned ${index + 1}`, own: true, acquisitionDate: `2020-01-0${index + 1}`
  }));
  await useCatalogFixture(page, [
    ...games,
    { id: 8, name: "Archived", prevOwned: true, acquisitionDate: "2021-01-01" },
    { id: 9, name: "Undated", own: true }
  ], { language: "en" });
  await page.goto(`${appUrl}#/history?scope=archive`);
  await openPageByNav(page, "Home");
  await expect(page.locator(".home-recent-item__title")).toHaveText([
    "Owned 7", "Owned 6", "Owned 5", "Owned 4", "Owned 3", "Owned 2"
  ]);
  await page.locator(".home-recent-item").first().click();
  await expect(page.locator("#detail-title")).toHaveText("Owned 7");
  await page.goBack();
  await expect(page.locator("#details-dialog")).toBeHidden();

  await page.getByRole("link", { name: "View collection history" }).click();
  await expect(page).toHaveURL(/#\/history\?scope=owned$/);
  await expect(page.locator("#history-title")).toBeFocused();
  await expect(page.getByRole("button", { name: "Collection", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".history-list-card h3")).toContainText("2020");
});

test("Home explains when acquisitions lack dates and omits an empty rules index", async ({ page }) => {
  await useCatalogFixture(page, [
    { id: 1, name: "Undated", own: true },
    { id: 2, name: "Archived", prevOwned: true, acquisitionDate: "2021-01-01" }
  ]);
  await page.addInitScript(() => {
    Object.defineProperty(window, "BOARDGAME_RULES", { value: {} });
  });
  await page.goto(`${appUrl}#/home`);
  await expect(page.locator("#home-rules")).toBeHidden();
  await expect(page.locator("#home-recent-list")).toBeHidden();
  await expect(page.getByText("Todavía no hay incorporaciones con fecha registrada.")).toBeVisible();
  await page.getByRole("link", { name: "Ver historial de la colección" }).click();
  await expect(page.getByRole("button", { name: "Colección", exact: true })).toHaveAttribute("aria-pressed", "true");
});

test("Home rules follow the index and list base games once with localized titles and guide languages", async ({ page }) => {
  await useCatalogFixture(page, [
    { id: 1, name: "Nuevo juego", originalName: "New game", own: true },
    { id: 2, name: "Expansion", own: true, dependencyType: "expansion", requiresGameId: 1 },
    { id: 3, name: "Juego anterior", originalName: "Older game", prevOwned: true }
  ], { language: "en" });
  await page.addInitScript(() => {
    Object.defineProperty(window, "BOARDGAME_RULES", { value: {
      1: { gameId: 1, language: "es", url: "./rules/new/index.html" },
      2: { gameId: 2, language: "es", url: "./rules/expansion/index.html" },
      3: { gameId: 3, language: "en", url: "./rules/older/index.html" }
    } });
  });
  await page.goto(`${appUrl}#/home`);
  const rules = page.getByRole("region", { name: "Rules at hand" });
  await expect(rules.getByRole("link")).toHaveCount(2);
  await expect(rules.getByRole("link", { name: "New game Spanish" })).toHaveAttribute("href", "./rules/new/index.html");
  await expect(rules.getByRole("link", { name: "Older game English" })).toHaveAttribute("href", "./rules/older/index.html");
});

for (const { language, theme, mobile } of [
  { language: "es", theme: "light", mobile: false },
  { language: "en", theme: "dark", mobile: false },
  { language: "es", theme: "dark", mobile: true },
  { language: "en", theme: "light", mobile: true }
]) {
  test.describe(`Home in ${language}/${theme} on ${mobile ? "mobile" : "desktop"}`, () => {
    if (mobile) test.use(mobileDevice);

    test("keeps shortcuts above statistics and opens local guides with a way back", async ({ page }) => {
      await page.addInitScript((preferences) => {
        localStorage.setItem("bgg-library-preferences-v4", JSON.stringify(preferences));
      }, { language, theme });
      await page.goto(`${appUrl}#/home`);
      await expect(page.locator("body")).toHaveAttribute("data-theme", theme);
      await expect(page.locator("#page-nav button")).toHaveCount(6);
      const shortcuts = page.locator("#home-shortcuts-list");
      await expect(shortcuts.getByRole("link")).toHaveCount(3);
      if (mobile) {
        const shortcutsBox = await shortcuts.boundingBox();
        const rulesBox = await page.locator("#home-rules").boundingBox();
        const statsBox = await page.locator("#home-stats").boundingBox();
        expect(shortcutsBox.y + shortcutsBox.height).toBeLessThan(rulesBox.y);
        expect(rulesBox.y + rulesBox.height).toBeLessThan(statsBox.y);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(mobileDevice.viewport.width);
      }

      const guideLinks = page.getByRole("region", { name: language === "es" ? "Reglas a mano" : "Rules at hand" })
        .getByRole("link");
      await expect(guideLinks.first()).toBeVisible();
      const guideHrefs = await guideLinks.evaluateAll((links) => links.map((link) => link.getAttribute("href")));
      for (const href of guideHrefs) {
        const link = guideLinks.and(page.locator(`[href="${href}"]`));
        const guideLanguage = await link.getAttribute("hreflang");
        const languageLabel = new Intl.DisplayNames([language], { type: "language" }).of(guideLanguage);
        await expect(link).toContainText(languageLabel);
        if (mobile) await link.tap();
        else await link.click();
        await expect(page).toHaveURL(new URL(href, appUrl).href);
        await expect(page.locator(".rules-game-summary h1")).toBeVisible();
        await expect(page.locator("body")).toHaveAttribute("data-theme", theme);
        await page.goBack();
        await expect(link).toBeVisible();
      }

      await guideLinks.first().click();
      await page.getByRole("link", { name: "Volver a la Ludoteca de Ale" }).click();
      await expect(page).toHaveURL(`${appUrl}#/home`);
      await expect(guideLinks.first()).toBeVisible();

      const quick = shortcuts.getByRole("link", { name: language === "es" ? /^Rápidos,/ : /^Quick games,/ });
      if (mobile) await quick.tap();
      else await quick.press("Enter");
      await expect(page.locator("#results-count")).toBeFocused();
      await expect(page.locator("[data-remove-filter='recommendation']")).toBeInViewport({ ratio: 1 });
    });
  });
}

test("Ideal para 2 only includes games whose best player count is 2", async ({ page }) => {
  await page.goto(`${appUrl}#/browse?search=dnup&rec=duo`, { waitUntil: "load" });

  await expect(page.locator("[data-filter-key='recommendation'][data-filter-value='duo']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#games-grid .game-card")).toHaveCount(0);
  await expect(page.locator("#empty-state")).toBeVisible();
});

test("active filter chips remove individual values and update the route", async ({ page }) => {
  await page.goto(`${appUrl}#/browse?duration=quick%2Cstandard&weight=light%2Cheavy`, { waitUntil: "load" });

  await expect(page.locator("[data-remove-filter='duration']")).toHaveCount(2);
  await expect(page.locator("[data-remove-filter='weight']")).toHaveCount(2);
  await page.locator("[data-remove-filter='duration'][data-remove-filter-value='quick']").click();

  await expect(page.locator("[data-remove-filter='duration'][data-remove-filter-value='quick']")).toHaveCount(0);
  await expect(page.locator("[data-remove-filter='duration'][data-remove-filter-value='standard']")).toBeVisible();
  await expect(page).toHaveURL(/#\/browse\?duration=standard&weight=light%2Cheavy&sort=name&dir=asc&view=grid$/);
});

test("search preserves spaces and caret while typing and survives a shared route", async ({ page }) => {
  await useSearchFixture(page, { language: "es", theme: "light" });
  await page.goto(`${appUrl}#/browse?players=2`);
  const search = page.getByRole("searchbox", { name: "Buscar" });
  const title = "7 Wonders Duel";
  const cardTitle = page.locator("#games-grid .game-card__title");
  await expect(page.locator("body")).toHaveAttribute("data-theme", "light");

  await search.pressSequentially(title);
  await expect(search).toHaveValue(title);
  await expect(cardTitle).toHaveText([title]);
  expect(await getSearchResultIds(page)).toEqual([1]);

  await search.fill("7 Wnders Duel");
  await search.evaluate((input) => input.setSelectionRange(3, 3));
  await search.pressSequentially("o");
  await expect(search).toHaveValue(title);
  await expect(search).toBeFocused();
  expect(await search.evaluate((input) => input.selectionStart)).toBe(4);

  await search.fill("  7  WONDERS\u00a0Duel ");
  await expect(search).toHaveValue("  7  WONDERS\u00a0Duel ");
  expect(await getSearchResultIds(page)).toEqual([1]);
  await search.fill(title);
  await expect(page).toHaveURL(/search=7\+wonders\+duel&players=2/);
  await page.reload();
  await expect(search).toHaveValue("7 wonders duel");
  await expect(cardTitle).toHaveText([title]);
  expect(await getSearchResultIds(page)).toEqual([1]);

  await openPageByNav(page, "Azar");
  await expect(page).toHaveURL(/#\/random\?search=7\+wonders\+duel&players=2$/);
  expect(await getSearchResultIds(page)).toEqual([1]);
  await page.goBack();
  await expect(search).toBeVisible();
  await expect(search).toHaveValue("7 wonders duel");

  await search.fill(" ");
  await expect(page.locator("[data-remove-filter='search']")).toHaveCount(0);
  await search.fill("");
  await expect(page.locator("[data-filter-key='players'][data-filter-value='2']")).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/#\/browse\?players=2&/);
  expect(await getSearchResultIds(page)).toEqual([1, 3]);
});

test("bilingual search matches accents and curated titles", async ({ page }) => {
  await useSearchFixture(page, { language: "es" });
  await page.goto(`${appUrl}#/browse`);
  const search = page.getByRole("searchbox", { name: "Buscar" });
  for (const query of ["cartografos", "cartógrafos", "Carto\u0301grafos", "Cartographers"]) {
    await search.fill(query);
    expect(await getSearchResultIds(page), query).toEqual([2]);
  }
  await search.fill("Cazabombas");
  expect(await getSearchResultIds(page)).toEqual([3]);
  await expect(page.locator("#games-grid .game-card__title")).toHaveText(["Cazabombas"]);
});

test("every displayed catalog title is searchable by ID in both languages and sections", async ({ page }) => {
  await page.goto(`${appUrl}#/browse`);
  for (const language of ["es", "en"]) {
    await page.locator("#page-nav [data-page='settings']").click();
    await page.locator(`[data-language='${language}']`).click();
    for (const section of ["browse", "archive"]) {
      await page.locator(`#page-nav [data-page='${section}']`).click();
      await expect(page.locator("#games-grid .game-card").first()).toBeVisible();
      const misses = await page.evaluate(() => {
        const titles = [...document.querySelectorAll("#games-grid .game-card__title")];
        const games = state.filteredGames;
        const previousSearch = state.filters.search;
        try {
          return games.flatMap((game, index) => {
            const title = titles[index].textContent;
            state.filters.search = title;
            return getFilteredGames().some(({ id }) => id === game.id) ? [] : [{ id: game.id, title }];
          });
        } finally {
          state.filters.search = previousSearch;
        }
      });
      expect(misses, `${language} ${section}`).toEqual([]);
    }
  }
});

test.describe("mobile smoke", () => {
  test.use({
    ...mobileDevice,
    viewport: { width: 390, height: 844 },
    colorScheme: "dark"
  });

  for (const { language, theme, count } of [
    { language: "es", theme: "light", count: 1 },
    { language: "en", theme: "dark", count: 5 }
  ]) {
    test(`mobile ${language}/${theme} wizard prioritizes the question and the first of ${count} results`, async ({ page }) => {
      await useMobileDrawFixture(page, language, theme);
      await page.goto(`${appUrl}#/browse`);
      await page.locator("#toolbar-random").click();
      const heading = page.locator("#random-page-content h3");
      const next = page.locator("[data-wizard-next]");
      const option = (value) => page.locator(`[data-wizard-choice="${value}"]`);
      const menu = page.locator("#random-menu-toggle");
      await expect(heading).toHaveText(language === "es" ? "¿Cuántas personas juegan?" : "How many people are playing?");
      await expect(heading).toBeFocused();
      await expect(menu).toHaveAttribute("aria-expanded", "false");
      await expect(page.locator("#page-nav")).toBeHidden();
      await menu.press("Enter");
      await expect(page.locator("#page-nav")).toBeVisible();
      await menu.press("Escape");
      await expect(menu).toBeFocused();
      await expect(page.locator("#page-nav")).toBeHidden();
      await expect(page.locator("#random-history-card")).toBeHidden();
      await page.evaluate(() => document.fonts.ready.then(() => {}));
      expect(await page.evaluate(() => ({ width: innerWidth, height: innerHeight, scroll: scrollY })))
        .toEqual({ width: 390, height: 844, scroll: 0 });
      for (const element of await page.locator("#random-page-content h3, [data-wizard-choice], #random-page-content summary, [data-wizard-next]").all()) {
        await expect(element).toBeInViewport({ ratio: 1 });
      }

      await option("6").press("Space");
      await expect(option("6")).toBeFocused();
      await expect(option("6")).toHaveAttribute("aria-pressed", "true");
      await expect(option("6").locator("svg")).toBeVisible();
      await expect(option("5").locator("svg")).toBeHidden();
      const contrast = await option("6").evaluate((button) => {
        const luminance = (color) => {
          const channels = color.match(/[\d.]+/g).slice(0, 3).map((channel) => {
            const value = Number(channel) / 255;
            return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
          });
          return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
        };
        const { color, backgroundColor } = getComputedStyle(button);
        const values = [luminance(color), luminance(backgroundColor)].sort((a, b) => b - a);
        return (values[0] + .05) / (values[1] + .05);
      });
      expect(contrast).toBeGreaterThanOrEqual(4.5);
      await next.press("Enter");
      await expect(heading).toBeFocused();
      await expect(heading).toHaveText(language === "es" ? "¿Cuánto tiempo tienen?" : "How much time do you have?");
      await option("quick,standard").press("Space");
      await expect(option("quick,standard")).toBeFocused();
      await next.press("Enter");
      await expect(heading).toBeFocused();
      await option("light").press("Space");
      await expect(option("light")).toBeFocused();
      await next.press("Enter");
      await option(String(count)).press("Space");
      await expect(option(String(count))).toBeFocused();
      await next.press("Enter");
      await expect(heading).toBeFocused();
      await expect(page.locator('[data-wizard-edit="3"] strong')).toHaveText(
        language === "es" ? "1 opción" : "5 options"
      );
      const draw = page.getByRole("button", { name: language === "es" ? "Sortear ahora" : "Draw now", exact: true });
      await expect(draw).toHaveCount(1);
      await draw.press("Enter");
      const cards = page.locator(".random-result-card");
      await expect(cards).toHaveCount(count);
      const firstTitle = cards.first().locator("h4");
      await expect(firstTitle).toBeFocused();
      await expect(firstTitle).toBeInViewport({ ratio: 1 });
      await expect(page.locator("#random-edit-filters")).toBeInViewport();
      const history = page.locator("#random-history-card");
      await expect(history).toBeVisible();
      await expect(history).toHaveJSProperty("open", false);
      expect((await history.boundingBox()).y).toBeGreaterThan((await cards.last().boundingBox()).y);
      await history.locator("summary").press("Enter");
      await expect(history.locator(".random-history-entry")).toHaveCount(count);
      await expect(history.locator(".random-history-entry").first()).toBeVisible();

      const slot = count - 1;
      const previous = await cards.locator("h4").allTextContents();
      await cards.nth(slot).locator("[data-random-result-veto]").press("Enter");
      await expect(cards.nth(slot).locator("h4")).toBeFocused();
      const updated = await cards.locator("h4").allTextContents();
      expect(updated.slice(0, slot)).toEqual(previous.slice(0, slot));
      expect(updated[slot]).not.toBe(previous[slot]);
      const undo = page.locator("[data-random-undo-veto]");
      await expect(undo).toContainText(previous[slot]);
      await undo.press("Enter");
      await expect(undo).toHaveCount(0);
      await page.locator("#random-edit-filters").click();
      await expect(heading).toBeFocused();
      await expect(option("6")).toHaveAttribute("aria-pressed", "true");
    });
  }

  test("the enlarged wizard text and custom player count remain reachable", async ({ page }) => {
    await useMobileDrawFixture(page, "es", "dark");
    await page.goto(`${appUrl}#/random`);
    await page.addStyleTag({ content: "html { font-size: 200%; }" });
    const custom = page.locator("#random-page-content summary");
    await custom.click();
    await page.locator("#wizard-player-count").fill("12");
    await page.locator("#wizard-player-count").press("Enter");
    await expect(custom).toBeFocused();
    await expect(custom).toContainText("12");
    await expect(custom.locator("svg")).toBeVisible();
    await expect(page.locator('[data-wizard-choice=""]').first()).toHaveAttribute("aria-pressed", "false");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    await page.locator("[data-wizard-next]").click();
    await expect(page.locator("#random-page-content h3")).toBeFocused();
  });

  for (const { language, theme, section, label } of [
    { language: "es", theme: "light", section: "browse", label: ["Ver 3 juegos", "Ver 1 juego", "Ver 0 juegos"] },
    { language: "en", theme: "dark", section: "archive", label: ["See 2 games", "See 1 game", "See 0 games"] }
  ]) {
    test(`mobile ${section} filters keep focus inside and update their fixed results action`, async ({ page }) => {
      await useSearchFixture(page, { language, theme });
      await page.goto(`${appUrl}#/${section}`);
      const trigger = page.locator("#open-filters");
      const dialog = page.getByRole("dialog");
      const close = dialog.locator("#close-filters");
      const search = dialog.getByRole("searchbox");
      const results = dialog.locator("#show-filter-results");
      await trigger.press("Enter");
      await expect(dialog).toBeVisible();
      await expect(close).toBeFocused();
      await expect(trigger).toHaveAttribute("aria-expanded", "true");
      await expect(page.locator("body")).toHaveCSS("position", "fixed");
      await expect(results).toHaveText(label[0]);
      await close.press("Shift+Tab");
      await expect(results).toBeFocused();
      await results.press("Tab");
      await expect(close).toBeFocused();
      await close.press("Tab");
      await expect(search).toBeFocused();
      await page.locator("#page-nav button").first().evaluate((button) => button.focus());
      await expect(search).toBeFocused();
      await search.fill(section === "browse" ? "Cartógrafos" : "Travel Dice");
      await expect(results).toHaveText(label[1]);
      await expect(search).toBeFocused();
      const duration = dialog.locator('[data-filter-key="duration"][data-filter-value="epic"]');
      await duration.press("Space");
      await expect(duration).toBeFocused();
      await expect(results).toHaveText(label[2]);
      const options = dialog.locator(".filters__options");
      const before = await results.boundingBox();
      const scroll = await options.evaluate((node) => {
        node.scrollTop = node.scrollHeight;
        return node.scrollTop;
      });
      expect(scroll).toBeGreaterThan(0);
      expect(await results.boundingBox()).toEqual(before);
      await expect(close).toBeInViewport({ ratio: 1 });
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
      await expect(page.locator("body")).not.toHaveCSS("position", "fixed");
      await trigger.press("Enter");
      await search.press("Escape");
      await expect(trigger).toBeFocused();
      await trigger.press("Enter");
      await expect(search).toHaveValue(section === "browse" ? "Cartógrafos" : "Travel Dice");
      await close.press("Enter");
      await expect(trigger).toBeFocused();
      await trigger.press("Enter");
      await results.press("Enter");
      await expect(trigger).toBeFocused();
      await expect(page.locator(".game-card")).toHaveCount(0);
    });
  }

  test("exact and custom player counts survive history and preserve the archive draw source", async ({ page }) => {
    await usePlayerCountFixture(page, { language: "en", theme: "dark" });
    await page.goto(`${appUrl}#/browse`);
    await expect(page.locator("body")).toHaveAttribute("data-theme", "dark");
    await page.locator("#open-filters").click();
    const preset = (count) => page.locator(`[data-filter-key="players"][data-filter-value="${count}"]`);
    for (const count of [5, 6, 7, 8]) {
      await preset(count).click();
      await expect(preset(count)).toHaveAttribute("aria-pressed", "true");
      await expect(page).toHaveURL(new RegExp(`players=${count}&`));
      const results = await getSearchResultIds(page);
      expect(results.includes(246784)).toBe(count === 5);
      expect(results.includes(325414)).toBe(count >= 6);
    }

    const otherCount = page.locator("#players-filter summary");
    await otherCount.click();
    const countInput = page.getByRole("textbox", { name: "Number of players" });
    for (const invalidValue of ["-1", "0", "9.5", "8"]) {
      await countInput.fill(invalidValue);
      await countInput.press("Enter");
      await expect(countInput).toHaveAttribute("aria-invalid", "true");
      await expect(countInput).toBeFocused();
      await expect(page.getByText("Enter a whole number greater than 8.")).toBeVisible();
      await expect(page).toHaveURL(/players=8&/);
    }
    await countInput.fill("12");
    await countInput.press("Enter");
    await expect(otherCount).toBeFocused();
    await expect(otherCount).toHaveText("Other player count · 12");
    await expect(preset("")).toHaveAttribute("aria-pressed", "false");
    await page.locator("#close-filters").click();
    await expect(page.locator('#active-filters [data-remove-filter="players"]')).toHaveText("Players: 12");
    await expect(page.locator(".game-card__title")).toHaveText(["Large Table"]);

    await page.goBack();
    await expect(page).toHaveURL(/players=8&/);
    await page.goForward();
    await page.reload();
    await expect(page).toHaveURL(/players=12&/);
    await expect(page.locator(".game-card__title")).toHaveText(["Large Table"]);

    await openPageByNav(page, "Archive");
    await expect(page.locator(".game-card__title")).toHaveText(["Archived Party Game"]);
    await page.locator("#toolbar-random").click();
    await expect(page).toHaveURL(/#\/random\?scope=archive&players=12$/);
    await expect(page.locator("#random-page-summary")).toContainText("This draw uses previously owned games.");
    await expect(randomCandidateCount(page)).toHaveText("1");
    const wizardOtherCount = page.locator("#random-page-content summary");
    await expect(wizardOtherCount).toHaveText("Other player count · 12");
    await wizardOtherCount.click();
    await countInput.fill("8.0");
    await page.getByRole("button", { name: "Apply", exact: true }).click();
    await expect(countInput).toHaveAttribute("aria-invalid", "true");
    await countInput.fill("13");
    await countInput.press("Enter");
    for (let step = 0; step < 4; step += 1) await page.locator("[data-wizard-next]").click();
    await expect(page).toHaveURL(/#\/random\?scope=archive&players=13&step=4$/);
    await page.reload();
    await expect(page.locator('[data-wizard-edit="0"] strong')).toHaveText("13");
    await expect(page.locator('[data-wizard-edit="3"] strong')).toHaveText(/^1 options?$/);
    await page.locator("[data-wizard-draw]").click();
    await expect(page.locator(".random-result-card h4")).toHaveText(["Archived Party Game"]);
    await expect(page.locator(".random-history-entry__scope")).toHaveText("Archive");
    await page.locator("#random-browse-action").click();
    await expect(page).toHaveURL(/#\/archive\?players=13&/);
  });

  test("archive search matches both labels and notes and keeps BGG tag links", async ({ page }) => {
    await useSearchFixture(page, { language: "en", theme: "dark" });
    await page.goto(`${appUrl}#/archive`);
    await expect(page.locator("body")).toHaveAttribute("data-theme", "dark");
    await page.locator("#open-filters").click();
    const search = page.getByRole("searchbox", { name: "Search" });
    for (const query of ["Dice Rolling", "Tirada de dados", "Adventure", "Aventura", "nota de cafe"]) {
      await search.fill(query);
      expect(await getSearchResultIds(page), query).toEqual([4]);
    }
    await search.fill("Saved Title");
    expect(await getSearchResultIds(page)).toEqual([5]);
    await search.fill("Nombre guardado");
    await expect(page.locator("#games-grid .game-card__title")).toHaveText(["Saved Title"]);
    await search.fill("Travel Dice");
    await page.locator("#close-filters").click();
    await openFirstDetail(page);
    await page.locator("[data-detail-filter-key='category'][data-detail-filter-value='Adventure']").click();
    await expect(page).toHaveURL(/category=Adventure/);
    await openFirstDetail(page);
    await page.locator("[data-detail-filter-key='mechanic'][data-detail-filter-value='Dice Rolling']").click();
    await expect(page).toHaveURL(/mechanic=Dice\+Rolling/);
    await page.locator("#open-filters").click();
    await search.fill("Travel Dice");
    await search.fill("");
    await expect(page).toHaveURL(/#\/archive\?sort=name&dir=asc&view=grid&mechanic=Dice\+Rolling$/);
    expect(await getSearchResultIds(page)).toEqual([4]);
  });

  test("mobile smoke covers footer, filters shortcut, and settings", async ({ page }) => {
    await useLocalHistoryCharts(page);
    await page.goto(appUrl, { waitUntil: "load" });
    await expect(page.locator(".site-footer__brand img")).toBeVisible();
    await expect(page.locator(".site-footer__brand")).toHaveAttribute("href", "https://boardgamegeek.com/");
    await openPageByNav(page, "Explorar");
    await expect(page.locator("#open-filters svg")).toBeVisible();
    await openFirstDetail(page);
    await expect(page.locator("#detail-summary-row")).toBeVisible();
    const dialogBox = await page.locator("#details-dialog").boundingBox();
    expect(dialogBox?.width || 0).toBeGreaterThan(360);
    const mobileColumns = await page.locator(".detail-layout").evaluate((node) =>
      window.getComputedStyle(node).gridTemplateColumns.split(" ").filter(Boolean).length
    );
    expect(mobileColumns).toBe(1);
    const closeBox = await page.locator("#details-close").boundingBox();
    expect((closeBox?.x || 0) + (closeBox?.width || 0)).toBeGreaterThan((dialogBox?.width || 0) - 24);
    await page.locator("#details-content").evaluate((node) => {
      node.scrollTop = node.scrollHeight;
    });
    const scrollState = await page.locator("#details-content").evaluate((node) => ({
      scrollTop: node.scrollTop,
      clientHeight: node.clientHeight,
      scrollHeight: node.scrollHeight
    }));
    expect(scrollState.scrollTop + scrollState.clientHeight).toBeGreaterThanOrEqual(scrollState.scrollHeight - 4);
    await page.locator("#details-close").click();
    await expect(page.locator("#details-dialog")).not.toBeVisible();
    await openPageByNav(page, "Historial");
    await expect(page.locator("#history-panel")).toBeVisible();
    await expect(page.locator(".history-chart")).toBeVisible();
    await expect(page.locator(".history-month-chart")).toBeVisible();
    await expect(page.locator("#history-year-chart .apexcharts-canvas")).toBeVisible();
    await page.locator("[data-history-chart-mode='line']").click();
    await expect(page.locator(".history-chart")).toHaveAttribute("data-chart-mode", "line");
    await openPageByNav(page, "Ajustes");
    await expect(page.locator(".theme-switch")).toBeVisible();
    await expect(page.locator("#theme-segment-settings")).toBeVisible();
  });
});

for (const { language, theme, mobile, charts } of [
  { language: "es", theme: "light", mobile: false, charts: true },
  { language: "en", theme: "dark", mobile: true, charts: false }
]) {
  test(`History supports visible keyboard navigation with charts ${charts ? "available" : "blocked"}`, async ({ browser }) => {
    const context = await browser.newContext(mobile ? mobileDevice : { viewport: { width: 1440, height: 1000 } });
    try {
      const page = await context.newPage();
      await useCatalogFixture(page, historyGames, { language, theme });
      if (charts) await useLocalHistoryCharts(page);
      else await page.route(apexChartsResource, (route) => route.abort());
      const es = language === "es";
      await page.goto(`${appUrl}#/browse`);
      await expect(page.locator("body")).toHaveAttribute("data-theme", theme);
      await page.getByRole("button", { name: es ? "Historial" : "History", exact: true }).press("Enter");
      await expect(page.locator("#history-title")).toBeFocused();
      const stats = page.getByRole("region", { name: es ? "Estadísticas globales" : "Global statistics" });
      await expect(stats.locator(".history-kpis strong").first()).toHaveText("5/7");
      const globalStats = await stats.textContent();
      if (charts) {
        await expect(page.locator("#history-year-chart .apexcharts-canvas")).toBeVisible();
        await expect(page.locator("#history-month-chart .apexcharts-canvas")).toBeVisible();
      } else {
        await expect(page.getByRole("status").filter({ hasText: "Charts are unavailable." })).toBeVisible();
        await expect(page.locator(".history-chart")).toBeHidden();
        await expect(page.locator(".history-month-chart")).toBeHidden();
        await expect(page.locator(".history-layout")).toHaveCSS("grid-template-areas", "none");
      }

      const scope = page.getByRole("group", { name: es ? "Alcance" : "Scope", exact: true });
      const collection = scope.getByRole("button", { name: es ? "Colección" : "Collection", exact: true });
      const archive = scope.getByRole("button", { name: es ? "Archivo" : "Archive", exact: true });
      const all = scope.getByRole("button", { name: es ? "Total" : "All", exact: true });
      const scoped = page.locator(".history-period");
      const year = page.getByRole("combobox", { name: es ? "Año" : "Year", exact: true });
      const month = page.getByRole("combobox", { name: es ? "Mes" : "Month", exact: true });
      const titles = page.locator(".history-detail-item");

      await page.keyboard.press("Tab");
      await expectVisibleFocus(collection);
      await page.keyboard.press("Enter");
      await expectVisibleFocus(collection);
      await expect(collection).toHaveAttribute("aria-pressed", "true");
      await expect(scoped).toContainText(es ? "2 de 3" : "2 of 3");
      await expect(titles).toHaveText([/Collection June/]);
      await expect(stats).toHaveText(globalStats);

      await page.keyboard.press("Tab");
      await expectVisibleFocus(archive);
      await page.keyboard.press("Space");
      await expectVisibleFocus(archive);
      await expect(archive).toHaveAttribute("aria-pressed", "true");
      await expect(scoped).toContainText(es ? "3 de 4" : "3 of 4");
      await expect(titles).toHaveText([/Archive June/]);
      await expect(stats).toHaveText(globalStats);

      await page.keyboard.press("Tab");
      await expectVisibleFocus(all);
      await page.keyboard.press("Tab");
      await expectVisibleFocus(year);
      await page.keyboard.press("2");
      await expectVisibleFocus(year);
      await expect(year).toHaveValue("2020");
      await expect(titles).toHaveText([/Archive December/, /Archive January/]);

      await page.keyboard.press("Tab");
      await expectVisibleFocus(month);
      await page.keyboard.press("d");
      await expectVisibleFocus(month);
      await expect(month).toHaveValue("12");
      await expect(page).toHaveURL(`${appUrl}#/history?scope=archive&year=2020&month=12`);
      await expect(page.locator("#history-list-title")).toHaveText(es ? "2020 · diciembre" : "2020 · December");
      await expect(titles).toHaveText([/Archive December/]);

      await page.keyboard.press("Tab");
      await expectVisibleFocus(titles);
      await page.keyboard.press("Enter");
      await expect(page.locator("#details-dialog")).toBeVisible();
      await expectVisibleFocus(page.locator("#details-close"));
      await expect(page.locator("#detail-title")).toHaveText("Archive December");
      const detailUrl = `${appUrl}#/history?scope=archive&year=2020&month=12&game=4`;
      await expect(page).toHaveURL(detailUrl);
      await page.goBack();
      await expect(page.locator("#details-dialog")).toBeHidden();
      await expectVisibleFocus(titles);
      await page.goForward();
      await expect(page).toHaveURL(detailUrl);
      await expect(page.locator("#details-dialog")).toBeVisible();
      await page.reload();
      await expect(page).toHaveURL(detailUrl);
      await expect(archive).toHaveAttribute("aria-pressed", "true");
      await expect(year).toHaveValue("2020");
      await expect(month).toHaveValue("12");
      await expect(page.locator("#detail-title")).toHaveText("Archive December");
      await page.keyboard.press("Escape");
      await expect(page.locator("#details-dialog")).toBeHidden();
      await expect(titles).toBeFocused();
      await all.click();
      await expect(all).toHaveAttribute("aria-pressed", "true");
      await expect(scoped).toContainText(es ? "5 de 7" : "5 of 7");
      await expect(stats).toHaveText(globalStats);
    } finally {
      await context.close();
    }
  });
}

test("History loads charts on entry and leaves its list alone while searching Browse", async ({ page }) => {
  await useCatalogFixture(page, historyGames);
  let chartRequests = 0;
  let releaseCharts;
  const delayedCharts = new Promise((resolve) => { releaseCharts = resolve; });
  await page.route(apexChartsResource, async (route) => {
    chartRequests += 1;
    await delayedCharts;
    await route.fulfill({ path: localApexCharts });
  });
  try {
    await page.goto(`${appUrl}#/browse`, { waitUntil: "load" });
    await expect(page.locator("#games-grid .game-card__title")).toHaveCount(3);
    expect(chartRequests).toBe(0);
    await expect(page.locator("#history-page-content")).toBeEmpty();

    await openPageByNav(page, "Historial");
    await expect.poll(() => chartRequests).toBe(1);
    await expect(page.locator("#history-year-selector")).toBeVisible();
    await expect(page.locator(".history-detail-item")).toHaveCount(2);
    await expect(page.locator(".history-chart")).toBeHidden();
    await page.locator("[data-history-scope='owned']").click();
    const historyList = await page.locator(".history-detail-list").elementHandle();
    await openPageByNav(page, "Explorar");
    await page.getByRole("searchbox", { name: "Buscar" }).pressSequentially("june");
    await expect(page.locator("#games-grid .game-card__title")).toHaveText(["Collection June"]);
    expect(await historyList.evaluate((list) => list === document.querySelector(".history-detail-list"))).toBe(true);

    releaseCharts();
    await expect.poll(() => page.evaluate(() => typeof window.ApexCharts)).toBe("function");
    await expect(page.locator("#history-panel .apexcharts-canvas")).toHaveCount(0);
    for (let visit = 0; visit < 3; visit += 1) {
      await openPageByNav(page, "Historial");
      await expect(page.locator("#history-year-chart .apexcharts-canvas")).toHaveCount(1);
      await expect(page.locator("#history-month-chart .apexcharts-canvas")).toHaveCount(1);
      await openPageByNav(page, "Explorar");
      await expect(page.locator("#history-panel .apexcharts-canvas")).toHaveCount(0);
    }
    expect(chartRequests).toBe(1);
  } finally {
    releaseCharts();
  }
});

test("History keeps its list usable when the chart library fails to render", async ({ page }) => {
  await useCatalogFixture(page, historyGames);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route(apexChartsResource, (route) => route.fulfill({
    contentType: "text/javascript",
    body: `${fs.readFileSync(localApexCharts, "utf8")}\n;ApexCharts.prototype.render = () => Promise.reject(new Error("Render failed"));`
  }));
  await page.goto(`${appUrl}#/history`);
  await expect(page.locator("#history-charts-unavailable")).toHaveText("Los gráficos no están disponibles.");
  await expect(page.locator(".history-chart")).toBeHidden();
  await page.getByRole("combobox", { name: "Año", exact: true }).selectOption("2020");
  await expect(page.locator(".history-detail-item")).toHaveText([/Archive December/, /Collection December/, /Archive January/]);
  await expect(page.locator("#history-charts-unavailable")).toHaveText("Los gráficos no están disponibles.");
  await expect(page).toHaveURL(`${appUrl}#/history?year=2020`);
  expect(errors).toEqual([]);
});

test("a failed cover preserves the artwork space on Home, Browse and details", async ({ page }) => {
  const brokenCover = "https://covers.example.test/unavailable.png";
  const customCover = "assets/covers/sagrada-front.webp";
  await useCatalogFixture(page, [
    { id: 1, name: "Missing Artwork", own: true, acquisitionDate: "2021-07-10", imageUrl: brokenCover },
    { id: 2, name: "Custom Artwork", own: true, acquisitionDate: "2021-06-10", imageUrl: customCover }
  ], { language: "en", theme: "dark" });
  let releaseCover;
  const delayedCover = new Promise((resolve) => { releaseCover = resolve; });
  await page.route(brokenCover, async (route) => {
    await delayedCover;
    await route.abort();
  });
  const homeCover = (name) => page.locator(".home-recent-item").filter({ hasText: name }).locator(".game-card__art");
  const browseCover = (name) => page.locator(".game-card").filter({ hasText: name }).locator(".game-card__art");
  try {
    await page.goto(`${appUrl}#/home`, { waitUntil: "domcontentloaded" });
    const missing = homeCover("Missing Artwork");
    await expect(missing).toBeVisible();
    await expect(missing.locator("img")).toHaveCount(1);
    const reserved = await missing.boundingBox();
    releaseCover();
    await expect(missing.locator("img")).toHaveCount(0);
    await expect(missing).toHaveAttribute("data-initials", "MA");
    await expect(missing).not.toHaveClass(/has-image/);
    expect(await missing.boundingBox()).toMatchObject({ width: reserved.width, height: reserved.height });

    await expect(homeCover("Custom Artwork")).toHaveClass(/has-image/);
    await openPageByNav(page, "Browse");
    await expect(browseCover("Missing Artwork")).toHaveAttribute("data-initials", "MA");
    await expect(browseCover("Missing Artwork").locator("img")).toHaveCount(0);
    await expect(browseCover("Missing Artwork")).not.toHaveClass(/has-image/);
    await expect(browseCover("Custom Artwork")).toHaveClass(/has-image/);
    const gridCover = await browseCover("Missing Artwork").boundingBox();
    expect(gridCover.height).toBeCloseTo(gridCover.width, 0);

    await page.getByRole("button", { name: /Missing Artwork/ }).click();
    const detailCover = page.locator("#detail-cover");
    await expect(detailCover).toHaveAttribute("data-initials", "MA");
    await expect(detailCover.locator("img")).toHaveCount(0);
    await expect(detailCover).not.toHaveClass(/has-image/);
    expect((await detailCover.boundingBox()).height).toBeGreaterThan(200);
    await page.locator("#details-close").click();
    await page.getByRole("button", { name: /Custom Artwork/ }).click();
    await expect(detailCover).toHaveClass(/has-image/);
    await expect(detailCover.locator("img")).toHaveAttribute("src", customCover);
    expect(await detailCover.locator("img").evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
  } finally {
    releaseCover();
  }
});

test("hash route hydrates archive filters with a canonical URL", async ({ page }) => {
  await page.goto(
    `${appUrl}#/archive?search=munchkin&players=2&duration=standard,quick&weight=heavy,light&lang=english&best=2&age=adult&sort=rating&dir=desc&view=list&rec=duo`,
    { waitUntil: "load" }
  );

  await expect(page.locator("body")).toHaveAttribute("data-page", "archive");
  await expect(page.locator("#workspace-panel")).toBeVisible();
  await expect(page.locator("#search-input")).toHaveValue("munchkin");
  await expect(page.locator("#games-grid")).toHaveClass(/list-view/);
  await expect(page.locator("#sort-filter select")).toHaveValue("rating");
  await expect(page.locator("[data-filter-key='sortDirection'][data-filter-value='desc']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-filter-key='players'][data-filter-value='2']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-filter-key='bestPlayers'][data-filter-value='2']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-filter-key='age'][data-filter-value='adult']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-filter-key='physicalLanguage'][data-filter-value='english']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-filter-key='recommendation'][data-filter-value='duo']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-filter-key='duration'][data-filter-value='quick']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-filter-key='duration'][data-filter-value='standard']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-filter-key='weight'][data-filter-value='light']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-filter-key='weight'][data-filter-value='heavy']")).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/#\/archive\?search=munchkin&players=2&duration=quick%2Cstandard&weight=light%2Cheavy&lang=english&best=2&age=adult&sort=rating&dir=desc&view=list&rec=duo$/);
});

test("hash route supports browser back and forward across sections", async ({ page }) => {
  await page.goto(appUrl, { waitUntil: "load" });

  await openPageByNav(page, "Explorar");
  await expect(page.locator("body")).toHaveAttribute("data-page", "browse");
  await expect(page).toHaveURL(/#\/browse\?/);

  await page.getByRole("button", { name: "Rápidos", exact: true }).click();
  await expect(page).toHaveURL(/#\/browse\?.*rec=quick/);

  await openPageByNav(page, "Historial");
  await expect(page.locator("body")).toHaveAttribute("data-page", "history");
  await expect(page).toHaveURL(/#\/history(?:\?year=\d+)?$/);

  await page.goBack();
  await expect(page.locator("body")).toHaveAttribute("data-page", "browse");
  await expect(page.locator("[data-filter-key='recommendation'][data-filter-value='quick']")).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/#\/browse\?.*rec=quick/);

  await page.goBack();
  await expect(page.locator("body")).toHaveAttribute("data-page", "browse");
  await expect(page.locator("[data-filter-key='recommendation'][data-filter-value='quick']")).toHaveAttribute("aria-pressed", "false");
  await expect(page).toHaveURL(/#\/browse\?sort=name&dir=asc&view=grid$/);

  await page.goBack();
  await expect(page.locator("body")).toHaveAttribute("data-page", "home");
  await expect(page).toHaveURL(/#\/home$/);

  await page.goForward();
  await expect(page.locator("body")).toHaveAttribute("data-page", "browse");
  await expect(page.locator("[data-filter-key='recommendation'][data-filter-value='quick']")).toHaveAttribute("aria-pressed", "false");

  await page.goForward();
  await expect(page.locator("body")).toHaveAttribute("data-page", "browse");
  await expect(page.locator("[data-filter-key='recommendation'][data-filter-value='quick']")).toHaveAttribute("aria-pressed", "true");
});

test("detail modal syncs with hash routing and survives reload", async ({ page }) => {
  await page.goto(`${appUrl}#/browse?search=munchkin&sort=name&dir=asc&view=grid`, { waitUntil: "load" });

  const baseCard = page.locator(".game-card").filter({ has: page.getByText("Munchkin", { exact: true }) });
  await baseCard.locator(".game-card__button").click();
  await expect(page.locator("#details-dialog")).toBeVisible();
  await expect(page.locator("#detail-title")).toContainText("Munchkin");
  await expect(page).toHaveURL(/#\/browse\?.*game=\d+/);

  const detailUrl = page.url();
  await page.reload({ waitUntil: "load" });
  await expect(page.locator("#details-dialog")).not.toBeFocused();
  await expect(page.locator("#details-close")).not.toBeFocused();

  await page.goBack();
  await expect(page.locator("#details-dialog")).not.toBeVisible();
  await expect(page).not.toHaveURL(/game=\d+/);

  await page.goto(detailUrl, { waitUntil: "load" });
  await expect(page).toHaveURL(/game=\d+/);
  await expect(page.locator("#details-content")).toContainText("Munchkin");
});

test("detail modal exposes a share action with the routed URL", async ({ page }) => {
  await page.addInitScript(() => {
    window.__copiedShareUrl = null;
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value) => {
          window.__copiedShareUrl = value;
        }
      }
    });
  });

  await page.goto(`${appUrl}#/browse?search=munchkin&sort=name&dir=asc&view=grid`, { waitUntil: "load" });
  const baseCard = page.locator(".game-card").filter({ has: page.getByText("Munchkin", { exact: true }) });
  await baseCard.locator(".game-card__button").click();
  await expect(page.locator("[data-detail-share]")).toBeVisible();

  await page.locator("[data-detail-share]").click();

  const copiedShareUrl = await page.evaluate(() => window.__copiedShareUrl);
  expect(copiedShareUrl).toMatch(/#\/browse\?.*game=\d+/);
  await expect(page.locator("[data-detail-share]")).toHaveAttribute("aria-label", /Link copiado|Link copied/);
});

test("detail tags open exact category, mechanic, and recommendation filters", async ({ page }) => {
  await page.goto(`${appUrl}#/browse`, { waitUntil: "load" });
  const fixture = await page.evaluate(() => {
    const games = window.__BGG_LIBRARY_DATA__?.games || [];
    const game = games.find((candidate) =>
      candidate.own &&
      candidate.categories?.length &&
      candidate.mechanics?.length &&
      candidate.tags?.includes("teaching-friendly")
    );
    return game
      ? {
        name: game.name,
        category: game.categories[0],
        mechanic: game.mechanics[0],
        categoryLabel: window.__BGG_LIBRARY_DATA__?.tagTranslations?.[game.categories[0]] || game.categories[0],
        mechanicLabel: window.__BGG_LIBRARY_DATA__?.tagTranslations?.[game.mechanics[0]] || game.mechanics[0]
      }
      : null;
  });
  expect(fixture).not.toBeNull();

  const card = page.locator(".game-card").filter({ has: page.getByText(fixture.name, { exact: true }) }).first();
  await card.locator(".game-card__button").click();
  await page.locator("[data-detail-filter-key='category']").filter({ hasText: fixture.categoryLabel }).first().click();

  await expect(page.locator("#details-dialog")).not.toBeVisible();
  await expect(page.locator("body")).toHaveAttribute("data-page", "browse");
  await expect(page).toHaveURL(/category=/);
  await expect(page.locator(".active-filters")).toContainText(`Categoría: ${fixture.categoryLabel}`);
  await expect(page.locator("#games-grid .game-card")).not.toHaveCount(0);

  await page.goto(`${appUrl}#/browse?mechanic=${encodeURIComponent(fixture.mechanic)}`, { waitUntil: "load" });
  await expect(page.locator(".active-filters")).toContainText(`Mecánica: ${fixture.mechanicLabel}`);
  await expect(page.locator("#games-grid .game-card")).not.toHaveCount(0);

  await page.goto(`${appUrl}#/browse`, { waitUntil: "load" });
  await page.locator(".game-card").filter({ has: page.getByText(fixture.name, { exact: true }) }).first().locator(".game-card__button").click();
  await page.locator("[data-detail-filter-key='recommendation'][data-detail-filter-value='teach']").click();
  await expect(page).toHaveURL(/rec=teach/);
  await expect(page.locator(".active-filters")).toContainText("Recomendaciones: Fáciles de enseñar");
});

test("Spanish detail tags are localized while their filter routes keep BGG values", async ({ page }) => {
  await page.goto(`${appUrl}#/browse?search=the%20mind`, { waitUntil: "load" });
  const card = page.locator(".game-card").filter({ has: page.getByText("The Mind", { exact: true }) });
  await card.locator(".game-card__button").click();

  await expect(page.locator("#details-dialog")).toContainText("Juego de cartas");
  await expect(page.locator("#details-dialog")).toContainText("Comunicación limitada");
  await page.locator("[data-detail-filter-key='mechanic'][data-detail-filter-value='Communication Limits']").click();
  await expect.poll(() => page.evaluate(() => {
    const [, query = ""] = window.location.hash.split("?");
    return new URLSearchParams(query).get("mechanic");
  })).toBe("Communication Limits");
  await expect(page.locator(".active-filters")).toContainText("Mecánica: Comunicación limitada");
});

test("History chart and picker selections use the same shareable route", async ({ page }) => {
  await useCatalogFixture(page, historyGames);
  await useLocalHistoryCharts(page);
  await page.goto(`${appUrl}#/history?scope=archive&year=2021`);
  const years = page.getByRole("combobox", { name: "Año", exact: true });
  const months = page.getByRole("combobox", { name: "Mes", exact: true });
  const titles = page.locator(".history-detail-item");
  const yearBars = page.locator("#history-year-chart .apexcharts-bar-area");
  const monthBars = page.locator("#history-month-chart .apexcharts-bar-area");
  await expect(years).toHaveValue("2021");
  await yearBars.first().click();
  await expect(years).toHaveValue("2020");
  await expect(titles).toHaveText([/Archive December/, /Archive January/]);
  await expect(page).toHaveURL(`${appUrl}#/history?scope=archive&year=2020`);

  await monthBars.nth(11).click();
  await expect(months).toHaveValue("12");
  await expect(titles).toHaveText([/Archive December/]);
  await expect(page).toHaveURL(`${appUrl}#/history?scope=archive&year=2020&month=12`);
  await monthBars.nth(11).click();
  await expect(months).toHaveValue("");
  await expect(titles).toHaveCount(2);
  await expect(page).toHaveURL(`${appUrl}#/history?scope=archive&year=2020`);

  const line = page.getByRole("button", { name: "Línea", exact: true });
  await line.click();
  await expect(line).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".history-chart")).toHaveAttribute("data-chart-mode", "line");
  await expect(page.locator(".history-month-chart")).toHaveAttribute("data-chart-mode", "line");
  await months.selectOption("1");
  await expect(months).toHaveValue("1");
  await expect(titles).toHaveText([/Archive January/]);
  const shareableUrl = `${appUrl}#/history?scope=archive&mode=line&year=2020&month=1`;
  await expect(page).toHaveURL(shareableUrl);

  await page.reload();
  await expect(page).toHaveURL(shareableUrl);
  await expect(line).toHaveAttribute("aria-pressed", "true");
  await expect(years).toHaveValue("2020");
  await expect(months).toHaveValue("1");
  await expect(titles).toHaveText([/Archive January/]);
});

test("random hash route hydrates shared context", async ({ page }) => {
  await page.goto(
    `${appUrl}#/random?scope=archive&players=2&duration=standard,quick&weight=heavy,light&lang=english&best=2&age=adult&rec=duo&draw=2`,
    { waitUntil: "load" }
  );

  await expect(page.locator("body")).toHaveAttribute("data-page", "random");
  await expect(page.locator("#random-panel")).toBeVisible();
  await expect(page.locator("#random-page-summary")).toContainText("Archivo");
  await expect(page.locator("#random-page-summary")).toContainText("Jugadores: 2");
  await expect(page.locator("#random-page-summary")).toContainText("Tiempo");
  await expect(page.locator("#random-page-summary")).toContainText("Mejor cantidad: 2");
  await expect(page.locator("#random-page-summary")).toContainText("Edad");
  await expect(page.locator("#random-page-summary")).toContainText("Rec: Ideal para 2");
  await expect(page).toHaveURL(/#\/random\?scope=archive&players=2&duration=quick%2Cstandard&weight=light%2Cheavy&lang=english&best=2&age=adult&rec=duo&draw=2$/);
  for (let step = 0; step < 4; step += 1) await page.locator("[data-wizard-next]").click();
  const count = await randomCandidateCount(page).textContent();
  await expect(page.locator('[data-wizard-edit="3"] strong')).toHaveText(Number(count) === 1 ? "1 opción" : "2 opciones");
  await expect(page.getByRole("button", { name: "Sortear ahora", exact: true })).toHaveCount(1);
});

test("random interactions update hash and preserve workspace context", async ({ page }) => {
  await page.addInitScript(() => {
    const games = [1, 2].map((id) => ({
      id, own: true, name: `Munchkin ${id}`, minPlayers: 2, maxPlayers: 4, timeBand: "quick"
    }));
    Object.defineProperty(window, "__BGG_LIBRARY_DATA__", { value: {
      games, summary: { ownCount: games.length, prevOwnedCount: 0, recommendations: { quick: 2 } }
    } });
  });
  await page.goto(`${appUrl}#/browse?search=munchkin&rec=quick`, { waitUntil: "load" });
  await openPageByNav(page, "Azar");

  await expect(page.locator("body")).toHaveAttribute("data-page", "random");
  await expect(page).toHaveURL(/#\/random\?search=munchkin&rec=quick$/);

  for (let step = 0; step < 3; step += 1) await page.locator("[data-wizard-next]").click();
  await page.locator('[data-wizard-choice="2"]').click();
  await expect(page).toHaveURL(/#\/random\?search=munchkin&rec=quick&draw=2&step=3$/);

  await page.locator("#random-browse-action").click();
  await expect(page.locator("body")).toHaveAttribute("data-page", "browse");
  await expect(page.locator("#search-input")).toHaveValue("munchkin");
  await expect(page.locator("[data-filter-key='recommendation'][data-filter-value='quick']")).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/#\/browse\?search=munchkin&sort=name&dir=asc&view=grid&rec=quick$/);
});

test("six-player review and collection use the same catalog candidates", async ({ page }) => {
  const count = 6;
  const owned = new Map(catalog.filter((game) => game.own).map((game) => [game.id, game]));
  const isExpansion = (game) => game.dependencyType === "expansion" || game.bggItemType === "boardgameexpansion";
  const fitsTable = (game) => game.minPlayers > 0 && game.minPlayers <= count && game.maxPlayers >= count;
  const eligibleIds = [...owned.values()].filter((game) => !isExpansion(game) && (
    fitsTable(game) || game.expansionIds?.some((id) => {
      const expansion = owned.get(id);
      return expansion && isExpansion(expansion) && fitsTable(expansion) && count > game.maxPlayers;
    })
  )).map((game) => game.id).sort((left, right) => left - right);

  await page.goto(`${appUrl}#/browse`);
  await page.locator('[data-filter-key="players"][data-filter-value="6"]').click();
  expect(await getSearchResultIds(page)).toEqual(eligibleIds);
  await expect(page.locator(".game-card__title").filter({ hasText: /^Cryptid$/ })).toHaveCount(0);
  await page.locator("#toolbar-random").click();
  await expect(page).toHaveURL(/#\/random\?players=6$/);
  await expect(page.locator('[data-wizard-choice="6"]')).toHaveAttribute("aria-pressed", "true");
  for (let step = 0; step < 4; step += 1) await page.locator("[data-wizard-next]").click();
  await page.reload();
  await expect(page).toHaveURL(/#\/random\?players=6&step=4$/);
  await expect(page.locator("#random-page-summary")).toContainText("Explorar");
  await expect(page.locator("#random-page-summary")).toContainText("Jugadores: 6");
  await expect(randomCandidateCount(page)).toHaveText(String(eligibleIds.length));
  await expect(page.locator(".random-wizard__count")).toContainText(String(eligibleIds.length));
  await expect(page.locator('[data-wizard-edit="0"] strong')).toHaveText("6");
});

test("Sagrada names the owned expansion that enables six players in browse, detail, and the draw", async ({ page }) => {
  await usePlayerCountFixture(page);
  await page.goto(`${appUrl}#/browse?search=sagrada&players=6`);
  const capacity = "1–4 con el juego base · 5–6 con expansión (Sagrada: Expansión para 5-6 Jugadores)";
  await expect(page.locator(".game-card__title")).toHaveText(["Sagrada"]);
  await expect(page.locator(".game-card .meta-pill--players")).toHaveText(capacity);
  await openFirstDetail(page);
  await expect(page.locator("#detail-summary-row .meta-pill--players")).toHaveText(capacity);
  await expect(page.locator('[data-expansion-id="244262"]')).toContainText("Sagrada: Expansión para 5-6 Jugadores");
  await page.locator("#details-close").click();
  await page.goto(`${appUrl}#/random?search=sagrada&players=6&step=3`);
  await page.locator("[data-wizard-next]").click();
  await expect(randomCandidateCount(page)).toHaveText("1");
  await page.clock.install();
  await page.locator("[data-wizard-draw]").click();
  await expect(page.locator(".random-stage__surface--revealing")).toBeVisible();
  await page.goBack();
  await page.clock.fastForward(1500);
  await expect(page).toHaveURL(/players=6&step=3$/);
  await expect(page.locator(".random-history-entry")).toHaveCount(0);
  await page.locator("[data-wizard-next]").click();
  await page.locator("[data-wizard-draw]").click();
  await page.clock.fastForward(1500);
  await expect(page.locator(".random-result-card h4")).toHaveText(["Sagrada"]);
  await expect(page.locator(".random-result-card .meta-pill--players")).toHaveText(capacity);
});

test("a missing expansion removes the extra player capacity from browse and random", async ({ page }) => {
  await usePlayerCountFixture(page, { withSagradaExpansion: false });
  await page.goto(`${appUrl}#/random?search=sagrada&players=6&step=4`);
  await expect(randomCandidateCount(page)).toHaveText("0");
  await expect(page.locator("[data-wizard-draw]")).toBeDisabled();
  await page.locator("#random-browse-action").click();
  await expect(page.locator(".game-card__title")).toHaveCount(0);
  await page.locator('[data-filter-key="players"][data-filter-value="4"]').click();
  await expect(page.locator(".game-card__title")).toHaveText(["Sagrada"]);
  await expect(page.locator(".game-card .meta-pill--players")).toHaveText("1-4");
});

test("unresolved expansions remain visible for consultation and stay out of draws and replacements", async ({ page }) => {
  await usePlayerCountFixture(page);
  await page.goto(`${appUrl}#/browse?search=carcassonne`);
  expect(await getSearchResultIds(page)).toEqual([822, 400738, 428459]);
  const expansions = page.locator(".game-card").filter({ hasText: "The Wonders of Humanity" });
  await expect(expansions.locator(".game-card__subtitle")).toHaveText([
    "Expansión - Requiere juego base: Carcassonne",
    "Expansión - Requiere juego base: Carcassonne"
  ]);
  await expansions.first().locator("button").click();
  await expect(page.locator(".detail-subtitle")).toContainText("Requiere juego base: Carcassonne");
  await expect(page.locator(".detail-subtitle [data-base-game-id]")).toHaveCount(0);
  await page.locator("#details-close").click();
  await page.locator('[data-filter-key="players"][data-filter-value="5"]').click();
  expect(await getSearchResultIds(page)).toEqual([400738]);
  await page.goto(`${appUrl}#/random?search=carcassonne&players=5&step=4`);
  await expect(randomCandidateCount(page)).toHaveText("0");
  await expect(page.locator("[data-wizard-draw]")).toBeDisabled();

  await page.goto(`${appUrl}#/random?search=carcassonne&step=4`);
  await expect(randomCandidateCount(page)).toHaveText("1");
  await page.locator("[data-wizard-draw]").click();
  await expect(page.locator(".random-result-card h4")).toHaveText(["Carcassonne"]);
  await page.locator('[data-random-result-veto="0"]').click();
  await expect(randomCandidateCount(page)).toHaveText("0");
  await expect(page.locator(".random-result-card--empty")).toBeVisible();
  await expect(page.locator("[data-random-slot-retry]")).toBeDisabled();
  await page.locator("[data-random-undo-veto]").click();
  await page.locator("[data-random-slot-retry]").click();
  await expect(page.locator(".random-result-card h4")).toHaveText(["Carcassonne"]);
});

test("guided random draw keeps other cards when one result is vetoed", async ({ page }) => {
  await page.goto(`${appUrl}#/random`, { waitUntil: "load" });
  await expect(page.locator("#random-page-content")).toContainText("¿Cuántas personas juegan?");
  await page.locator('[data-wizard-choice="3"]').click();
  await page.locator("[data-wizard-next]").click();
  await expect(page).toHaveURL(/#\/random\?players=3&step=1$/);
  await page.reload();
  await expect(page.locator("#random-page-content")).toContainText("¿Cuánto tiempo tienen?");
  await page.locator("[data-wizard-next]").click();
  await page.locator("[data-wizard-next]").click();
  await page.locator('[data-wizard-choice="3"]').click();
  await page.locator("[data-wizard-next]").click();
  await expect(page.locator("#random-page-content")).toContainText("Revisemos la mesa");
  await page.locator("[data-wizard-draw]").click();
  await expect(page.locator(".random-result-card")).toHaveCount(3);

  const before = await page.locator(".random-result-card h4").allTextContents();
  await page.locator('[data-random-result-veto="1"]').click();
  const after = await page.locator(".random-result-card h4").allTextContents();
  expect(after[0]).toBe(before[0]);
  expect(after[2]).toBe(before[2]);
  expect(after[1]).not.toBe(before[1]);
  expect(new Set(after).size).toBe(3);
  await expect(page.locator(".random-wizard__vetoes")).toContainText(before[1]);
  await page.locator("#random-page-reroll").click();
  await expect(page.locator(".random-result-card")).toHaveCount(3);
  const rerolled = await page.locator(".random-result-card h4").allTextContents();
  expect(rerolled).not.toContain(before[1]);
  expect(new Set(rerolled).size).toBe(3);
  await page.locator("[data-random-undo-veto]").first().click();
  await expect(page.locator(".random-wizard__vetoes")).toHaveCount(0);
});

test("guided random draw allows up to five results", async ({ page }) => {
  await page.goto(`${appUrl}#/random?step=3`, { waitUntil: "load" });
  await page.locator('[data-wizard-choice="5"]').click();
  await expect(page.locator('[data-wizard-choice="5"]')).toHaveAttribute("aria-pressed", "true");
  await page.locator("[data-wizard-next]").click();
  await expect(page.locator("#random-page-content")).toContainText("5 opciones");
  await page.locator("[data-wizard-draw]").click();
  await expect(page.locator(".random-result-card")).toHaveCount(5);
});

test("random sampling covers all first picks and ordered pairs with controlled choices", async ({ page }) => {
  await page.goto(appUrl);
  const samples = await page.evaluate(() => {
    const candidates = Object.freeze([1, 2, 3].map((id) => Object.freeze({ id })));
    const context = { signature: "table" };
    const sample = (count, choices) => pickRandomGames(candidates, context, count, () => choices.shift()).map((game) => game.id);
    const firstChoices = [1 / 6, 1 / 2, 5 / 6];
    const firstPicks = firstChoices.map((first) => sample(1, [first]));
    const pairs = firstChoices.flatMap((first) => [1 / 4, 3 / 4].map((second) => sample(2, [first, second])));
    const capped = sample(5, [0, 0, 0]);

    state.randomHistory = [
      { gameId: 1, contextSignature: "table" },
      { gameId: 2, contextSignature: "other table" }
    ];
    const fresh = sample(2, [0, 0]);
    const fallback = sample(3, [0, 0, 0]);
    return { firstPicks, pairs, capped, fresh, fallback, source: candidates.map((game) => game.id) };
  });
  expect(samples).toEqual({
    firstPicks: [[1], [2], [3]],
    pairs: [[1, 2], [1, 3], [2, 1], [2, 3], [3, 2], [3, 1]],
    capped: [1, 2, 3],
    fresh: [2, 3],
    fallback: [1, 2, 3],
    source: [1, 2, 3]
  });
});

test("draw and replacement keep vetoes when fresh games run out and preserve source order", async ({ page }) => {
  const games = [4, 2, 1, 3].map((id) => ({ id, name: `Game ${id}`, own: true, minPlayers: 1, maxPlayers: 2 }));
  games.push({ ...games[1], collId: 20 }, { ...games[0], id: 5, dependencyType: "expansion" });
  await useCatalogFixture(page, games);
  await page.goto(`${appUrl}#/random?draw=2&step=4`);
  await expect(randomCandidateCount(page)).toHaveText("4");
  await page.evaluate(() => { Math.random = () => 0; });

  const sourceOrder = () => page.evaluate(() => ({
    catalog: state.data.games.map(({ id, collId }) => [id, collId ?? null]),
    filtered: state.filteredGames.map(({ id, collId }) => [id, collId ?? null])
  }));
  const originalOrder = await sourceOrder();
  const titles = page.locator(".random-result-card h4");
  await page.locator("[data-wizard-draw]").click();
  await expect(titles).toHaveText(["Game 1", "Game 2"]);
  expect(await sourceOrder()).toEqual(originalOrder);

  await page.locator('[data-random-result-veto="0"]').click();
  await expect(titles).toHaveText(["Game 3", "Game 2"]);
  await expect(randomCandidateCount(page)).toHaveText("3");
  expect(await sourceOrder()).toEqual(originalOrder);

  await page.locator("#random-page-reroll").click();
  await expect(titles).toHaveText(["Game 2", "Game 3"]);
  await expect(page.locator("[data-random-undo-veto]")).toContainText("Game 1");
  expect(await sourceOrder()).toEqual(originalOrder);

  await page.goto(`${appUrl}#/random?draw=5&step=4`);
  await page.reload();
  await page.locator("[data-wizard-draw]").click();
  await expect(titles).toHaveCount(4);
  expect((await titles.allTextContents()).sort()).toEqual(["Game 1", "Game 2", "Game 3", "Game 4"]);
});

test("guided random draw blocks an empty pool and keeps review editable", async ({ page }) => {
  await page.goto(`${appUrl}#/random?search=no-such-game-xyz&step=4`, { waitUntil: "load" });
  await expect(page.locator(".random-wizard__warning")).toBeVisible();
  await expect(page.locator("[data-wizard-draw]")).toBeDisabled();
  await page.locator('[data-wizard-edit="0"]').click();
  await expect(page.locator("#random-page-content")).toContainText("¿Cuántas personas juegan?");
});

test("Browse suggests two individual filter removals, keeping duration first", async ({ page }) => {
  const quickGames = Array.from({ length: 28 }, (_, index) => ({
    id: index + 1, name: `Quick game ${index + 1}`, timeBand: "quick", weightBand: "light"
  }));
  const longerGames = Array.from({ length: 31 }, (_, index) => ({
    id: index + 101, name: `Long game ${index + 1}`, timeBand: "standard", weightBand: "heavy"
  }));
  await useCatalogFixture(page, [
    ...quickGames,
    ...longerGames,
    { id: 201, name: "Small table", timeBand: "quick", weightBand: "heavy", maxPlayers: 4 },
    { id: 202, name: "Archived game", timeBand: "quick", weightBand: "heavy", own: false, prevOwned: true }
  ].map((game) => ({ own: true, minPlayers: 2, maxPlayers: 5, ...game })));

  const browseUrl = (filters) => `${appUrl}#/browse?${filters}&sort=rating&dir=desc&view=list`;
  await page.goto(browseUrl("players=5&duration=quick"));
  const results = page.locator("#results-count");
  const suggestions = page.locator("#empty-state [data-relax-filter]");
  await expect(results).toHaveText("28 resultados");
  await expect(suggestions).toHaveCount(0);
  const previousHistoryLength = await page.evaluate(() => history.length);

  await page.locator('[data-filter-key="weight"][data-filter-value="heavy"]').click();
  const emptyUrl = browseUrl("players=5&duration=quick&weight=heavy");
  await expect(page).toHaveURL(emptyUrl);
  await expect(results).toHaveText("0 resultados");
  await expect(suggestions).toHaveText(["Quitar peso · 28 opciones", "Quitar duración · 31 opciones"]);
  expect(await page.evaluate(() => history.length)).toBe(previousHistoryLength + 1);

  const weight = suggestions.first();
  await weight.focus();
  await weight.press("Enter");
  await expect(page).toHaveURL(browseUrl("players=5&duration=quick"));
  await expect(results).toHaveText("28 resultados");
  await expect(results).toBeFocused();
  await expect(suggestions).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(emptyUrl);
  await expect(suggestions).toHaveCount(2);

  await suggestions.last().click();
  await expect(page).toHaveURL(browseUrl("players=5&weight=heavy"));
  await expect(results).toHaveText("31 resultados");
  await page.reload();
  await expect(results).toHaveText("31 resultados");
  await expect(suggestions).toHaveCount(0);

  await page.goto(browseUrl("search=missing&players=5&duration=quick"));
  await expect(suggestions).toHaveText(["Quitar búsqueda · 28 opciones"]);
  await suggestions.first().click();
  await expect(results).toHaveText("28 resultados");
  await expect(page).toHaveURL(browseUrl("players=5&duration=quick"));
  await page.goBack();
  await expect(page).toHaveURL(browseUrl("search=missing&players=5&duration=quick"));
  await expect(results).toHaveText("0 resultados");

  await page.goto(browseUrl("players=8&duration=quick&weight=heavy"));
  await expect(suggestions).toHaveCount(0);
  await expect(page.locator("#empty-state")).toContainText("Quitar un solo filtro no alcanza.");
  await page.getByRole("button", { name: "Editar filtros", exact: true }).click();
  await expect(page.locator("#search-input")).toBeFocused();
  await expect(page).toHaveURL(browseUrl("players=8&duration=quick&weight=heavy"));
});

test.describe("empty Random review on mobile", () => {
  test.use(mobileDevice);

  test("suggestions preserve the archive, vetoes, draw size and player count", async ({ page }) => {
    await useCatalogFixture(page, [
      { id: 1, collId: 11, name: "Tempo", timeBand: "quick", weightBand: "light" },
      { id: 1, collId: 12, name: "Tempo", timeBand: "quick", weightBand: "light" },
      { id: 2, name: "Tempo vetoed", timeBand: "standard", weightBand: "light" },
      { id: 3, name: "Tempo expansion", timeBand: "quick", weightBand: "light", bggItemType: "boardgameexpansion" },
      { id: 4, name: "Tempo long vetoed", timeBand: "epic", weightBand: "heavy" },
      { id: 5, name: "Tempo owned", timeBand: "quick", weightBand: "light", own: true, prevOwned: false },
      { id: 6, name: "Tempo small table", timeBand: "quick", weightBand: "light", maxPlayers: 4 },
      { id: 7, name: "Another game vetoed", timeBand: "quick", weightBand: "heavy" }
    ].map((game) => ({ prevOwned: true, minPlayers: 2, maxPlayers: 5, ...game })), { language: "en", theme: "dark" });
    const randomUrl = `${appUrl}#/random?scope=archive&search=tempo&players=5&duration=quick%2Cstandard`;
    const reviewUrl = `${randomUrl}&weight=medium-light%2Cheavy&draw=2&step=4`;
    await page.goto(reviewUrl);
    const draw = page.locator("[data-wizard-draw]");
    const suggestions = page.locator("#random-page-content [data-relax-filter]");
    await expect(draw).toBeDisabled();
    await expect(suggestions).toHaveText(["Remove weight · 2 options", "Remove search · 1 option"]);

    const session = () => ({
      filters: state.filters,
      vetoes: state.randomVetoedIds,
      history: state.randomHistory,
      url: location.href,
      backStackLength: history.length
    });
    await page.evaluate(() => {
      // Seed applicable session vetoes while the wizard is on its review step.
      state.randomVetoedIds = [2, 4, 7];
      state.randomHistory = [{ id: "earlier", gameId: 2, scope: "archive", filtersSnapshot: {}, contextSignature: "earlier" }];
    });
    const before = await page.evaluate(session);
    await page.evaluate(() => render());
    await expect(suggestions).toHaveText(["Remove weight · 1 option"]);
    expect(await page.evaluate(session)).toEqual(before);
    await expect(draw).toBeDisabled();

    await suggestions.first().tap();
    await expect(page).toHaveURL(`${randomUrl}&draw=2&step=4`);
    await expect(randomCandidateCount(page)).toHaveText("1");
    await expect(page.locator(".random-wizard__count")).toHaveText("1 possible game");
    await expect(page.getByRole("heading", { name: "Review your table" })).toBeFocused();
    await expect(draw).toBeEnabled();
    await expect(suggestions).toHaveCount(0);
    const after = await page.evaluate(session);
    expect(after.filters).toEqual({ ...before.filters, weight: [] });
    expect(after.vetoes).toEqual(before.vetoes);
    expect(after.history).toEqual(before.history);
    expect(after.backStackLength).toBe(before.backStackLength + 1);
    await page.goBack();
    await expect(page).toHaveURL(reviewUrl);
    await expect(draw).toBeDisabled();
    await expect(suggestions).toHaveText(["Remove weight · 1 option"]);

    const noCandidatesUrl = `${appUrl}#/random?scope=archive&players=8&duration=quick&weight=heavy&step=4`;
    await page.goto(noCandidatesUrl);
    await expect(draw).toBeDisabled();
    await expect(suggestions).toHaveCount(0);
    await expect(page.locator(".random-wizard__warning")).toContainText("Removing one filter isn't enough.");
    await page.getByRole("button", { name: "Edit filters", exact: true }).tap();
    await expect(page).toHaveURL(`${appUrl}#/archive?players=8&duration=quick&weight=heavy&sort=name&dir=asc&view=grid`);
    await expect(page.locator("#filters-dialog")).toBeVisible();
    await expect(page.locator("#close-filters")).toBeFocused();
    await page.locator("#close-filters").tap();
    await page.goBack();
    await expect(page).toHaveURL(noCandidatesUrl);
    await expect(draw).toBeDisabled();
  });
});

for (const { section, language, theme, mobile } of [
  { section: "browse", language: "es", theme: "light", mobile: false },
  { section: "archive", language: "en", theme: "dark", mobile: true }
]) {
  test.describe(`${section} sorting`, () => {
    if (mobile) test.use(mobileDevice);

    test("all criteria honor direction, missing values, ties and reload", async ({ page }) => {
      const tied = { averageRating: 8, rank: 1, avgWeight: 4, playingTime: 30, acquisitionDate: "2000-01-01" };
      const games = [
        { ...tied, id: 4, name: "Zorro", originalName: "Fox", maxPlayers: 4, expansionIds: [8] },
        { id: 2, name: "Águila", originalName: "Eagle", averageRating: 5, rank: 20, avgWeight: 1.5,
          playingTime: 90, maxPlayers: 2, acquisitionDate: "1960-01-01" },
        { ...tied, id: 3, name: "Ñandú", originalName: "Rhea", maxPlayers: 8 },
        { ...tied, id: 1, name: "Ñandú", originalName: "Rhea", maxPlayers: 8 },
        { id: 5, name: "Abeja", originalName: "Bee", averageRating: 0, rank: 0, avgWeight: 0,
          playingTime: 0, maxPlayers: 0, acquisitionDate: "invalid" },
        { id: 6, averageRating: null, rank: null, avgWeight: null, playingTime: null, maxPlayers: null },
        { id: 7, name: "Nube", originalName: "Cloud" },
        { id: 8, name: "Expansion", minPlayers: 5, maxPlayers: 8, dependencyType: "expansion", requiresGameId: 4 }
      ].map((game) => ({ minPlayers: 1, own: section === "browse" || game.id === 8, prevOwned: section === "archive" && game.id !== 8, ...game }));
      await useCatalogFixture(page, games, { language, theme });
      await page.goto(`${appUrl}#/${section}`);
      await expect(page.locator("html")).toHaveAttribute("lang", language);
      await expect(page.locator("body")).toHaveAttribute("data-theme", theme);

      const ties = language === "es" ? [1, 3, 4] : [4, 1, 3];
      const missing = [5, 7, 6];
      const lowFirst = [2, ...ties, ...missing];
      const highFirst = [...ties, 2, ...missing];
      const nameOrder = language === "es"
        ? [[5, 2, 7, 1, 3, 4, 6], [4, 1, 3, 7, 2, 5, 6]]
        : [[5, 7, 2, 4, 1, 3, 6], [1, 3, 4, 2, 7, 5, 6]];
      const orders = {
        name: nameOrder,
        rating: [lowFirst, highFirst],
        rank: [highFirst, lowFirst],
        weight: [lowFirst, highFirst],
        time: [highFirst, lowFirst],
        maxPlayers: [lowFirst, highFirst],
        acquisitionDate: [lowFirst, highFirst]
      };

      const sortSelect = page.locator("#sort-filter select");
      const directionButton = (direction) => page.locator(`[data-filter-key="sortDirection"][data-filter-value="${direction}"]`);
      const filteredIds = () => page.evaluate(() => state.filteredGames.map((game) => game.id));
      const titles = new Map(games.map((game) => [game.id, (language === "es" ? game.name : game.originalName) || ""]));

      for (const [criterion, [ascending, descending]] of Object.entries(orders)) {
        await sortSelect.selectOption(criterion);
        for (const [direction, ids] of [["asc", ascending], ["desc", descending]]) {
          await directionButton(direction).click();
          await expect(page).toHaveURL(new RegExp(`#/${section}\\?sort=${criterion}&dir=${direction}&view=grid$`));
          await expect(page.locator(".game-card__title")).toHaveText(ids.map((id) => titles.get(id)));
          expect(await filteredIds(), `${criterion} ${direction}`).toEqual(ids);
        }
      }

      await page.reload();
      await expect(page).toHaveURL(new RegExp(`#/${section}\\?sort=acquisitionDate&dir=desc&view=grid$`));
      await expect(page.locator(".game-card__title")).toHaveCount(games.length - 1);
      expect(await filteredIds()).toEqual(highFirst);
      await expect(sortSelect).toHaveValue("acquisitionDate");
      await expect(directionButton("desc")).toHaveAttribute("aria-pressed", "true");
    });
  });
}

test("expansion detail links back to its base game", async ({ page }) => {
  await page.goto(appUrl, { waitUntil: "load" });
  const fixture = await getBaseGameWithExpansionFixture(page);
  expect(fixture).not.toBeNull();

  await openPageByNav(page, "Explorar");
  await page.locator("#search-input").fill(fixture.baseName);
  await openFirstDetail(page);
  await page.locator(`[data-expansion-id="${fixture.expansionId}"]`).click();
  await expect(page.locator("#detail-title")).toContainText(fixture.expansionName);
  await expect(page.locator(".detail-subtitle")).toContainText(`Requiere juego base: ${fixture.baseName}`);
  await expect(page.locator(".detail-subtitle [data-base-game-id]")).toContainText(fixture.baseName);
  await page.locator(`[data-base-game-id="${fixture.baseId}"]`).click();
  await expect(page.locator("#detail-title")).toContainText(fixture.baseName);
});

test("detail subtitle avoids near-duplicate secondary names", async ({ page }) => {
  await page.goto(appUrl, { waitUntil: "load" });
  await page.evaluate(() => {
    const targetGame = typeof findGameById === "function" ? findGameById(266667) : null;
    if (!targetGame || typeof openDetails !== "function") throw new Error("Virus! 2 fixture unavailable");
    openDetails(targetGame);
  });
  await expect(page.locator("#details-dialog")).toBeVisible();
  await expect(page.locator("#detail-title")).toContainText("Virus! 2 Evolución");
  await expect(page.locator(".detail-subtitle")).not.toContainText("Virus! 2 Evolution");
  await expect(page.locator(".detail-subtitle")).toContainText("Expansión");
  await expect(page.locator(".detail-subtitle")).toContainText("Requiere juego base: Virus!");
});

test("physical language UI only keeps English and Spanish", async ({ page }) => {
  await page.goto(appUrl, { waitUntil: "load" });
  await openPageByNav(page, "Explorar");
  await expect(page.locator("#physical-language-filter")).not.toContainText("Portugués");
  await expect(page.locator("#physical-language-filter")).not.toContainText("Francés");
  await expect(page.locator("#physical-language-filter")).not.toContainText("Alemán");

  await page.evaluate(() => {
    const targetGame = typeof findGameById === "function" ? findGameById(182078) : null;
    if (!targetGame || typeof openDetails !== "function") throw new Error("Ticket to Ride Map Collection 5 fixture unavailable");
    openDetails(targetGame);
  });
  await expect(page.locator("#details-dialog")).toBeVisible();
  await expect(page.locator("#detail-title")).toContainText("Ticket to Ride Map Collection 5");
  await expect(page.locator("#detail-summary-row")).toContainText("Inglés, Español");
  await expect(page.locator("#detail-summary-row")).not.toContainText("Portugués");
  await expect(page.locator("#detail-summary-row")).not.toContainText("Francés");
  await expect(page.locator("#detail-summary-row")).not.toContainText("Alemán");
});

test("owned expansions can raise the base game's max players", async ({ page }) => {
  await page.goto(appUrl, { waitUntil: "load" });
  await openPageByNav(page, "Explorar");
  await page.locator("#search-input").fill("Pócimas y Brebajes");
  await page.locator("[data-filter-key='players'][data-filter-value='5']").click();
  await expect(page.locator(".game-card__title")).toContainText(["Pócimas y Brebajes"]);
  await openFirstDetail(page);
  await expect(page.locator("#detail-title")).toContainText("Pócimas y Brebajes");
  await expect(page.locator("#detail-summary-row")).toContainText("2–4 con el juego base · 5 con expansión");
});

test("Munchkin and its expansions expose the rules guide", async ({ page }) => {
  await page.goto(appUrl, { waitUntil: "load" });
  await openPageByNav(page, "Explorar");
  await page.locator("#search-input").fill("Munchkin");

  const baseCard = page.locator(".game-card").filter({ has: page.getByText("Munchkin", { exact: true }) });
  await baseCard.locator(".game-card__button").click();
  await expect(page.getByRole("link", { name: "Leer resumen de reglas" })).toBeVisible();
  await page.locator('[data-expansion-id="3943"]').click();
  await expect(page.locator("#detail-title")).toContainText("Munchkin 2: Hacha Sobrenatural");
  await expect(page.getByRole("link", { name: "Leer resumen de reglas" })).toBeVisible();
});

test("Munchkin rules guide supports navigation, anchors, theme, and print layout", async ({ page }) => {
  await page.goto(appUrl, { waitUntil: "load" });
  await openPageByNav(page, "Explorar");
  await page.locator("#search-input").fill("Munchkin");
  const baseCard = page.locator(".game-card").filter({ has: page.getByText("Munchkin", { exact: true }) });
  await baseCard.locator(".game-card__button").click();
  await page.getByRole("link", { name: "Leer resumen de reglas" }).click();

  await expect(page).toHaveTitle(/Munchkin · Resumen de reglas/);
  await expect(page.locator(".rules-game-summary h1")).toContainText("Munchkin");
  await expect(page.locator(".rules-game-summary__cover img")).toBeVisible();
  await expect(page.locator(".rules-game-summary__meta")).toContainText("3–6");
  await expect(page.locator(".rules-game-summary__meta")).toContainText("60–120 min");
  await expect(page.locator(".rules-game-summary__description")).toHaveText("Matá a los monstruos · Robá los tesoros · Traicioná a tus amigos");
  const manualsMenu = page.locator(".rules-manuals-menu");
  const closedTopbarHeight = await page.locator(".rules-topbar").evaluate((element) => element.getBoundingClientRect().height);
  await manualsMenu.locator("summary").click();
  await expect(manualsMenu).toHaveJSProperty("open", true);
  await expect(manualsMenu.locator(".rules-manuals-menu__panel")).toHaveCSS("position", "absolute");
  await expect(manualsMenu.locator(".rules-manuals-menu__panel")).toHaveCSS("display", "grid");
  const openTopbarHeight = await page.locator(".rules-topbar").evaluate((element) => element.getBoundingClientRect().height);
  expect(openTopbarHeight).toBe(closedTopbarHeight);
  const onlineRulesLink = manualsMenu.getByRole("link", { name: "Juego base", exact: true });
  await expect(onlineRulesLink).toHaveAttribute("href", /preview=Munchkin_Reglamento_Web\.pdf/);
  await expect(onlineRulesLink).toHaveAttribute("target", "_blank");
  await expect(manualsMenu.getByRole("link", { name: /Munchkin 2/ })).toHaveAttribute("href", /Munchkin2_Reglamento_Web\.pdf/);
  await expect(manualsMenu.getByRole("link", { name: /Munchkin 3/ })).toHaveAttribute("href", /Munchkin3_Reglamento_Web\.pdf/);
  await page.locator(".rules-game-summary h1").click();
  await expect(manualsMenu).toHaveJSProperty("open", false);
  await manualsMenu.locator("summary").click();
  await expect(manualsMenu).toHaveJSProperty("open", true);
  await page.keyboard.press("Escape");
  await expect(manualsMenu).toHaveJSProperty("open", false);
  await expect(page.locator("#turno .rule-card").first()).toContainText("Monstruo → combatilo.");
  await expect(page.locator("#turno .rule-card").first()).toContainText("Maldición → resolvela.");
  await expect(page.locator("#turno .rule-card").first()).toContainText("Otra → conservala o jugala.");
  await expect(page.locator("#items")).toContainText(/Ítems, [Ee]quipo y Tesoros/);
  await expect(page.locator("main")).not.toContainText(/Objetos?/);
  await expect(page.locator("#preparacion")).toContainText("Formá dos mazos");
  await expect(page.locator("#turno")).toContainText("jugá uno de tu mano");
  await expect(page.locator("#combate")).toContainText("Si no podés ganar");
  await expect(page.locator("#cartas")).toContainText("Mercenario");
  await expect(page.locator("main")).not.toContainText(/Hireling|Compañero/);
  const decksInfoButton = page.getByRole("button", { name: "Más información sobre los mazos" });
  const charityInfoButton = page.getByRole("button", { name: "Más información sobre Caridad" });
  await expect(page.locator(".rule-info-button .material-symbols-outlined")).toHaveCount(6);
  await expect(charityInfoButton.locator(".material-symbols-outlined")).toHaveText("info");
  await expect(page.locator("#mazos-info")).toBeHidden();
  await expect(page.locator("#caridad-info")).toBeHidden();
  await decksInfoButton.click();
  await expect(page.locator("#mazos-info")).toBeVisible();
  await expect(page.locator("#mazos-info")).toHaveText("No se pueden revisar las cartas descartadas, a menos que una carta diga lo contrario.");
  await charityInfoButton.click();
  await expect(page.locator("#mazos-info")).toBeHidden();
  await expect(charityInfoButton).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#caridad-info")).toBeVisible();
  await expect(page.locator("#caridad-info")).toContainText("Si hay empate, dividí las cartas equitativamente.");
  await expect(page.locator("#caridad-info")).toContainText("Si vos sos el de menor nivel (solo o en empate), descartá las cartas.");
  await page.keyboard.press("Escape");
  await expect(page.locator("#caridad-info")).toBeHidden();
  await expect(page.locator("#combate")).toBeVisible();
  await expect(page.locator("#combate")).toHaveJSProperty("open", true);
  await expect(page.locator("#combate .combat-stage")).toHaveCount(3);
  await expect(page.locator("#combate .combat-stage__heading h3")).toHaveText(["Compará las fuerzas", "Antes de resolver", "Resolvé el resultado"]);
  await expect(page.locator("#pedir-ayuda > div")).toBeHidden();
  await page.locator("#pedir-ayuda > summary").click();
  await expect(page.locator("#pedir-ayuda > div")).toBeVisible();
  await expect(page.locator("#pedir-ayuda")).toContainText("un solo jugador");
  await expect(page.locator("#pedir-ayuda")).not.toContainText("El ayudante no gana nivel");
  const victoryOutcome = page.locator("#combate .combat-outcome--success");
  await expect(victoryOutcome).toContainText("El ayudante no gana nivel por defecto");
  await expect(victoryOutcome).toContainText("Si vencieron juntos, robá los Tesoros boca arriba");
  const failedOutcome = page.locator("#combate .combat-outcome--escape");
  await expect(failedOutcome).toContainText("Pedí ayuda, escapá o usá una carta");
  await expect(failedOutcome).toContainText("Vencer sin matar");
  await expect(page.locator("#vencer-sin-matar")).toHaveCount(0);
  await expect(page.locator("#escape-combate")).toHaveJSProperty("open", true);
  await expect(page.locator("#escape-combate > div")).toBeVisible();
  await expect(page.locator("main")).not.toContainText(/\b(?:huir|huida|huís)\b/i);
  await expect(page.locator("body")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("#combate .rules-grid--escape")).toHaveCSS("grid-template-columns", /.+ .+/);
  await expect(page.locator("#combate .rules-grid--escape .rule-card > p")).toHaveCount(0);
  await expect(page.locator("#combate .rules-grid--escape .rule-info-button")).toHaveCount(4);
  const escapeInfoButton = page.getByRole("button", { name: "Más información sobre escapar", exact: true });
  await escapeInfoButton.click();
  await expect(page.locator("#escapar-info")).toContainText("Con 5 o 6 escapás");
  await expect(page.locator("#escapar-info")).toContainText("Tampoco se puede saquear la sala.");
  const deathInfoButton = page.getByRole("button", { name: "Más información sobre morir" });
  await deathInfoButton.click();
  await expect(page.locator("#escapar-info")).toBeHidden();
  await expect(page.locator("#muerte-info")).toBeVisible();
  await expect(page.locator("#muerte-info")).toContainText("Revivís");
  await expect(page.locator("#muerte-info")).toContainText("Mientras estés muerto");
  await page.getByRole("link", { name: "Personaje", exact: true }).click();
  await expect(page.locator("#personaje")).toHaveJSProperty("open", true);
  await page.locator("#super-munchkin > summary").click();
  await expect(page.locator("#super-munchkin > div")).toBeVisible();
  await expect(page.locator("#super-munchkin")).toContainText("dos Clases distintas");
  await expect(page.locator("#super-munchkin")).toContainText("Los costos de sus habilidades se siguen pagando.");
  await page.locator("#mestizo > summary").click();
  await expect(page.locator("#mestizo > div")).toBeVisible();
  await expect(page.locator("#mestizo")).toContainText("dos Razas distintas");
  await expect(page.locator("#mestizo")).toContainText("obtenés sus ventajas e ignorás sus desventajas");
  await page.getByRole("link", { name: "Expansiones", exact: true }).click();
  await expect(page.locator("#expansiones")).toHaveJSProperty("open", true);
  await expect(page.locator("#expansiones")).toContainText("Potenciadores de Ítem");
  await expect(page.locator("#expansiones")).toContainText("no podés moverlo");
  await expect(page.locator("#expansiones")).toContainText("Sin reglas generales nuevas");
  await expect(page.locator("#expansiones").getByRole("link", { name: "Ver reglamento", exact: true })).toHaveCount(0);
  await page.getByRole("link", { name: "Reglas clave", exact: true }).click();
  await expect(page.locator("#reglas-clave .rule-callout__title .rule-card-icon")).toBeVisible();

  await page.setViewportSize({ width: 1024, height: 768 });
  await page.evaluate(() => {
    document.querySelector(".quick-reference__surface").requestFullscreen = async () => {
      document.querySelector(".quick-reference__surface").dataset.fullscreenRequested = "true";
    };
    Object.defineProperty(navigator, "wakeLock", {
      configurable: true,
      value: {
        request: async (type) => {
          document.documentElement.dataset.wakeLockRequested = type;
          const sentinel = new EventTarget();
          sentinel.released = false;
          sentinel.release = async () => {
            sentinel.released = true;
            document.documentElement.dataset.wakeLockReleased = "true";
            sentinel.dispatchEvent(new Event("release"));
          };
          return sentinel;
        }
      }
    });
  });
  const quickReference = page.locator("[data-quick-reference]");
  const quickReferenceTrigger = page.locator(".rules-game-summary").getByRole("button", { name: "Ayuda rápida" });
  await expect(quickReferenceTrigger).toBeVisible();
  await expect(quickReferenceTrigger).toHaveCSS("position", "absolute");
  const heroBox = await page.locator(".rules-game-summary").boundingBox();
  const quickReferenceTriggerBox = await quickReferenceTrigger.boundingBox();
  expect(heroBox).not.toBeNull();
  expect(quickReferenceTriggerBox).not.toBeNull();
  expect(quickReferenceTriggerBox.x + quickReferenceTriggerBox.width).toBeGreaterThan(heroBox.x + heroBox.width - 80);
  expect(quickReferenceTriggerBox.y).toBeLessThan(heroBox.y + 80);
  await expect(page.locator(".rules-topbar").getByRole("button", { name: "Ayuda rápida" })).toHaveCount(0);
  await expect(quickReference).not.toBeVisible();
  await quickReferenceTrigger.click();
  await expect(quickReference).toBeVisible();
  await expect(quickReference).toHaveJSProperty("open", true);
  await expect(page.locator(".quick-reference__surface")).toHaveAttribute("data-fullscreen-requested", "true");
  await expect(page.locator("html")).not.toHaveAttribute("data-fullscreen-requested", "true");
  await expect(page.locator("html")).toHaveAttribute("data-wake-lock-requested", "screen");
  await expect(page.locator("[data-wake-lock-status]")).toHaveCount(0);
  const quickReferenceBox = await quickReference.boundingBox();
  expect(quickReferenceBox).not.toBeNull();
  expect(quickReferenceBox.width).toBe(1024);
  expect(quickReferenceBox.height).toBe(768);
  await expect(page.locator(".quick-reference__content")).toHaveCSS("grid-template-columns", /.+ .+ .+/);
  await expect(quickReference).toHaveAccessibleName("Munchkin · Referencia rápida");
  await expect(quickReference.getByText("Munchkin · Referencia rápida", { exact: true })).toHaveCount(0);
  const quickReferenceClose = quickReference.getByRole("button", { name: "Cerrar ayuda rápida" });
  await expect(quickReferenceClose).toBeHidden();
  await page.mouse.move(500, 400);
  await expect(quickReferenceClose).toBeHidden();
  await page.mouse.click(500, 400);
  await expect(quickReferenceClose).toBeHidden();
  await expect(quickReference.getByText("1 · Patear la puerta", { exact: true })).toBeVisible();
  await expect(quickReference.locator(".quick-reference__icon")).toHaveCount(5);
  await expect(quickReference.locator(".quick-reference__section--general .quick-reference__icon")).toHaveAttribute("src", "./icons/objective.png");
  await expect(quickReference.locator(".quick-reference__section--turn .quick-reference__icon")).toHaveAttribute("src", "./icons/turn-phases.png");
  await expect(quickReference.locator(".quick-reference__section--actions .quick-reference__icon")).toHaveAttribute("src", "./icons/actions.png");
  await expect(quickReference.locator(".quick-reference__section--combat .quick-reference__icon")).toHaveAttribute("src", "./icons/combat.png");
  await expect(quickReference.locator(".quick-reference__section--character .quick-reference__icon")).toHaveAttribute("src", "./icons/character-equipment.png");
  await expect(quickReference.getByText("2 · Buscar problemas o saquear", { exact: true })).toBeVisible();
  await expect(quickReference.getByText("3 · Caridad", { exact: true })).toBeVisible();
  await expect(quickReference.locator(".quick-reference__section--turn .quick-turn-flow p")).toHaveCount(0);
  const quickTurnBox = await quickReference.locator(".quick-reference__section--turn").boundingBox();
  const quickActionsBox = await quickReference.locator(".quick-reference__section--actions").boundingBox();
  expect(quickTurnBox).not.toBeNull();
  expect(quickActionsBox).not.toBeNull();
  expect(quickActionsBox.width).toBeGreaterThan(quickTurnBox.width * 1.8);
  const quickBodyFontSizes = await page.evaluate(() => ({
    listItem: parseFloat(getComputedStyle(document.querySelector(".quick-action-grid li")).fontSize),
    sectionTitle: parseFloat(getComputedStyle(document.querySelector(".quick-reference__section-heading h3")).fontSize)
  }));
  expect(quickBodyFontSizes.listItem).toBeGreaterThanOrEqual(16);
  expect(quickBodyFontSizes.sectionTitle).toBeGreaterThanOrEqual(24);
  const quickTextColors = await page.evaluate(() => {
    const referenceColor = getComputedStyle(document.querySelector("[data-quick-reference]")).color;
    const selectors = [
      ".quick-turn-flow strong",
      ".quick-reference__badge",
      ".quick-slots strong",
      ".quick-reference__section--combat li"
    ];
    return {
      referenceColor,
      colors: selectors.map((selector) => getComputedStyle(document.querySelector(selector)).color)
    };
  });
  expect(quickTextColors.colors.every((color) => color === quickTextColors.referenceColor)).toBe(true);
  const quickBadgeStyles = await page.evaluate(() => {
    const styles = getComputedStyle(document.querySelector(".quick-reference__badge"));
    return {
      fontSize: parseFloat(styles.fontSize),
      borderWidth: styles.borderTopWidth,
      borderStyle: styles.borderTopStyle
    };
  });
  expect(quickBadgeStyles.fontSize).toBeGreaterThanOrEqual(14);
  expect(quickBadgeStyles.borderWidth).toBe("1px");
  expect(quickBadgeStyles.borderStyle).toBe("solid");
  const quickSections = {
    turn: quickReference.locator(".quick-reference__section--turn"),
    combat: quickReference.locator(".quick-reference__section--combat"),
    character: quickReference.locator(".quick-reference__section--character"),
    actions: quickReference.locator(".quick-reference__section--actions"),
    general: quickReference.locator(".quick-reference__section--general")
  };
  await expect(quickReference.locator(".quick-reference__number")).toHaveCount(0);
  const quickSectionBoxes = {
    turn: await quickSections.turn.boundingBox(),
    combat: await quickSections.combat.boundingBox(),
    character: await quickSections.character.boundingBox(),
    actions: await quickSections.actions.boundingBox(),
    general: await quickSections.general.boundingBox()
  };
  Object.values(quickSectionBoxes).forEach((box) => expect(box).not.toBeNull());
  expect(quickSectionBoxes.general.y).toBeLessThan(quickSectionBoxes.turn.y);
  expect(Math.abs(quickSectionBoxes.turn.y - quickSectionBoxes.actions.y)).toBeLessThan(2);
  expect(quickSectionBoxes.turn.x).toBeLessThan(quickSectionBoxes.actions.x);
  expect(Math.abs(quickSectionBoxes.combat.y - quickSectionBoxes.character.y)).toBeLessThan(2);
  expect(quickSectionBoxes.combat.y).toBeGreaterThan(quickSectionBoxes.turn.y);
  expect(quickSectionBoxes.combat.x).toBeLessThan(quickSectionBoxes.character.x);
  await expect(quickReference).toContainText("En cualquier momento");
  await expect(quickReference).toContainText("Fuera de combate");
  await expect(quickReference).toContainText("Durante un combate");
  await expect(quickReference).toContainText("1 Yelmo");
  await expect(quickReference).toContainText("2 Manos");
  await expect(quickReference).toContainText("solo 1");
  await expect(quickReference).toContainText("5 cartas");
  await expect(quickReference).toContainText("Los monstruos ganan los empates");
  await expect(page.locator("body")).toHaveClass(/quick-reference-is-open/);
  await page.keyboard.press("Escape");
  await expect(quickReference).not.toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-wake-lock-released", "true");
  await expect(page.locator("body")).not.toHaveClass(/quick-reference-is-open/);
  await expect(quickReferenceTrigger).toBeFocused();

  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".rules-topbar")).toBeHidden();
  await expect(page.locator(".rules-toc")).toBeHidden();
});

test.describe("Munchkin quick-reference mobile controls", () => {
  test.use({
    ...mobileDevice,
    colorScheme: "dark"
  });

  test("shows the close button only after touch", async ({ page }) => {
    const munchkinUrl = pathToFileURL(path.resolve(__dirname, "../rules/munchkin/index.html")).href;
    await page.goto(munchkinUrl, { waitUntil: "load" });
    await page.evaluate(() => {
      document.querySelector(".quick-reference__surface").requestFullscreen = async () => {};
    });

    await page.getByRole("button", { name: "Ayuda rápida" }).click();
    const quickReference = page.locator("[data-quick-reference]");
    const quickReferenceClose = quickReference.getByRole("button", { name: "Cerrar ayuda rápida" });
    await expect(quickReferenceClose).toBeHidden();

    await page.touchscreen.tap(200, 300);
    await expect(quickReferenceClose).toBeVisible();
  });
});

test("Cartógrafos exposes a complete rules guide", async ({ page }) => {
  await page.goto(appUrl, { waitUntil: "load" });
  await openPageByNav(page, "Explorar");
  await page.locator("#search-input").fill("Cartógrafos");

  const baseCard = page.locator(".game-card").filter({ has: page.getByText("Cartógrafos", { exact: true }) });
  await baseCard.locator(".game-card__button").click();
  await expect(page.getByRole("link", { name: "Leer resumen de reglas" })).toBeVisible();
  await page.getByRole("link", { name: "Leer resumen de reglas" }).click();

  await expect(page).toHaveTitle(/Cartógrafos · Resumen de reglas/);
  await expect(page.locator(".rules-game-summary h1")).toHaveText("Cartógrafos");
  await expect(page.locator(".rules-game-summary__meta")).toContainText("1–100");
  await expect(page.locator(".rules-game-summary__meta")).toContainText("30–45 min");
  await expect(page.locator(".rules-game-summary__description")).toHaveText("Dibujá el mapa · Cumplí los edictos · Contené a los Dragul");

  await expect(page.locator("#preparacion .rule-card")).toHaveCount(6);
  await expect(page.locator("#turno")).toContainText("rotarla y/o voltearla");
  await expect(page.locator("#turno")).toContainText("1×1");
  await expect(page.locator("#cartas-especiales")).toContainText("Ruina seguida de emboscada");
  await expect(page.locator("#fin-estacion")).toContainText("Primavera:");
  await expect(page.locator("#fin-estacion")).toContainText("Invierno:");
  await expect(page.locator("#misiones .rule-card")).toHaveCount(16);
  await expect(page.locator("#fin-juego")).toContainText("Menor pérdida por monstruos");
  await expect(page.locator("#solitario")).toHaveCount(0);

  const manualsMenu = page.locator(".rules-manuals-menu");
  await manualsMenu.locator("summary").click();
  const officialRulesLink = manualsMenu.getByRole("link", { name: "Juego base" });
  await expect(officialRulesLink).toHaveAttribute("href", /Cartografos_Reglamento_Web\.pdf/);
  await expect(officialRulesLink).toHaveAttribute("target", "_blank");

  await page.getByRole("link", { name: "Reglas clave", exact: true }).click();
  await expect(page.locator("#reglas-clave")).toHaveJSProperty("open", true);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".rules-topbar")).toBeHidden();
  await expect(page.locator(".rules-toc")).toBeHidden();
});
