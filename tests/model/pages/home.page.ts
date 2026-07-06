import { Page, Locator } from "@playwright/test";
export default class HomePage {
  page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // Navigate to home
  public async goto() {
    await this.page.goto("https://www.automationexercise.com/", { waitUntil: 'domcontentloaded' });
  }

  // Header: Signup / Login link
  public signupLoginLink(): Locator {
    return this.page.locator('a:has-text("Signup / Login")');
  }

  // Add-to-cart anchors
  public addToCartAnchors(): Locator {
    return this.page.locator('a.add-to-cart');
  }

  // Click the n'th add-to-cart anchor (0-based)
  public async clickAddToCartAt(index = 0) {
    const anchors = this.addToCartAnchors();
    await anchors.nth(index).evaluate(el => (el as HTMLElement).click());
  }

  // First product name locator
  public firstProductNameLocator(): Locator {
    return this.page.locator('div.productinfo p').first();
  }

  // Cart modal and helpers
  public cartModal(): Locator {
    return this.page.locator('#cartModal');
  }

  public cartModalCloseButton(): Locator {
    return this.cartModal().locator('button.close-modal');
  }

  public async clickViewCartFromModal() {
    const modal = this.cartModal();
    const view = modal.locator('a[href="/view_cart"]');
    if (await view.count() > 0) {
      await view.evaluate(el => (el as HTMLElement).click());
    } else {
      // fallback: try to click any link with view_cart
      await this.page.locator('a[href="/view_cart"]').first().evaluate(el => (el as HTMLElement).click()).catch(() => {});
    }
  }

  // Logout link
  public async logout() {
    await this.page.click('a[href="/logout"]').catch(() => {});
  }

  public headerNav(): Locator {
    return this.page.locator('ul[class="nav navbar-nav"]');
  }
}