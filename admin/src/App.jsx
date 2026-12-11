import { RouterProvider } from 'react-router';

import { router } from './app/router.js';
import ErrorBoundary from './components/feedback/ErrorBoundary';
import { AuthProvider } from './context/AuthContext.jsx';
import { DataAdapterProvider } from './context/DataAdapterContext.jsx';

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <DataAdapterProvider>
          <RouterProvider router={router} />
        </DataAdapterProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
