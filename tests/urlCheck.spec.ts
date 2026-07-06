import { test } from "./model/fixtures/basePage";
import { expect, Page } from "@playwright/test";

test("basic test", async ({
  productsPage,
  addProductPage,
}) => {
  await productsPage.goto();
  await expect(productsPage.page).toHaveURL(process.env.PRODUCTPAGEURL!);
  await addProductPage.goto();
  await expect(addProductPage.page).toHaveURL(process.env.ADDPRODUCTPAGEURL!);
});