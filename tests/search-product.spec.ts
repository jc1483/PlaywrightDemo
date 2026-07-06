import { expect } from '@playwright/test';
import { test } from './model/fixtures/basePage';

// Search for a product by name using UI and the searchProduct API and compare results.
// Steps:
// 1. Pick a visible product name from the products page
// 2. Perform a UI search using the page's search input
// 3. Collect visible product ids/names from the UI search results
// 4. Query the SEARCHPRODUCTENDPOINT with a few payload shapes and compare API results to UI

test('product search: UI and search API return consistent results', async ({ productsPage, request }) => {
  // allow extra time for network/API probing
  test.slow();

  await productsPage.goto();

  // choose a product name visible on the page
  const visible = await productsPage.getVisibleProducts();
  expect(visible.length).toBeGreaterThan(0);
  const target = visible[0];
  const productName = target.name;

  // Perform UI search: type into #search_product and click #submit_search
  const searchInput = productsPage.page.locator('#search_product');
  const submitBtn = productsPage.page.locator('#submit_search');
  await searchInput.fill(productName);
  await Promise.all([
    productsPage.page.waitForNavigation({ waitUntil: 'networkidle' }).catch(() => {}),
    submitBtn.click().catch(() => {}),
  ]);

  // Collect visible products after UI search
  const results = await productsPage.getVisibleProducts();
  const uiIds = new Set(results.map(r => r.id).filter(Boolean));
  const uiNames = new Set(results.map(r => (r.name || '').trim().toLowerCase()));
  expect(uiIds.size + uiNames.size).toBeGreaterThan(0);

  // Probe SEARCHPRODUCTENDPOINT with several common patterns
  const endpoint = process.env.SEARCHPRODUCTENDPOINT!;
  const candidates = [
    { search_product: productName },
    { search: productName },
    { query: productName },
    { product_name: productName },
    { q: productName },
  ];

  let apiProducts: any[] | null = null;
  let used: any = null;

  // Use the known-working payload: form-encoded field 'search_product'
  const formRes = await request.post(endpoint, { form: { search_product: productName }, timeout: 10000 });
  expect(formRes && formRes.ok(), `Search API did not return 200 for productName '${productName}'`).toBeTruthy();
  const j = await formRes.json().catch(() => null);
  const p = Array.isArray(j) ? j : (j && (j.products || j.data || j.product || null));
  if (!Array.isArray(p) || p.length === 0) {
    throw new Error(`Search API at ${endpoint} did not return products for '${productName}' using form payload.`);
  }
  apiProducts = p;
  used = { method: 'POST', type: 'form', payload: { search_product: productName } };


  // Build sets from API
  const apiIds = new Set<string>();
  const apiNames = new Set<string>();
  for (const p of apiProducts) {
    if (p.id) apiIds.add(String(p.id));
    else if (p.product_id) apiIds.add(String(p.product_id));
    if (p.name) apiNames.add(String(p.name).trim().toLowerCase());
    if (p.product && p.product.name) apiNames.add(String(p.product.name).trim().toLowerCase());
  }

  // Assert that UI results are present in API results by id or name
  for (const id of uiIds) {
    expect(apiIds.has(id), `UI product id ${id} missing from API results (used ${JSON.stringify(used)})`).toBeTruthy();
  }
  for (const n of uiNames) {
    const found = Array.from(apiNames).some(a => a.includes(n) || n.includes(a));
    expect(found, `UI product name '${n}' missing from API results (used ${JSON.stringify(used)})`).toBeTruthy();
  }

}, { timeout: 60000 });
