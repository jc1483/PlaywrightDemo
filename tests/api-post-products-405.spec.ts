import { test, expect } from '@playwright/test';

// Negative test: POST should not be allowed on the products list endpoint
test('POST to products API returns 405', async ({ request }) => {
  const res = await request.post(process.env.PRODUCTLISTENDPOINT!, {
    data: { attempt: 'create', name: 'test-product' },
    // set small timeout to fail fast if server hangs
    timeout: 10000,
  });

  // Expect method not allowed
  expect(res.status(), `Expected 405 for POST to ${process.env.PRODUCTLISTENDPOINT}`).toBe(405);
});
