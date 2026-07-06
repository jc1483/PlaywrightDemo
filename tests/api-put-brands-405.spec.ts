import { test, expect } from '@playwright/test';

// Negative test: PUT should not be allowed on the brand list endpoint
test('PUT to brands API returns 405', async ({ request }) => {
  const res = await request.put(process.env.BRANDLISTENDPOINT!, {
    data: { attempt: 'update', brand: 'test-brand' },
    timeout: 10000,
  });

  // Expect method not allowed (405)
  expect(res.status(), `Expected 405 for PUT to ${process.env.BRANDLISTENDPOINT}`).toBe(405);
});
