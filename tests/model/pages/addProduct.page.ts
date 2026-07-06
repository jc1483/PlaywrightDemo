import { Page } from "@playwright/test";
export default class AddProductsPage {
  page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // I like to add a goto method into each page I create
  public async goto() {
    await this.page.goto("https://commitquality.com/add-product");
  }  
}