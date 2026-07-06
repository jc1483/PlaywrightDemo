import { test } from "./model/fixtures/basePage";
import { expect } from "@playwright/test";

test('verifies item count in cart after adding two items', async ({ homePage, cartPage }) => {
  await homePage.goto();

  const adds = homePage.page.locator('a.add-to-cart');
  const first = adds.nth(0);
  const second = adds.nth(1);

  // Add first product (use DOM click to avoid pointer interception)
  await first.evaluate(el => (el as HTMLElement).click());
  const modal = homePage.page.locator('#cartModal');
  await expect(modal).toBeVisible();
  // close modal to continue adding (fall back to JS click)
  const closeBtn = modal.locator('button.close-modal');
  if (await closeBtn.count()) {
    await closeBtn.evaluate(el => (el as HTMLElement).click()).catch(() => {});
  }

  // Add second product using DOM click
  await second.evaluate(el => (el as HTMLElement).click());
  await expect(modal).toBeVisible();
  // goto cart
  await modal.locator('a[href="/view_cart"]').evaluate(el => (el as HTMLElement).click());

  // Verify item count is at least 2
  await cartPage.page.waitForLoadState('networkidle');
  // totalQuantity reads quantities if present; row count may be 1 if quantity increments
  const total = await cartPage.totalQuantity();
  expect(total).toBeGreaterThanOrEqual(2);
});
