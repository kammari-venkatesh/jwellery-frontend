/**
 * Controllable jsdom stand-ins for browser APIs jsdom lacks:
 * IntersectionObserver, matchMedia and HTMLMediaElement playback.
 */
import { act } from '@testing-library/react';
import { vi } from 'vitest';

// ---- IntersectionObserver ----
export const observers = new Set();

class MockIntersectionObserver {
  constructor(callback, options) {
    this.callback = callback;
    this.options = options;
    this.targets = new Set();
    this.disconnected = false;
    observers.add(this);
  }
  observe(target) {
    this.targets.add(target);
  }
  unobserve(target) {
    this.targets.delete(target);
  }
  disconnect() {
    this.disconnected = true;
    this.targets.clear();
    observers.delete(this);
  }
  takeRecords() {
    return [];
  }
}

/** Fires an intersection change for every observer watching `target` (or all targets). */
export function triggerIntersection(isIntersecting, target) {
  act(() => {
    for (const observer of [...observers]) {
      for (const node of [...observer.targets]) {
        if (!target || node === target || node.contains?.(target) || target.contains?.(node)) {
          observer.callback(
            [
              {
                isIntersecting,
                target: node,
                intersectionRatio: isIntersecting ? 1 : 0,
                // Not intersecting = scrolled past (above the viewport), the common case.
                boundingClientRect: { top: isIntersecting ? 0 : -100 },
              },
            ],
            observer,
          );
        }
      }
    }
  });
}

// ---- matchMedia ----
const mediaState = new Map();
const mediaListeners = new Map();

export function setMediaQuery(query, matches) {
  mediaState.set(query, matches);
  act(() => {
    (mediaListeners.get(query) ?? new Set()).forEach((listener) =>
      listener({ matches, media: query }),
    );
  });
}

function matchMedia(query) {
  return {
    media: query,
    get matches() {
      return mediaState.get(query) ?? false;
    },
    addEventListener: (_type, listener) => {
      if (!mediaListeners.has(query)) mediaListeners.set(query, new Set());
      mediaListeners.get(query).add(listener);
    },
    removeEventListener: (_type, listener) => mediaListeners.get(query)?.delete(listener),
    addListener() {},
    removeListener() {},
    onchange: null,
    dispatchEvent: () => false,
  };
}

// ---- HTMLMediaElement ----
export const media = { playResult: 'resolve' };

export function resetBrowserMocks() {
  observers.clear();
  mediaState.clear();
  mediaListeners.clear();
  media.playResult = 'resolve';
  window.IntersectionObserver = MockIntersectionObserver;
  window.matchMedia = vi.fn(matchMedia);
  window.scrollTo = vi.fn();

  Object.defineProperty(HTMLMediaElement.prototype, 'paused', {
    configurable: true,
    get() {
      return this._paused ?? true;
    },
  });
  HTMLMediaElement.prototype.play = vi.fn(function play() {
    if (media.playResult === 'reject') {
      return Promise.reject(new DOMException('Autoplay refused', 'NotAllowedError'));
    }
    this._paused = false;
    this.dispatchEvent(new Event('play'));
    this.dispatchEvent(new Event('playing'));
    return Promise.resolve();
  });
  HTMLMediaElement.prototype.pause = vi.fn(function pause() {
    this._paused = true;
    this.dispatchEvent(new Event('pause'));
  });
  HTMLMediaElement.prototype.load = vi.fn();
}
