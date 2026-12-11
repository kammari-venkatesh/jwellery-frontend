import { createServer } from 'node:net';
import process from 'node:process';

import baseConfig from '../../playwright.config.js';

/**
 * The shared MOCKED storefront regression (`frontend/tests/e2e`, unchanged) run with servers of
 * its own, so it can run beside other agents' dev servers without touching them:
 * - free ports chosen per run (passed to workers through the environment);
 * - `--bypass-lock`, because Vite 8 allows one dev server per project and other agents hold it.
 * Everything else (projects, timeouts, fixtures) is the shared configuration. Run from `frontend`:
 *   npx playwright test -c client/e2e-live/regression.config.js --output <dir>
 */
function freePort() {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.unref();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}
for (const name of ['CLIENT', 'ADMIN', 'API']) {
  const key = `AYRA_REGRESSION_${name}_PORT`;
  if (!process.env[key]) process.env[key] = String(await freePort());
}
const CLIENT = process.env.AYRA_REGRESSION_CLIENT_PORT;
const ADMIN = process.env.AYRA_REGRESSION_ADMIN_PORT;
const API = process.env.AYRA_REGRESSION_API_PORT;
const CLIENT_URL = `http://localhost:${CLIENT}`;
const ADMIN_URL = `http://localhost:${ADMIN}`;
const API_URL = `http://localhost:${API}`;
process.env.E2E_ADMIN_URL = ADMIN_URL;

export default {
  ...baseConfig,
  testDir: '../../tests/e2e',
  use: { ...baseConfig.use, baseURL: CLIENT_URL, trace: 'off' },
  webServer: [
    {
      command: 'npm run dev --prefix ../backend',
      url: `${API_URL}/api/v1/health`,
      env: { LOG_LEVEL: 'warn', PORT: API, CLIENT_ORIGIN: CLIENT_URL, ADMIN_ORIGIN: ADMIN_URL },
      reuseExistingServer: false,
      timeout: 60_000,
      cwd: '../..',
    },
    {
      command: `npm run dev --workspace @jewellery/client -- --port ${CLIENT} --strictPort --bypass-lock`,
      url: CLIENT_URL,
      env: { API_PROXY_TARGET: API_URL },
      reuseExistingServer: false,
      timeout: 60_000,
      cwd: '../..',
    },
    {
      command: `npm run dev --workspace @jewellery/admin -- --port ${ADMIN} --strictPort --bypass-lock`,
      url: ADMIN_URL,
      env: { API_PROXY_TARGET: API_URL },
      reuseExistingServer: false,
      timeout: 60_000,
      cwd: '../..',
    },
  ],
};
