import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';

const unusedVars = [
  'error',
  { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' },
];

export default defineConfig([
  globalIgnores(['**/node_modules', '**/dist', '**/coverage', 'playwright-report', 'test-results']),

  {
    files: ['**/*.{js,jsx}'],
    extends: [js.configs.recommended],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      'no-unused-vars': unusedVars,
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      eqeqeq: ['error', 'always'],
      'prefer-const': 'error',
      'no-var': 'error',
    },
  },

  // Browser applications
  {
    files: ['client/src/**/*.{js,jsx}', 'admin/src/**/*.{js,jsx}'],
    extends: [reactHooks.configs.flat.recommended, reactRefresh.configs.vite],
    languageOptions: { globals: globals.browser },
  },

  // Node: tooling, config files and shared-package tests
  {
    files: ['shared/tests/**/*.js', '*.config.js', '*/vite.config.js'],
    languageOptions: { globals: globals.node },
  },

  // Playwright specs run in Node but pass callbacks to page.evaluate() that run in the browser.
  {
    files: ['tests/e2e/**/*.js'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },

  // Route tables and test helpers legitimately mix components and non-component exports.
  {
    files: ['**/routes/routes.jsx', '**/tests/**/*.{js,jsx}'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
]);
