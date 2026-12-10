import { defineConfig, devices } from '@playwright/test';

/*
 * Ports default to the standard dev ports. Override them (E2E_CLIENT_PORT, E2E_ADMIN_PORT,
 * E2E_API_PORT) to let Playwright start its own servers alongside dev servers you already
 * run, instead of stopping yours or reusing them.
 */
const CLIENT_PORT = Number(process.env.E2E_CLIENT_PORT || 5173);
const ADMIN_PORT = Number(process.env.E2E_ADMIN_PORT || 5174);
const API_PORT = Number(process.env.E2E_API_PORT || 5001);
const CLIENT_URL = `http://localhost:${CLIENT_PORT}`;
const ADMIN_URL = `http://localhost:${ADMIN_PORT}`;
const API_URL = `http://localhost:${API_PORT}`;
const API_HEALTH_URL = `${API_URL}/api/v1/health`;
const isCI = Boolean(process.env.CI);

// Read by tests/e2e/fixtures.js in the worker processes (which inherit this environment).
process.env.E2E_ADMIN_URL = ADMIN_URL;

/*
 * Server ownership: by default Playwright starts its own three servers and stops only those
 * child processes when the run ends. If a port is already taken it fails with a clear
 * "already used" error instead of silently testing whatever process owns the port.
 * Set PW_REUSE_SERVERS=1 to deliberately reuse dev servers you started yourself
 * (Playwright then neither starts nor stops them).
 */
const reuseExistingServer = !isCI && process.env.PW_REUSE_SERVERS === '1';

const chromium = devices['Desktop Chrome'];

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? 2 : undefined,
  reporter: isCI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: CLIENT_URL,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'mobile-390', use: { ...chromium, viewport: { width: 390, height: 844 } } },
    { name: 'tablet-768', use: { ...chromium, viewport: { width: 768, height: 1024 } } },
    { name: 'desktop-1440', use: { ...chromium, viewport: { width: 1440, height: 900 } } },
  ],
  webServer: [
    {
      // The API lives in the sibling backend project; run npm install there first.
      command: 'npm run dev --prefix ../backend',
      url: API_HEALTH_URL,
      env: {
        LOG_LEVEL: 'warn',
        PORT: String(API_PORT),
        CLIENT_ORIGIN: CLIENT_URL,
        ADMIN_ORIGIN: ADMIN_URL,
      },
      reuseExistingServer,
      timeout: 60_000,
    },
    {
      command: `npm run dev --workspace @jewellery/client -- --port ${CLIENT_PORT}`,
      url: CLIENT_URL,
      env: { API_PROXY_TARGET: API_URL },
      reuseExistingServer,
      timeout: 60_000,
    },
    {
      command: `npm run dev --workspace @jewellery/admin -- --port ${ADMIN_PORT}`,
      url: ADMIN_URL,
      env: { API_PROXY_TARGET: API_URL },
      reuseExistingServer,
      timeout: 60_000,
    },
  ],
});
