# PlaywrightDemo

A small demo project that exercises Playwright Test (TypeScript) against https://www.automationexercise.com/ with example UI and API tests. Useful as a learning repository and CI demonstration.

## Overview of tests
This repository contains a mix of UI and API tests that demonstrate common end-to-end and API testing patterns.

Tests (high-level):
- tests/ui-register-login-only.spec.ts — Full UI flow: Signup (initial signup + account details), logout, login, delete account. Uses LoginPage helpers and randomized test data.
- tests/add-to-cart.spec.ts — Adds the first visible product to cart, verifies the cart modal and that the product appears on the cart page.
- tests/remove-item.spec.ts — Adds an item then removes it from the cart and verifies counts adjust.
- tests/verify-item-count.spec.ts — Adds two products (via modal) and verifies total quantity in cart is >= 2.
- tests/search-product.spec.ts — Compares UI search results to the SEARCHPRODUCTENDPOINT API for consistency.
- tests/brands-api.spec.ts — Verifies brands listed on the products page match the brands API and product list API.
- tests/products-api-sync.spec.ts — Ensures products displayed on the products page are present in the products API.
- tests/apiCheck.spec.ts — Basic API smoke test (lists products).
- tests/api-post-products-405.spec.ts — Validates that POST to product list returns 405 (may depend on environment/server behavior).
- tests/api-put-brands-405.spec.ts — Validates that PUT to brands list returns 405 (may depend on environment/server behavior).

> Note: Two API tests (POST/PUT 405 checks) may fail depending on the target environment. They were failing locally with 200 and are unrelated to UI refactors — adjust or skip them in CI if needed.

## Page Objects and helpers
To centralize selectors and page behaviors, several page object classes and helpers were added or updated under `tests/model`:

- tests/model/pages/home.page.ts
  - goto()
  - signupLoginLink(): Locator
  - addToCartAnchors(): Locator
  - clickAddToCartAt(index)
  - firstProductNameLocator(): Locator
  - cartModal(), cartModalCloseButton(), clickViewCartFromModal()
  - logout()
  - headerNav(): Locator

- tests/model/pages/products.page.ts
  - goto()
  - searchInput(), submitSearchButton(), search(productName)
  - brandAnchors(): Locator
  - getVisibleProducts(): Promise<{id,name}[]>

- tests/model/pages/login.page.ts
  - goto()
  - signupNameInput(), signupEmailInput(), signupButton()
  - uiSignup(name,email)
  - fillAccountDetails(details) — parameterized function to fill account details (password, firstName, lastName, address, city, state, zipcode, mobile_number, countryLabel)
  - countrySelect(), createAccountButton(), newUserSignupHeading(), accountCreatedLocator(), continueAfterAccountCreated()
  - uiLogin(email,password)
  - onSignupForm(), onLoginForm()
  - isLoggedIn(), deleteAccount(), accountDeletedHeading(), continueButton()

- tests/model/pages/cart.page.ts (existing)
  - goto(), cartTable(), itemCount(), removeItemByProductId(), removeItemByName(), hasProduct(), getProductRowsText(), totalQuantity()

- tests/model/helpers.ts (new)
  - uniqueEmail(prefix)
  - randomText(length)
  - randomNum(length)

These page objects remove hardcoded locators from tests and provide reusable methods for common interactions.

## Running tests
Prerequisites: Node.js (recommended LTS)

Install dependencies and Playwright browsers:
- npm install
- npx playwright install

Run full suite:
- npx playwright test

Run a single spec:
- npx playwright test tests/ui-register-login-only.spec.ts

Run a test by title (grep):
- npx playwright test -g "basic test"

Run tests for a specific project/browser:
- npx playwright test --project=chromium

Notes for local runs:
- Environment variables are loaded from `env/.env.<ENV>` with `ENV` defaulting to `local` in CI. Example: set `$env:ENV='local'` on PowerShell before running tests.

## Design notes
- Page Object Model (POM) pattern used: page classes live under `tests/model/pages` and each exposes locators and interaction helpers.
- Fixtures: tests import a custom `test` from `tests/model/fixtures/basePage.ts` to get typed fixtures like `homePage`, `loginPage`, `cartPage`, etc.
- Randomized helpers: `randomText`/`randomNum` and `uniqueEmail` produce unique test data for UI signup flows.
- Tests are written to be resilient: many interactions use best-effort clicks/selects with .catch() fallbacks and locator checks.

## Contribution & next steps
- Consider adjusting or relaxing the two API tests that expect 405 responses if the target server behavior differs.
- Remove the temporary `commitmsg.txt` file (currently committed) if desired.
- If adding new pages, expose locators and a `goto()` helper and keep tests referencing the page methods rather than raw locators.

If you'd like, push the changes to remote and/or update CI to skip failing API tests. Contributions welcome.
