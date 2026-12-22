# simonmcguirk.com

My personal portfolio and technical journal, focused on native iOS
development, Swift, SwiftUI and my journey towards becoming an Apple
platform engineer.

The site includes four pages: Home, Journal, Projects and About.
Projects and Journal will feature applications and articles as they
become ready to publish.

## Technology stack

- Semantic HTML for page structure and content.
- CSS for shared styling, responsive layouts and system appearance.
- Vanilla JavaScript for the appearance selector and saved preferences.
- Git and GitHub for source control and collaboration.
- Node.js and npm for development tooling.
- `http-server` for local previews and the managed test server.
- Playwright Test with TypeScript for automated Chromium and WebKit tests.

The production website is static and requires only the HTML, CSS and
JavaScript assets. The npm dependencies are development-only, and the
site requires no build step or server-side runtime.

## Getting started

### Prerequisites

- Git
- A modern web browser
- A supported Node.js release (22, 24 or 26) and npm

### Running locally

1. Clone the repository:

   ```bash
   git clone https://github.com/simonmcguirk/personal-portfolio.git
   ```

2. Navigate to the project directory:

   ```bash
   cd personal-portfolio
   ```

3. Install the development dependencies from the lockfile:

   ```bash
   npm ci
   ```

4. Start the local HTTP server:

   ```bash
   npm start
   ```

5. Visit [http://127.0.0.1:8080](http://127.0.0.1:8080) in your browser.
   Stop the server with Ctrl+C when finished.

Use the HTTP server when testing appearance. A manual Light or Dark
selection is stored in session storage for the site's origin and
current browser tab session. Use the same host and port throughout
testing, since direct file URLs and different origins may have separate
or unavailable storage.

## Development

- Edit the four HTML pages to update their content.
- Keep navigation and appearance markup consistent across all pages,
  with `aria-current="page"` identifying the active navigation link.
- Use `css/styles.css` for shared styles and design tokens.
- Use `js/appearance.js` for appearance preference handling.
- Keep the stylesheet and appearance script version parameters in sync
  across the four pages when updating their shared appearance logic.
- Follow the [design system](docs/design-system.md).

All page links and asset paths are relative, so the site can be served
by any static web host, including from a subdirectory.

## Automated testing

Install the Playwright browser binaries after installing or updating
the development dependencies:

```bash
npx playwright install chromium webkit
```

Run the complete suite in both browsers:

```bash
npm test
```

Playwright starts and stops the local test server on port 4173
automatically. The development preview can run independently on port
8080.

To run a single browser project or view the HTML report:

```bash
npm test -- --project=webkit
npm run test:report
```

The tests in `tests/appearance.spec.ts` verify the computed palette,
system appearance changes, manual session preferences, independent tabs,
navigation, reload and history. Explicit `light only` and `dark only`
colour schemes guard against automatic browser recolouring.

The tests in `tests/navigation.spec.ts` verify page navigation and titles,
active navigation links, responsive header alignment, mobile touch target
sizes, keyboard interaction and navigation without JavaScript.

The HTML report is generated in `playwright-report/`. Failure traces and
screenshots are saved in `test-results/`. Both directories are ignored by
Git.

## Manual verification

Before a release, complete the following checks alongside the automated
suite:

- In Safari with Adaptive Dark Mode enabled, select Dark, navigate to
  another page, switch to Light and navigate again. Confirm the actual
  rendered page retains the authored background and text colours.
- Review the website in installed Safari and on physical mobile devices.
  Playwright uses its own patched WebKit build.
- Navigate with a keyboard (Option+Tab for links with Safari's default
  macOS settings), activate the skip link and navigation links, and
  operate the appearance selector using Space and the arrow keys.
  Check visible focus throughout. Playwright WebKit lost the distinct
  focus outline immediately after native radio arrow-key selection in
  local testing; focus, selection and keyboard entry remained functional.
  Verify this behaviour in Safari as part of the accessibility review.
- Inspect layouts with increased text size and browser zoom, and with
  reduced motion enabled. Review text and focus indicator contrast.
- Test with a screen reader, including VoiceOver on Apple platforms.

The site targets WCAG 2.2 AA. Automated and manual checks support that
target, and a complete accessibility audit requires further verification.

Safari Adaptive Dark Mode may transform rendered colours while leaving
the computed CSS values intact. The visual Safari check complements
the automated colour assertions.
[WebKit's Adaptive Dark Mode documentation](https://webkit.org/blog/18541/introducing-adaptive-dark-mode/)
explains how the explicit colour-scheme declaration protects the authored
appearance.
