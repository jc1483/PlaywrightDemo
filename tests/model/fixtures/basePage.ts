import { test as base } from "@playwright/test";
import ProductsPage from "../pages/products.page";
import HomePage from "../pages/home.page";
import CartPage from "../pages/cart.page";
import LoginPage from "../pages/login.page";

// Extend basic test by providing fixtures (our page object pages)
export const test = base.extend<{
  productsPage: ProductsPage;
  homePage: HomePage;
  cartPage: CartPage;
  loginPage: LoginPage;
}>({
  // Define a fixture. Note that it can use built-in fixture "page"
  productsPage: async ({ page }, use) => {
    await use(new ProductsPage(page));
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
});