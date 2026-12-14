# Changelog

All notable changes to ToolsTrek are documented in this file. The in-app
[changelog](https://toolstrek.vercel.app/changelog) is the canonical, filterable
release history, and its data lives in [`lib/changelogData.js`](./lib/changelogData.js).

This project follows [Semantic Versioning](https://semver.org/) and the
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format.

## [3.1.0] - 2026-12-14

### Added

- **CSS Clip Path Generator** (`/tools/css-clip-path-generator`) — build responsive
  polygon masks with draggable points, use native circle, ellipse and inset controls,
  edit SVG paths, preview sample or local images, save shapes in the browser, share
  editor settings, and export CSS, Tailwind or SVG.
- **GitHub Worth Calculator** (`/tools/github-worth`) — create a playful estimate from
  public followers, repository stars and contributions, inspect a 12-month contribution
  graph, convert the USD estimate with reference rates, and export a customized PNG card.
- Unit coverage for the GitHub worth formula and end-to-end coverage for live profile
  conversion, currency switching, responsive layout and card export.

### Changed

- Added a shared support modal provider and an in-page support banner on tool routes.
  Header and mobile support actions now open the same dialog.
- Added GitHub avatar support to the Next.js image configuration and best-effort rate
  limiting to the GitHub Worth lookup and currency-rate API routes.
- Updated the README, FAQ content, sitemap update date, structured data and package
  version for the 229-tool catalog.

### Privacy

- GitHub Worth requests only public GitHub data and does not require a token, sign-in,
  private repositories or private contribution activity. Currency conversion uses the
  latest available Frankfurter reference rates.

## [3.0.1] - 2026-12-13

### Security

- Added shared server-side URL fetching that permits HTTP and HTTPS only, rejects
  private and reserved destinations, pins validated DNS addresses, rechecks redirects,
  and limits hops, request time and response size.
- Added best-effort per-process API rate limits, safer client-facing errors, and
  baseline security headers with a Report-Only Content Security Policy.

### Changed

- Moved tool-page SEO metadata into the catalog registry and added shared
  `SoftwareApplication` and `BreadcrumbList` structured data.
- Deferred export-only PDF and image libraries and added an opt-in bundle analyzer.
- Added privacy-limited tool analytics for page opens, selected completed actions,
  export clicks and client errors.

## [3.0.0] - 2026-12-07

### Added

- CSS Unit Converter, GraphQL Formatter, Internet Speed Test, Subnet Calculator and
  White Noise Generator.
- A rebuilt changelog with catalog snapshots, release statistics, category filters and
  links to every added tool.

### Changed

- Refreshed the README catalog, FAQs and Privacy Policy for the current 227-tool
  catalog and network behavior.

---

For releases before 3.0.0, see the complete history in
[`lib/changelogData.js`](./lib/changelogData.js) or the
[in-app changelog](https://toolstrek.vercel.app/changelog).
