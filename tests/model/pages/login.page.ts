import { Page, Locator } from '@playwright/test';

export default class LoginPage {
  page: Page;
  constructor(page: Page) { this.page = page; }

    public async goto() {
    await this.page.goto('https://www.automationexercise.com/login', { waitUntil: 'domcontentloaded' });
  }

  public signupNameInput(): Locator { return this.page.locator('input[data-qa="signup-name"]'); }
  public signupEmailInput(): Locator { return this.page.locator('input[data-qa="signup-email"]'); }
  public signupButton(): Locator { return this.page.locator('button[data-qa="signup-button"]'); }

    public async uiSignup(name: string, email: string) {
    await this.signupNameInput().fill(name);
    await this.signupEmailInput().fill(email);
    await this.signupButton().click();
  }
n  /**
   * Fill and submit the account details form after the initial signup step.
   * Fields are optional except password which is required by the application, but the method
   * will only fill selectors when values are provided.
   */
  public async fillAccountDetails(details: {
    password: string;
    firstName?: string;
    lastName?: string;
    address?: string;
    city?: string;
    state?: string;
    zipcode?: string;
    mobile_number?: string;
    countryLabel?: string;
  }) {
    const form = await this.onSignupForm();
    await form.waitFor({ state: 'visible' }).catch(() => {});

        await this.page.fill('input[id="password"]', details.password).catch(() => {});
    if (details.firstName) await this.page.fill('input[id="first_name"]', details.firstName).catch(() => {});
    if (details.lastName) await this.page.fill('input[id="last_name"]', details.lastName).catch(() => {});
    if (details.address) await this.page.fill('input[id="address1"]', details.address).catch(() => {});
    if (details.city) await this.page.fill('input[id="city"]', details.city).catch(() => {});
    if (details.state) await this.page.fill('input[id="state"]', details.state).catch(() => {});
    if (details.zipcode) await this.page.fill('input[id="zipcode"]', details.zipcode).catch(() => {});
    if (details.mobile_number) await this.page.fill('input[id="mobile_number"]', details.mobile_number).catch(() => {});

    // Try to select country if available; many test pages default to United States.
    await this.countrySelect().selectOption({ label: details.countryLabel ?? 'United States' }).catch(() => {});

    // Submit the account creation form (best-effort)
    await this.createAccountButton().click().catch(() => {});
  }

  public countrySelect(): Locator { return this.page.locator('select[id="country"]'); }
  public createAccountButton(): Locator { return this.page.locator('button:has-text("Create Account")'); }

    public async uiLogin(email: string, password: string) {
    await this.page.fill('input[data-qa="login-email"]', email);
    await this.page.fill('input[data-qa="login-password"]', password);
    await this.page.click('button[data-qa="login-button"]');
    (await this.isLoggedIn()).waitFor({ state: 'visible' }).catch(() => {});
  }

      public async onSignupForm() {
    return this.page.locator('h2:has-text("Enter Account Information")');
  }

      public async onLoginForm() {
    return this.page.locator('h2:has-text("Login to your account")');
  }

      public newUserSignupHeading(): Locator { return this.page.locator('h2:has-text("New User Signup!")'); }
  public accountCreatedLocator(): Locator { return this.page.locator('text=Account Created!, text=Account Created, text=Your account has been created').first(); }
  public async continueAfterAccountCreated(): Promise<void> {
    const continueBtn = this.page.locator('a:has-text("Continue"), button:has-text("Continue"), a:has-text("Continue to shopping")').first();
    if (await continueBtn.count() > 0) await continueBtn.click().catch(() => {});
  }

      public async isLoggedIn() {
    return this.page.locator('a:has-text("Logged in as")');
  }

      public async deleteAccount(): Promise<void> {
    await this.page.click('a[href="/delete_account"]').catch(() => {});
  }

      public accountDeletedHeading(): Locator { return this.page.locator('h2:has-text("Account Deleted!")'); }
  public continueButton(): Locator { return this.page.locator('a[data-qa="continue-button"]'); }
}
