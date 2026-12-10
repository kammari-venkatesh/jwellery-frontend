import { RouterProvider } from 'react-router';

import { router } from './app/router.js';
import ErrorBoundary from './components/feedback/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <RouterProvider router={router} />
    </ErrorBoundary>
  );
}
