import { createContext, useContext } from 'react';

/** Open/close state of the shared bag drawer (UI only; the bag data lives in BagContext). */
export const BagDrawerContext = createContext(null);

/** `{ open, openBag, closeBag }`, or null outside the storefront (isolated renders). */
export function useBagDrawer() {
  return useContext(BagDrawerContext);
}
