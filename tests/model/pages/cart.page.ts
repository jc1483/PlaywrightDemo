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

  // Number of items in the cart (rows in the cart table). Returns 0 if cart empty.
  public async itemCount(): Promise<number> {
    // if the table with id cart_info_table exists, use its rows; otherwise return 0
    const table = this.page.locator('#cart_info_table');
    if (await table.count() === 0 || !(await table.isVisible())) {
      // fallback: any table on the page
      const anyTable = this.page.locator('table tbody tr');
      return await anyTable.count();
    }
    const rows = table.locator('tbody tr');
    return await rows.count();
  }

  // Remove an item by product id (uses site convention: anchor.cart_quantity_delete[data-product-id])
  public async removeItemByProductId(productId: string): Promise<void> {
    const deleteLink = this.page.locator(`a.cart_quantity_delete[data-product-id="${productId}"]`).first();
    await deleteLink.click();
    // wait for the product row to be removed from DOM (id 'product-<id>')
    const id = `#product-${productId}`;
    await this.page.waitForSelector(id, { state: 'detached' });
  }

  // Remove first matching item by product name
  public async removeItemByName(name: string): Promise<void> {
    const rows = this.page.locator('table tbody tr');
    const count = await rows.count();
    for (let i = 0; i < count; i++) {
      const row = rows.nth(i);
      const text = await row.innerText();
      if (text.includes(name)) {
        const deleteLink = row.locator('a.cart_quantity_delete').first();
        if (await deleteLink.count() > 0) {
          const dataProductId = await deleteLink.getAttribute('data-product-id');
          await deleteLink.click();
          if (dataProductId) {
            await this.page.waitForSelector(`#product-${dataProductId}`, { state: 'detached' });
          } else {
            // fallback: wait for the row to be detached
            await row.waitFor({ state: 'detached' });
          }
        }
        return;
      }
    }
    throw new Error(`Product with name containing '${name}' not found in cart`);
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

  // Sum quantities in the cart. Attempts to read quantity inputs or known cells; falls back to parsing numbers from row text.
  public async totalQuantity(): Promise<number> {
    const rows = this.page.locator('table tbody tr');
    const count = await rows.count();
    let total = 0;
    for (let i = 0; i < count; i++) {
      const row = rows.nth(i);
      // Attempt to find an input with the quantity value
      const input = row.locator('input[type="number"], input[type="text"], input.quantity, input.cart_quantity_input');
      if (await input.count()) {
        try {
          const val = await input.first().inputValue();
          const n = parseInt(val || '0', 10);
          if (!Number.isNaN(n)) { total += n; continue; }
        } catch {}
      }
      // Attempt to find a quantity cell
      const qCell = row.locator('.cart_quantity');
      if (await qCell.count()) {
        const txt = (await qCell.first().innerText()).trim();
        const m = txt.match(/\d+/);
        if (m) { total += parseInt(m[0], 10); continue; }
      }
      // Fallback: parse any small integer in the row text
      const text = await row.innerText();
      const m2 = text.match(/\b(\d+)\b/);
      if (m2) total += parseInt(m2[1], 10);
    }
    return total;
  }
}
