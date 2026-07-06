import { test } from "./model/fixtures/basePage";
import { expect } from "@playwright/test";

test('adds an item to cart', async ({ homePage, cartPage }) => {
  await homePage.goto();

  // Capture the first product name to assert it appears in the cart
  const productNameLocator = homePage.page.locator('div.productinfo p').first();
  const productName = (await productNameLocator.innerText()).trim();

  // Click the first "Add to cart" button
  const add = homePage.page.locator('a.add-to-cart').first();
  await add.click();

  // Verify cart modal appears with expected text
  const modal = homePage.page.locator('#cartModal');
  await expect(modal).toBeVisible();
  await expect(modal).toContainText('Your product has been added to cart.');

  // Click "View Cart" from the modal and assert we arrive on /view_cart
  await modal.locator('a[href="/view_cart"]').click();

  // Use CartPage fixture to interact with the cart page
  await cartPage.page.waitForLoadState('networkidle');
  await expect(cartPage.page).toHaveURL(/\/view_cart$/);

  const table = cartPage.cartTable();
  await expect(table).toBeVisible();
  await expect(table).toContainText(productName);
});
