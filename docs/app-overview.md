# App Overview

Status: Current baseline
Phase: Foundation
Related docs: docs/README.md

## What The App Is

`boardgame-library` is a static web app for browsing and choosing games from a personal BoardGameGeek collection export.

The app is designed for real table-side use: it helps narrow a collection quickly, surface good candidates for the current group, and pick a game without relying on live API calls at runtime.

## Product Goal

The product goal is to make a personal board game collection easier to explore and easier to decide from.

The current experience focuses on:

- filtering the collection by practical play constraints
- surfacing fast recommendation shortcuts
- separating currently owned games from archived ones
- supporting both Spanish and English UI copy
- offering a random picker that respects the active filters

## Current State

Today the app is a self-contained frontend with locally generated data.

Core parts of the project:

- `index.html` provides the page structure, dialogs, and app shell
- `styles.css` defines the visual system and responsive layout
- `app.js` handles data loading, filtering, rendering, localization, dialogs, persistence, and random selection
- `data/` contains generated collection data and optional supporting files
- `scripts/build_data.py` transforms a BoardGameGeek collection CSV and reviewed translations into the runtime dataset

The current dataset model includes collection metadata plus per-game fields such as player counts, play time, weight, age guidance, ownership state, tags, ratings, enrichment fields like summaries, descriptions, mechanics, categories, and images, plus expansion relationship metadata when BGG enrichment is available.

## Current User-Facing Capabilities

- Search Explorar (Browse) and Archivo (Archive) by original and localized titles, categories and mechanics in either language, and notes. Search ignores case, accents, and extra spaces.
- Filter by exact player count in Browse, Archive, and Random. Choose 1–8 or enter a whole number above 8. The count is saved in shared URLs, and the best player count is a separate preference filter.
- See the base game's player range and which owned expansions support larger groups on game cards, in details, and in draw results.
- Switch between owned collection and archive views
- Sort Browse and Archive by name, rating, rank, weight, duration, effective maximum players, or acquisition date. Ascending shows the lowest values first, and descending shows the highest first. Missing values stay at the end. Ties use localized name, game ID, and collection entry ID. The shared URL saves the criterion and direction.
- Toggle gallery and list views
- Hide resolved expansions from top-level browsing while surfacing them within the base game detail
- Open Browse from Home with a shareable For two, Quick games, or Easy to teach filter. For two uses the catalog’s best player count. Each shortcut counts the same results as its Browse destination.
- See separate Home totals for owned boxes, base games, expansions, and Browse results. A grouped expansion counts as a box and appears within its base game. An expansion without a resolved base game can also appear in Browse.
- See up to six owned acquisitions with recorded dates on Home and open History scoped to the collection.
- Filter History by collection scope, year, and month. The URL saves the selection and the open game. The coverage count, titles, and charts follow the selected scope, and global statistics combine Collection and Archive. Charts load on entry to History. The filters and titles remain usable if the charts are unavailable.
- Open game guides directly from Home under Rules at hand. Each link shows the guide’s language. Add an entry for the base game to [the rules index](../data/rules-index.js) with the game ID, guide language, and a URL relative to `index.html`.
- Use recommendation shortcuts such as quick, duo, teaching-friendly, and heavy
- Open a detail dialog for each game
- See a title's initials in the reserved cover area when the image is missing or fails to load.
- Draw one to five distinct games at random from the filtered Browse or Archive results, up to the number available. When enough eligible games are available outside the recent draws for the same filters and collection, the draw uses that pool. Vetoes apply even when the draw needs to reuse recent games. Expansions with unresolved dependencies stay visible for reference and are excluded from draws and replacements.
- When Browse or the Random review has no games, remove one filter using a suggestion that shows how many games it would recover. Up to two suggestions appear, with changes that keep the time limit first. The exact player count and collection stay the same. If one change can’t help, open the filters to edit them. Browser Back restores the previous filters.
- On mobile, Random opens with a compact menu and puts the current question first. Review or edit the answers before drawing. Focus moves to the first result, and recent draws can be expanded below the results. Discard and replace a single game while keeping the other results, or remove a veto to make that game eligible again.
- On mobile, Browse and Archive filters open in a dialog with a live result count. Changes apply as you make them. Use **See N games**, **Close**, or **Escape** to return to the results with focus on **Filters**.
- Switch UI language between Spanish and English
- Save UI preferences in the browser

## Data Flow

The runtime app reads local generated data instead of depending on live BoardGameGeek requests in the browser.

The current flow is:

1. Export collection data from BoardGameGeek as CSV.
2. Run `scripts/build_data.py`.
3. Generate `data/games.json` for normal static hosting.
4. Generate `data/games-data.js` for direct `file://` usage.
5. Optionally enrich data with BoardGameGeek metadata and optionally download images locally.
6. Export pending Spanish translation work for Codex or another assistant, review it in `data/translations.json`, then rebuild.

## Deployment Model

The app is intended to remain easy to host and easy to open.

Current supported usage patterns:

- direct local usage by opening `index.html`
- deployment to any static hosting provider

No backend service is required for the current product.

## Current Constraints And Limitations

- No backend, server-side storage, or authenticated user model
- No live sync with BoardGameGeek at runtime
- Data quality depends on the exported CSV and optional enrichment step
- Expansion grouping depends on BGG metadata and currently degrades gracefully when that metadata is unavailable
- Title curation such as name overrides is handled during data preparation and baked into the generated dataset
- The app is oriented around a single personal collection rather than multiple users or shared libraries
- Current product behavior is driven by generated local files, so data refresh is a manual workflow

## Why This Baseline Matters

This overview defines the product baseline that future specs should build on.

New initiative specs should assume this app is currently:

- a static collection browser
- optimized for choosing games quickly
- powered by generated local data
- intentionally lightweight in infrastructure and deployment
