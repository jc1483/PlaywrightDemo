import { Page } from '@playwright/test';

export default class LoginPage {
  page: Page;
  constructor(page: Page) { this.page = page; }

  public async goto() {
    await this.page.goto('https://www.automationexercise.com/login', { waitUntil: 'domcontentloaded' });
  }

  public async uiSignup(name: string, email: string) {
    await this.page.fill('input[data-qa="signup-name"]', name);
    await this.page.fill('input[data-qa="signup-email"]', email);
    await this.page.click('button[data-qa="signup-button"]');
    (await this.isLoggedIn()).waitFor({ state: 'visible' }).catch(() => {});
  }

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

  public async isLoggedIn() {
    return this.page.locator('a:has-text("Logged in as")');
  }
}
