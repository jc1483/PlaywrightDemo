import { Page } from "@playwright/test";
export default class ProductsPage {
  page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // I like to add a goto method into each page I create
  public async goto() {
    await this.page.goto("https://www.automationexercise.com/products");
  }  
}