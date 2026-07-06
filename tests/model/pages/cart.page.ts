import { Page, Locator } from "@playwright/test";

export default class CartPage {
  page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // Navigate directly to the cart page
  public async goto() {
    await this.page.goto("https://www.automationexercise.com/view_cart");
  }

  // Returns the first table on the cart page (if present)
  public cartTable(): Locator {
    return this.page.locator('table').first();
  }

  // Check whether any cart row contains the provided text
  public async hasProduct(name: string): Promise<boolean> {
    const rows = this.page.locator('table tbody tr');
    const count = await rows.count();
    for (let i = 0; i < count; i++) {
      const text = await rows.nth(i).innerText();
      if (text.includes(name)) return true;
    }
    return false;
  }

  // Return the raw text for each cart row (useful for assertions)
  public async getProductRowsText(): Promise<string[]> {
    const rows = this.page.locator('table tbody tr');
    const count = await rows.count();
    const out: string[] = [];
    for (let i = 0; i < count; i++) {
      out.push((await rows.nth(i).innerText()).trim());
    }
    return out;
  }
}
