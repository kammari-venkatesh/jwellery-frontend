import { lazy, Suspense, useCallback, useMemo, useState } from 'react';

import { BagDrawerContext } from './bagDrawer.js';

// The drawer (and the catalogue resolution it needs) is its own chunk, fetched on first open.
const BagDrawer = lazy(() => import('../components/bag/BagDrawer.jsx'));

/**
 * Owns the bag drawer: one instance for the whole storefront. The header bag control and the PDP
 * "View bag" action call `openBag`; nothing opens it automatically.
 */
export function BagDrawerProvider({ children }) {
  const [open, setOpen] = useState(false);
  const [requested, setRequested] = useState(false);

  const openBag = useCallback(() => {
    setRequested(true);
    setOpen(true);
  }, []);
  const closeBag = useCallback(() => setOpen(false), []);
  const value = useMemo(() => ({ open, openBag, closeBag }), [open, openBag, closeBag]);

  return (
    <BagDrawerContext.Provider value={value}>
      {children}
      {requested && (
        <Suspense fallback={null}>
          <BagDrawer open={open} onClose={closeBag} />
        </Suspense>
      )}
    </BagDrawerContext.Provider>
  );
}
