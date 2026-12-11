/* global URL -- Node */
import { rm } from 'node:fs/promises';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

/** Removes this run's own build folder (`e2e-live/dist/run-<port>`); nothing else. */
export default async function teardown() {
  const dist = process.env.AYRA_LIVE_DIST;
  if (!dist?.startsWith('e2e-live/dist/run-')) return;
  await rm(fileURLToPath(new URL(`../${dist}`, import.meta.url)), { recursive: true, force: true });
}
