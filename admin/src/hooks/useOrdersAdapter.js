import { createContext, useContext } from 'react';

export const OrderAdapterContext = createContext(null);

export function useOrdersAdapter() {
  const ctx = useContext(OrderAdapterContext);
  if (!ctx) {
    throw new Error('useOrdersAdapter must be used inside DataAdapterProvider');
  }
  return ctx;
}
