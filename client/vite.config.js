import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

import { excludeMockCatalogue, staticSeoPages } from './build/storefrontBuild.mjs';
import { createSiteConfig } from './src/config/site.js';

export default defineConfig(({ command, mode }) => {
  // Load all variables (not only VITE_) for dev-server settings; only VITE_ ones reach the bundle.
  const env = loadEnv(mode, process.cwd(), '');
  const productionBuild = command === 'build' && mode === 'production';
  // A protected design-system review build still needs the illustrative fixtures.
  const keepFixtures = env.VITE_ENABLE_DESIGN_SYSTEM === 'true';
  const apiProxyTarget =
    process.env.API_PROXY_TARGET ||
    env.API_PROXY_TARGET ||
    'https://jwellery-backend-murex.vercel.app';
  const isLoopbackTarget = /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/i.test(apiProxyTarget);

  return {
    plugins: [
      react(),
      ...(productionBuild && !keepFixtures ? [excludeMockCatalogue()] : []),
      ...(command === 'build' ? [staticSeoPages(createSiteConfig(env))] : []),
    ],
    server: {
      port: 5173,
      strictPort: true,
      proxy: {
        '/api': { target: apiProxyTarget, changeOrigin: !isLoopbackTarget },
      },
    },
    preview: {
      port: 4173,
      strictPort: true,
      proxy: {
        '/api': { target: apiProxyTarget, changeOrigin: !isLoopbackTarget },
      },
    },
    build: {
      outDir: 'dist',
      // Phase 20B: no public source maps. `VITE_BUILD_SOURCEMAP=hidden` writes maps without a
      // reference comment, for upload to an error tracker; never deploy the .map files.
      sourcemap: env.VITE_BUILD_SOURCEMAP === 'hidden' ? 'hidden' : false,
    },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/tests/setup.js'],
      include: ['src/**/*.test.{js,jsx}'],
      css: { modules: { classNameStrategy: 'non-scoped' } },
      restoreMocks: true,
    },
  };
});
