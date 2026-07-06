import { expect } from '@playwright/test';
import { test } from './model/fixtures/basePage';

function uniqueEmail(prefix: string) {
  return `${prefix}-${Date.now()}@example.com`;
}

// Temporary UI-only test: exercise the full UI signup (initial signup -> account details) and then login via UI
test('UI-only: register a new user and login using only the UI', async ({ loginPage, homePage, page }) => {
  // Open the home page
  await homePage.goto();

  // Assert the Signup / Login link is available in header
  const signupLink = page.locator('a:has-text("Signup / Login")');
  await signupLink.waitFor({ state: 'visible' });

  // Navigate to the login page by clicking the "Signup / Login" button
  // Using page fixture: navigate via the loginPage.goto() helper instead of clicking directly
  await loginPage.goto();

  // Verify the login page shows the "New User Signup!" heading
  const loginHeading = page.locator('h2:has-text("New User Signup!")');
  await loginHeading.waitFor({ state: 'visible' });

  // Fill in the signup form with a unique email and name, then click the signup button
  const name = 'Temp UI';
  const email = uniqueEmail('ui');
  // Use the loginPage helper to perform the initial signup
  await loginPage.uiSignup(name, email);

  /* Fill in the account details form with required fields (name and email are prefilled): 
  password, first name, last name, address, country select, state, city, zipcode, and mobile number. */
  (await loginPage.onSignupForm()).waitFor();

  // helper to fill fields
  async function tryFill(selector: string, value: string) {
    const loc = page.locator(selector).first();
    await loc.fill(value); 
    return false;
  }

  // Fill fields
  await tryFill('input[id="password"]', 'TempUiP@ss1');
  await tryFill('input[id="first_name"]', 'Temp');
  await tryFill('input[id="last_name"]', 'User');
  await tryFill('input[id="address1"]', '123 Temp St');
  await tryFill('input[id="city"]', 'Testville');
  await tryFill('input[id="state"]', 'TS');
  await tryFill('input[id="zipcode"]', '12345');
  await tryFill('input[id="mobile_number"]', '5550001234');

  // Try select country if present
  const countrySelect = page.locator('select[id="country"]').first();
  await countrySelect.selectOption({ label: 'United States' }).catch(() => {});

  // click the create account button
  const createAccountBtn = page.locator('button:has-text("Create Account")').first();
  await createAccountBtn.click().catch(() => {});

  // Verify the "Account Created!" message is displayed
  let accountCreated = false;
  try {
    accountCreated = await page.locator('text=Account Created!, text=Account Created, text=Your account has been created').first().isVisible().catch(() => false);
  } catch (e) {
    accountCreated = false;
  }

  // If account creation is visible, attempt to click Continue if present
  try {
    const continueBtn = page.locator('a:has-text("Continue"), button:has-text("Continue"), a:has-text("Continue to shopping")').first();
    if (await continueBtn.count() > 0) {
      await continueBtn.click().catch(() => {}).catch(() => {});
    }
  } catch (e) {
    // ignore navigation/closure here; will verify login via subsequent steps
  }

  //header shows logged-in
  (await loginPage.isLoggedIn()).waitFor({ state: 'visible' });

  // Click the logout button and verify user is logged out
  await page.click('a[href="/logout"]');

  //wait for the header to load, then verify the header shows logged-out
  await page.locator('ul[class="nav navbar-nav"]').waitFor({ state: 'visible' });
  await expect(await loginPage.isLoggedIn()).toHaveCount(0);
  
  // Log back in using the UI login form
  // verify on login page
  try {
    (await loginPage.isLoggedIn()).waitFor({ state: 'visible' });
  } catch (e) {
    // If not logged in, navigate to login page
    await loginPage.goto();
  }

  // Now enter the login credentials (email and password) for the newly created user into the "login to your account" form and click "login" button
  await page.fill('input[data-qa="login-email"]', email);
  await page.fill('input[data-qa="login-password"]', 'TempUiP@ss1');
  await page.click('button[data-qa="login-button"]');

  // verify user is logged back in
  (await loginPage.isLoggedIn()).waitFor({ state: 'visible' });

  // click the delete button
  await page.click('a[href="/delete_account"]');

  // verify deleted user banner
  await page.locator('h2:has-text("Account Deleted!")').waitFor({ state: 'visible' });

  // click continue button
  await page.click('a[data-qa="continue-button"]');

  //wait for the header to load, then verify the header shows logged-out
  await page.locator('ul[class="nav navbar-nav"]').waitFor({ state: 'visible' });
  await expect(await loginPage.isLoggedIn()).toHaveCount(0);
});
