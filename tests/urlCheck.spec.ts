import { test } from "./model/fixtures/basePage";
import { expect, Page } from "@playwright/test";

test("basic test", async ({
  homePage,
  productsPage,
}) => {
  await homePage.goto();
  await expect(homePage.page).toHaveURL(process.env.HOMEPAGEURL!);
  await productsPage.goto();
  await expect(productsPage.page).toHaveURL(process.env.PRODUCTSPAGEURL!);
});