const configuredBaseUrl = (
  import.meta.env?.VITE_API_BASE_URL || 'https://api.jhamtani.com'
).replace(/\/$/, '');

const isLocalTarget = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configuredBaseUrl);

// In Vite dev mode, use relative paths so /api and /uploads go through
// the Vite dev proxy in vite.config.js instead of hitting CORS on localhost.
export const API_BASE_URL =
  import.meta.env?.DEV && !isLocalTarget ? '' : configuredBaseUrl;

export const getApiBaseUrl = () => API_BASE_URL;
