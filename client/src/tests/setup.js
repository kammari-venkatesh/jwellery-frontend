import './animationEventPolyfill.js';
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

import { resetBrowserMocks } from './browserMocks.js';
import { installMockApi } from './mockApi.js';

beforeEach(() => {
  resetBrowserMocks();
  // Guest bag and wishlist persist to Web Storage: every test starts from an empty store.
  window.localStorage.clear();
  window.sessionStorage.clear();
  // MOCKED API by default: a signed-out session, no network. Tests override with installMockApi.
  installMockApi();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
