import { createContext, useContext } from 'react';

export const DataAdapterContext = createContext(null);

export function useCatalogueAdapter() {
  const ctx = useContext(DataAdapterContext);
  if (!ctx) {
    throw new Error('useCatalogueAdapter must be used inside DataAdapterProvider');
  }
  return ctx;
}
