import { test } from "./model/fixtures/basePage";
import { expect, Page } from "@playwright/test";

const PRODUCTPAGEURL = process.env.PRODUCTPAGEURL!;
const ADDPRODUCTPAGEURL = process.env.ADDPRODUCTPAGEURL!;

test("basic test", async ({
  productsPage,
  addProductPage,
}) => {
  await productsPage.goto();
  await expect(productsPage.page).toHaveURL(PRODUCTPAGEURL);
  await addProductPage.goto();
  await expect(addProductPage.page).toHaveURL(ADDPRODUCTPAGEURL);
});