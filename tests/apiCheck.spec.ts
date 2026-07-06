import { expect, test } from "@playwright/test";

test('should list products', async ({ request }) => {
  const products = await request.get(process.env.PRODUCTLISTENDPOINT!);
  expect(products.ok()).toBeTruthy();
  const productsJson = await products.json();
  expect(productsJson).toHaveProperty('products');
  expect(productsJson.products.length).toBeGreaterThan(0);
});