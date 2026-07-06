import { expect } from '@playwright/test';
import { test } from './model/fixtures/basePage';

// Verifies brand consistency between products page, products API, and brands API
test('brandlist API matches brands on products page and productlist', async ({ productsPage, request }) => {
  await productsPage.goto();

  // normalize helper
  const normalize = (s: string) => (s || '').replace(/\u00A0/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();

  // Extract brands listed in the page sidebar
  const brandAnchors = productsPage.page.locator('.brands-name ul li a');
  const brandCount = await brandAnchors.count();
  const pageBrands = new Set<string>();
  for (let i = 0; i < brandCount; i++) {
    let text = (await brandAnchors.nth(i).innerText()) || '';
    // remove numeric counts like (6)
    text = text.replace(/\(\d+\)/g, '').trim();
    if (text) pageBrands.add(normalize(text));
  }

  // Call brands API
  const bRes = await request.get(process.env.BRANDLISTENDPOINT!);
  expect(bRes.ok()).toBeTruthy();
  const bJson = await bRes.json();

  // Extract brand names from brands API response (flexible)
  let apiBrandsArr: string[] = [];
  if (Array.isArray(bJson)) {
    apiBrandsArr = bJson.map((b: any) => (typeof b === 'string' ? b : b.brand || b.name || b.title)).filter(Boolean);
  } else if (Array.isArray(bJson.brands)) {
    apiBrandsArr = bJson.brands.map((b: any) => (typeof b === 'string' ? b : b.brand || b.name || b.title)).filter(Boolean);
  } else if (Array.isArray(bJson.data)) {
    apiBrandsArr = bJson.data.map((b: any) => (typeof b === 'string' ? b : b.brand || b.name || b.title)).filter(Boolean);
  } else if (bJson.brand_list && Array.isArray(bJson.brand_list)) {
    apiBrandsArr = bJson.brand_list.map((b: any) => (typeof b === 'string' ? b : b.brand || b.name)).filter(Boolean);
  } else {
    // try to find first array-valued property
    for (const k of Object.keys(bJson)) {
      if (Array.isArray((bJson as any)[k])) {
        apiBrandsArr = (bJson as any)[k].map((b: any) => (typeof b === 'string' ? b : b.brand || b.name)).filter(Boolean);
        break;
      }
    }
  }

  const apiBrands = new Set(apiBrandsArr.map(normalize));
  expect(apiBrands.size).toBeGreaterThan(0);

  // Call products API and collect brands per product
  const pRes = await request.get(process.env.PRODUCTLISTENDPOINT!);
  expect(pRes.ok()).toBeTruthy();
  const pJson = await pRes.json();
  const products = Array.isArray(pJson) ? pJson : (pJson.products || pJson.data || []);
  const productBrands = new Set<string>();
  for (const p of products) {
    const b = p.brand || p.Brand || p.name || null;
    if (b) productBrands.add(normalize(b));
  }

  // Assertions
  // 1) brands API should not contain brands that are absent from products API
  for (const b of apiBrands) {
    expect(productBrands.has(b), `brands API contains '${b}' which is not present in products API`).toBeTruthy();
  }

  // 2) every product's brand should appear in brands API
  for (const b of productBrands) {
    expect(apiBrands.has(b), `product brand '${b}' missing from brands API`).toBeTruthy();
  }

  // 3) brands API brands should appear on the products page (sidebar)
  for (const b of apiBrands) {
    expect(pageBrands.has(b), `brands API brand '${b}' not present on products page sidebar`).toBeTruthy();
  }

  // 4) optionally, page brands should be subset of api brands
  for (const b of pageBrands) {
    expect(apiBrands.has(b), `products page brand '${b}' missing from brands API`).toBeTruthy();
  }
});
