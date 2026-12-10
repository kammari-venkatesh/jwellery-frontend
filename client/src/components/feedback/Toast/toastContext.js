import { createContext, useContext } from 'react';

export const ToastContext = createContext(null);

/** Returns { show(message, { tone, duration }), dismiss(id) }. */
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside <ToastProvider>.');
  return context;
}
