# Repository Guidelines

## Project Structure & Modules

ShopLedger is a Node.js/Express application. `server.js` configures the app and mounts API routes from `routes/`. Business logic is in `lib/` (orders, inventory, pricing, tax, ledger, and reports). The browser interface and static assets live in `public/`; `docs/architecture.svg` shows the architecture. `config.js` holds application defaults. `data/db.json` is the local JSON store and may contain operational data; avoid replacing it with test or sample content.

## Build, Run, and Test

- `npm install` installs the dependencies declared in `package-lock.json`.
- `npm start` runs the server at `http://localhost:3000` (or the port in `PORT`).
- `npm test` currently exits with “no test specified”; no automated test suite is configured.

There is no separate build or lint command. For changes to business logic, manually exercise the affected API or screen against a disposable copy of the JSON data rather than the working store.

## Coding Style & Naming

Use the existing CommonJS style (`require`, `module.exports`) and match nearby code: two-space indentation, semicolons, and single-quoted JavaScript strings. Use descriptive lower camelCase for variables and functions; route modules and library files use lowercase names such as `routes/orders.js` and `lib/inventory.js`. Keep HTTP handling in `routes/` and reusable domain logic in `lib/`.

## Testing Guidelines

No test framework, test directory, or coverage target is present. If adding tests, first introduce a test runner and document its command. Cover relevant success and error paths, especially calculations affecting prices, tax, inventory, and ledger balances. Do not run test scenarios against `data/db.json` unless the scenario is explicitly meant to change local data.

## Commits & Pull Requests

No Git history is available here to establish a commit-message convention. Use a short imperative subject (for example, `Fix invoice tax rounding`). A pull request should explain the user-visible change, list the affected routes or modules, note manual verification steps, and include screenshots for interface changes. Link related issues when applicable.

## Configuration & Data Safety

The app reads its port from `PORT`; defaults and shop settings are in `config.js`. Keep credentials and environment-specific secrets out of source control. Treat the JSON store as mutable application data and review any change to its format for compatibility with existing records.

