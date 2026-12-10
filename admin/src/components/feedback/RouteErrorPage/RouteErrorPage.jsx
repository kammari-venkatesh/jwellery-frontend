import { isRouteErrorResponse, useRouteError } from 'react-router';

import ErrorFallback from '../ErrorFallback';

/** Router-level error element: renders when a route throws while rendering or loading. */
export default function RouteErrorPage() {
  const error = useRouteError();

  if (!isRouteErrorResponse(error)) {
    console.error('Route error', error);
  }

  return (
    <ErrorFallback
      title="Something went wrong"
      message="This page could not be displayed. Please reload and try again."
      actionLabel="Reload page"
      onAction={() => window.location.reload()}
    />
  );
}
