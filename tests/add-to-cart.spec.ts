import { test } from "./model/fixtures/basePage";
import { expect } from "@playwright/test";

test('adds an item to cart', async ({ homePage, cartPage }) => {
  await homePage.goto();

  // Capture the first product name to assert it appears in the cart
  const productNameLocator = homePage.firstProductNameLocator();
  const productName = (await productNameLocator.innerText()).trim();

  // Click the first "Add to cart" button
  await homePage.clickAddToCartAt(0);

  // Verify cart modal appears with expected text
  const modal = homePage.cartModal();
  await expect(modal).toBeVisible();
  await expect(modal).toContainText('Your product has been added to cart.');

  // Click "View Cart" from the modal and assert we arrive on /view_cart
  await homePage.clickViewCartFromModal();

  // Use CartPage fixture to interact with the cart page
  await cartPage.page.waitForLoadState('networkidle');
  await expect(cartPage.page).toHaveURL(/\/view_cart$/);

  const table = cartPage.cartTable();
  await expect(table).toBeVisible();
  await expect(table).toContainText(productName);
});
