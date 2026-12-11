import { HTTP_ERROR_CODES, HttpError } from '../http';

/**
 * Classifies a failed catalogue request so the storefront distinguishes API transport
 * failures (unreachable server, timeout, non-JSON gateway HTML) from backend database
 * or service readiness outages (HTTP 503 SERVICE_UNAVAILABLE).
 */
export function classifyCatalogueError(error) {
  if (!(error instanceof HttpError)) return 'unknown';
  if (error.code === HTTP_ERROR_CODES.SERVICE_UNAVAILABLE) return 'database_unavailable';
  if (
    error.code === HTTP_ERROR_CODES.NETWORK_ERROR ||
    error.code === HTTP_ERROR_CODES.TIMEOUT ||
    error.code === HTTP_ERROR_CODES.INVALID_RESPONSE
  ) {
    return 'api_unavailable';
  }
  return 'unknown';
}

export function describeListingError(error) {
  const kind = classifyCatalogueError(error);
  if (kind === 'database_unavailable') {
    return {
      kind,
      title: 'Unable to load pieces.',
      description:
        'The catalogue database or service is temporarily unavailable. Please try again shortly.',
    };
  }
  if (kind === 'api_unavailable') {
    return {
      kind,
      title: 'Unable to load pieces.',
      description:
        'The catalogue API is currently unreachable. Please check your connection and try again.',
    };
  }
  return {
    kind,
    title: 'Unable to load pieces.',
    description:
      'Something interrupted this catalogue view. Try again or return to the main collection.',
  };
}

export function describeProductError(error) {
  const kind = classifyCatalogueError(error);
  if (kind === 'database_unavailable') {
    return {
      kind,
      eyebrow: 'Database unavailable',
      title: 'This piece could not be loaded.',
      description:
        'The catalogue database or service is temporarily unavailable. Please try again shortly.',
    };
  }
  if (kind === 'api_unavailable') {
    return {
      kind,
      eyebrow: 'API unavailable',
      title: 'This piece could not be loaded.',
      description:
        'The catalogue API is currently unreachable. Please check your connection and try again.',
    };
  }
  return {
    kind,
    eyebrow: 'Temporarily unavailable',
    title: 'This piece could not be loaded.',
    description: 'Something interrupted the connection to our catalogue. Please try again.',
  };
}

export function resolveListingEmptyState({ context, query, activeFilterCount, collectionStatus }) {
  if (activeFilterCount > 0) {
    return {
      title:
        context.mode === 'search' && query ? `No pieces match “${query}”.` : 'No pieces found.',
      description:
        'No pieces match your selected filters. Try adjusting or clearing them to explore more jewellery.',
    };
  }

  if (context.mode === 'collection') {
    if (
      collectionStatus === 'not_found' ||
      (collectionStatus !== 'found' && context.unknownContext)
    ) {
      return {
        title: 'Collection not found.',
        description:
          'This collection is not available in our catalogue. Explore all jewellery or choose another signature collection.',
      };
    }
    if (collectionStatus === 'found') {
      return {
        title: 'This collection is currently empty.',
        description:
          'No pieces are currently published in this collection. Explore all jewellery or check back soon.',
      };
    }
  }

  if (context.mode === 'search' && query) {
    return {
      title: `No pieces match “${query}”.`,
      description: 'Try searching by piece type, finish, or collection, or explore all jewellery.',
    };
  }

  return {
    title: 'No pieces found.',
    description: 'Try exploring all jewellery or choosing another signature collection.',
  };
}
