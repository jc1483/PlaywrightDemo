import { Page } from "@playwright/test";

export type VisibleProduct = {
  id: string;
  name: string;
};

export default class ProductsPage {
  page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // I like to add a goto method into each page I create
  public async goto() {
    await this.page.goto("https://www.automationexercise.com/products");
  }

  // Return visible products on the page as array of { id, name }
  public async getVisibleProducts(): Promise<VisibleProduct[]> {
    // Add-to-cart anchors have data-product-id and the product name is in div.productinfo p
    const anchors = this.page.locator('a.add-to-cart');
    const count = await anchors.count();
    const out: VisibleProduct[] = [];
    for (let i = 0; i < count; i++) {
      const anchor = anchors.nth(i);
      const id = (await anchor.getAttribute('data-product-id')) || '';
      // Try to find the nearest product name: navigate to the ancestor .product-image-wrapper and find .productinfo p
      const productInfo = anchor.locator('xpath=ancestor::div[contains(@class, "product-image-wrapper")]//div[contains(@class, "productinfo")]/p');
      let name = '';
      if (await productInfo.count() > 0) {
        name = (await productInfo.first().innerText()).trim();
      } else {
        // fallback: look for productinfo p by index
        const alt = this.page.locator('div.productinfo p').nth(i);
        if (await alt.count() > 0) name = (await alt.innerText()).trim();
      }
      out.push({ id, name });
    }
    return out;
  }
}
