import './animationEventPolyfill.js';
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

import { resetBrowserMocks } from './browserMocks.js';

beforeEach(() => {
  resetBrowserMocks();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
