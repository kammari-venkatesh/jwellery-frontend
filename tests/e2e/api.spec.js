import { expect, test } from '@playwright/test';

// Real HTTP against the running API through the Vite dev proxy. Runs once (desktop project only).
test.describe('API through the dev proxy', () => {
  test.skip(({ viewport }) => viewport?.width !== 1440, 'API checks run in one project only');

  test('health is reachable at the storefront origin', async ({ request }) => {
    const response = await request.get('/api/v1/health');

    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({
      success: true,
      data: { status: 'healthy', service: 'jewellery-api' },
    });
    expect(response.headers()['x-request-id']).toBeTruthy();
  });

  test('readiness reflects the real database state', async ({ request }) => {
    const response = await request.get('/api/v1/ready');
    const body = await response.json();

    // 200 only with a reachable MongoDB; 503 otherwise (e.g. CI has no database).
    expect([200, 503]).toContain(response.status());
    expect(body.success).toBe(response.status() === 200);
  });
});
