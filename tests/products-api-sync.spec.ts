import { test } from "./model/fixtures/basePage";
import { expect } from "@playwright/test";

test('products on products page match products API', async ({ productsPage, request }) => {
  await productsPage.goto();

  const visible = await productsPage.getVisibleProducts();
  // get API list
  const res = await request.get(process.env.PRODUCTLISTENDPOINT!);
  expect(res.ok()).toBeTruthy();
  const json = await res.json();
  const apiProducts: { id: number; name: string }[] = json.products || [];

  // Build a map of api products by id for quick lookup
  const apiMap = new Map<string, string>();
  for (const p of apiProducts) apiMap.set(String(p.id), p.name);

  // Helper to normalize names: replace NBSP and collapse whitespace, lowercase
  const normalize = (s: string) => s.replace(/\u00A0/g, ' ').replace(/\s+/g, ' ').replace(/\uFEFF/g, '').trim().toLowerCase();

  // For each visible product, ensure it exists in API and names match (case-insensitive contains)
  for (const vp of visible) {
    expect(vp.id, `product id ${vp.id} should be present in API`).not.toBe('');
    const apiName = apiMap.get(vp.id);
    expect(apiName, `API should contain product id ${vp.id}`).toBeDefined();
    // compare normalized names (ignore NBSP and extra whitespace)
    const vNameNorm = normalize(vp.name);
    const aNameNorm = normalize(apiName || '');
    const ok = aNameNorm.includes(vNameNorm) || vNameNorm.includes(aNameNorm);
    if (!ok) {
      throw new Error(`Name mismatch for id ${vp.id}: page='${vp.name}' api='${apiName}'`);
    }
  }

  // Optionally assert at least one product matched
  expect(visible.length).toBeGreaterThan(0);
});
