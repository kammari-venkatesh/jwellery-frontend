import { env } from '../../config/env.js';

import { createHttpClient } from './httpClient.js';

export { createHttpClient, fieldErrorsFrom, HTTP_ERROR_CODES, HttpError } from './httpClient.js';
export { describeHttpError } from './errorMessages.js';

/** The storefront's single HTTP client instance (base URL from `VITE_API_BASE_URL`). */
export const http = createHttpClient({ baseUrl: env.apiBaseUrl });
