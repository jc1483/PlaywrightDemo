import { test } from "./model/fixtures/basePage";
import { expect } from "@playwright/test";

test('removes an item from cart', async ({ homePage, cartPage }) => {
  await homePage.goto();

  // Capture first product name
  const productNameLocator = homePage.page.locator('div.productinfo p').first();
  const productName = (await productNameLocator.innerText()).trim();

  // Add the product to cart
  const add = homePage.page.locator('a.add-to-cart').first();
  await add.click();

  // Wait for modal and then click View Cart
  const modal = homePage.page.locator('#cartModal');
  await expect(modal).toBeVisible();
  await modal.locator('a[href="/view_cart"]').click();

  // Ensure cart has the product
  // wait for either the cart table or the empty cart indicator
  await cartPage.page.waitForSelector('#cart_info_table, #empty_cart', { timeout: 10000 });
  // if cart empty, test should fail early
  const tableVisible = (await cartPage.cartTable().count()) > 0;
  await expect(cartPage.cartTable()).toBeVisible();
  await expect(cartPage.cartTable()).toContainText(productName);

  const before = await cartPage.itemCount();
  // Remove by name
  await cartPage.removeItemByName(productName);

  // After removal, item count should be one less (or zero)
  const after = await cartPage.itemCount();
  expect(after).toBeLessThanOrEqual(Math.max(0, before - 1));
});
