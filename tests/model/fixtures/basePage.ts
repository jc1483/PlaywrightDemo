import { test as base } from "@playwright/test";
import ProductsPage from "../pages/products.page";
import HomePage from "../pages/home.page";

// Extend basic test by providing a two new fixtures (our page object pages)
export const test = base.extend<{
  productsPage: ProductsPage;
  homePage: HomePage;
}>({
  // Define a fixture. Note that it can use built-in fixture "page"
  productsPage: async ({ page }, use) => {
    await use(new ProductsPage(page));
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
});