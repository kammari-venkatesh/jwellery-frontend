import { apiClient } from './apiClient.js';

export const getHealth = (options) => apiClient.get('/health', options);
export const getReadiness = (options) => apiClient.get('/ready', options);
