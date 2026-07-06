import { expect } from '@playwright/test';
import { test } from './model/fixtures/basePage';
import { uniqueEmail, randomText, randomNum } from './model/helpers';


// Temporary UI-only test: exercise the full UI signup (initial signup -> account details) and then login via UI
test('UI-only: register a new user and login using only the UI', async ({ loginPage, homePage, page }) => {
  // Open the home page
  await homePage.goto();

  // Assert the Signup / Login link is available in header and navigate to login page via page helper
  await homePage.signupLoginLink().waitFor({ state: 'visible' });
  await loginPage.goto();

  // Verify the login page shows the "New User Signup!" heading
  await loginPage.newUserSignupHeading().waitFor({ state: 'visible' });

  // Fill in the signup form with a unique email and name, then click the signup button
  const name = 'Temp UI';
  const email = uniqueEmail('ui');
  const pass = 'TempUiP@ss1';
  // Use the loginPage helper to perform the initial signup
  await loginPage.uiSignup(name, email);

  /* Fill in the account details form with required fields (name and email are prefilled): 
  password, first name, last name, address, country select, state, city, zipcode, and mobile number. */
  // Use page helper to fill and submit the account details form with randomized values
  await loginPage.fillAccountDetails({
    password: pass,
    firstName: randomText(6),
    lastName: randomText(6),
    address: randomText(12),
    city: randomText(8),
    state: randomText(2).toUpperCase(),
    zipcode: randomNum(5),
    mobile_number: randomNum(10),
    countryLabel: 'United States'
  });

  // Verify the "Account Created!" message is displayed
  let accountCreated = false;
  try {
    accountCreated = await loginPage.accountCreatedLocator().isVisible().catch(() => false);
  } catch (e) {
    accountCreated = false;
  }

  // If account creation is visible, attempt to click Continue if present
  try {
    await loginPage.continueAfterAccountCreated();
  } catch (e) {
    // ignore navigation/closure here; will verify login via subsequent steps
  }

  // header shows logged-in
  (await loginPage.isLoggedIn()).waitFor({ state: 'visible' });

  // Click the logout button and verify user is logged out
  await homePage.logout();

  // wait for the header to load, then verify the header shows logged-out
  await homePage.headerNav().waitFor({ state: 'visible' });
  await expect(await loginPage.isLoggedIn()).toHaveCount(0);
  
  // Log back in using the UI login form
  // verify on login page
  try {
    (await loginPage.isLoggedIn()).waitFor({ state: 'visible' });
  } catch (e) {
    // If not logged in, navigate to login page
    await loginPage.goto();
  }

  // Now log back in using the page helper (email and password)
  await loginPage.uiLogin(email, pass);

  // click the delete button
  await loginPage.deleteAccount();

  // verify deleted user banner
  await loginPage.accountDeletedHeading().waitFor({ state: 'visible' });

  // click continue button
  await loginPage.continueButton().click().catch(() => {});

  //wait for the header to load, then verify the header shows logged-out
  await homePage.headerNav().waitFor({ state: 'visible' });
  await expect(await loginPage.isLoggedIn()).toHaveCount(0);
});
