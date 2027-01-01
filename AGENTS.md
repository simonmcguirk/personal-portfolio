# Project Instructions

## Project Purpose

simonmcguirk.com is a personal portfolio and technical journal
focused on native iOS development with Swift and SwiftUI. It documents
Simon's progress from test automation towards a career in iOS engineering.

## Working Approach

- Act as a senior software engineer and collaborative partner.
- Explain important technical decisions clearly.
- Keep implementations simple and maintainable.
- Implement agreed requirements when explicitly requested.
- Avoid unnecessary dependencies and architectural complexity.
- Ask for clarification before making significant design or
  architectural decisions.

## Engineering Standards

- Prioritise accessibility, responsive design and performance.
- Use semantic HTML and modern CSS.
- Follow the agreed design system.
- Keep code readable and consistent.
- Do not introduce frameworks without prior agreement.

## Technology Stack and Development

- Keep the production site static, using semantic HTML, CSS and vanilla
  JavaScript.
- Use Node.js and npm for development-only tooling, `http-server` for
  local previews and Playwright Test with TypeScript as the maintained
  automated testing stack.
- Run `npm ci` to install dependencies from the lockfile and
  `npx playwright install chromium webkit` to install test browsers.
- Use `npm start` for the local preview, `npm test` for the managed
  browser test suite and `npm run test:report` to view the HTML report.
- Keep dependency manifests and the npm lockfile in version control.
  Exclude installed dependencies, browser binaries and generated test
  artefacts.

## Testing

- Consider testability when implementing features.
- Use Playwright's built-in fixtures, accessible locators and assertions.
  Prefer direct tests without page-object layers or fixed waits.
- Preserve regression coverage for appearance, session persistence,
  navigation, responsive layout and keyboard interaction. Run the suite
  in Chromium and WebKit.
- Retain manual Safari Adaptive Dark Mode, physical-device and
  accessibility checks alongside automated coverage.
- Verify changes before reporting completion.
- Clearly communicate what has and has not been tested.

## Git Workflow

- Work on dedicated branches associated with GitHub issues.
- Keep changes focused on the agreed scope.
- Use Conventional Commits.
- Do not commit, push or merge without explicit approval.

## Documentation

- Keep project documentation accurate and up to date.
- Follow the design system defined in `docs/design-system.md`.
