import { createApiClient } from '@jewellery/shared/api';

import { env } from '../config/env.js';

export const apiClient = createApiClient({ baseUrl: env.apiBaseUrl });
