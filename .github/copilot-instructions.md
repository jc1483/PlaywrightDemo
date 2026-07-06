Repository-specific Copilot instructions for PlaywrightDemo

Build / install
- Install dependencies: npm install
- Install Playwright browsers: npx playwright install

Test commands
- Run all tests: npx playwright test
- Run a single test file: npx playwright test tests/urlCheck.spec.ts
- Run tests by title (grep): npx playwright test -g "basic test"
- Run tests for a specific project (browser): npx playwright test --project=chromium
- Run a single test line with Playwright's runner (use test.only in code) or use -g to match the title

CI
- Azure pipeline runs:
  npm install
  npx playwright install
  npx playwright test
- Test artifacts (traces/videos) are saved to test-results/ and published by CI.

Linting / type checks
- No linter or test scripts are configured in package.json. TypeScript types are present (@types/node) but there's no tsc script.

High-level architecture
- Test runner: Playwright Test (TypeScript). Configuration: playwright.config.ts.
- Test directory: ./tests
- Page Object Model: tests/model/pages/*.page.ts — each page class exposes a goto() helper and wraps a Playwright Page instance.
- Fixtures: tests/model/fixtures/basePage.ts extends Playwright's test fixture and exports `test` with typed fixtures (homePage, productsPage). Tests import `test` from this fixture file.
- API tests use Playwright's `request` fixture (example: tests/apiCheck.spec.ts).
- Environment management: dotenv loads env files from env/.env.<ENV> (playwright.config.ts). Example env file: env/.env.local. CI sets ENV=local.
- Test artifacts: traces and per-test trace.zip files are saved under test-results/; configuration uses trace: 'on', video: 'retain-on-failure', screenshot: 'only-on-failure'.

Key conventions and patterns
- Page Object Pattern: create a class per page under tests/model/pages, include a public async goto() method. Tests call fixtures like homePage.goto().
- Fixture export pattern: tests import the custom `test` exported by tests/model/fixtures/basePage rather than @playwright/test directly to get typed page objects.
- Environment files: follow env/.env.<ENV> naming. Set ENV environment variable (e.g., ENV=local) before running to pick the right file. Azure pipeline sets ENV via script.
- Request-based API checks: use process.env.* endpoint variables (e.g., PRODUCTLISTENDPOINT) and Playwright's request fixture in API tests.
- CI behavior: playwright.config.ts respects process.env.CI — it forbids test.only, sets retries, and limits workers on CI.

Helpful paths and references
- Playwright config: playwright.config.ts
- Tests: tests/
- Page objects: tests/model/pages/
- Fixtures: tests/model/fixtures/basePage.ts
- Env files: env/.env.local (example)
- CI: azure-pipelines.yml
- Assistant resources: this repo contains Claude skill docs for Playwright under .claude/skills/playwright-cli/ — useful quick references for Playwright commands and patterns.

Notes for future Copilot sessions
- Use the custom fixture export (tests/model/fixtures/basePage.ts) as the canonical entry point for test-level context.
- Set ENV when running locally to load environment variables: on Windows PowerShell: $env:ENV='local'; npm run test (or run the commands above). In CI the pipeline sets ENV=local automatically.
- When adding new page objects, follow the existing class shape and add a goto() method so fixtures remain consistent.

Would you like help configuring an MCP server for Playwright (recommended for web test projects)?
