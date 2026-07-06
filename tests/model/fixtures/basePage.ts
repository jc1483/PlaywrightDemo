import { test as base } from "@playwright/test";
import AddProductPage from "../pages/addProduct.page";
import ProductsPage from "../pages/products.page";

// Extend basic test by providing a two new fixtures (our page object pages)
export const test = base.extend<{
  addProductPage: AddProductPage;
  productsPage: ProductsPage;
}>({
  // Define a fixture. Note that it can use built-in fixture "page"
  addProductPage: async ({ page }, use) => {
    await use(new AddProductPage(page));
  },
productsPage: async ({ page }, use) => {
    await use(new ProductsPage(page));
  },
});