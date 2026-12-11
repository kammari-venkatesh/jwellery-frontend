/* global URL -- Node test runner */
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

/**
 * The synthetic catalogue's images live on a reserved `.invalid` origin (allow-listed in the
 * harness's `CATALOGUE_MEDIA_ORIGINS`). The browser never reaches the internet for them: this
 * test-only route answers with existing storefront photographs used purely as fixture bytes.
 * Nothing about the API response is altered.
 */
const assets = fileURLToPath(new URL('../src/assets/products/', import.meta.url));
const FIXTURES = [
  [/^ring-\d+-worn/, 'product-aurelia-ring-worn.webp'],
  [/^ring-/, 'product-solenne-ring.webp'],
  [/^earrings-/, 'product-lumiere-earrings.webp'],
  [/^necklace-/, 'product-celeste-necklace.webp'],
];

export async function serveSyntheticMedia(target) {
  await target.route('https://media.ayra-test.invalid/**', async (route) => {
    const name = new URL(route.request().url()).pathname.slice(1);
    const file = FIXTURES.find(([pattern]) => pattern.test(name))?.[1];
    if (!file) return route.fulfill({ status: 404, body: '' });
    return route.fulfill({
      status: 200,
      contentType: 'image/webp',
      body: await readFile(assets + file),
    });
  });
}
