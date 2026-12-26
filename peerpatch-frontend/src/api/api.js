import axios from 'axios';

let accessToken = null;
export const setAccessToken = (t) => { accessToken = t; };
export const clearAccessToken = () => { accessToken = null; };

const api = axios.create({
  baseURL: '/api',
  withCredentials: true, // Include the refresh token cookie with requests.
});

// Add the access token to outgoing requests when available.
api.interceptors.request.use((cfg) => {
  if (accessToken) cfg.headers.Authorization = `Bearer ${accessToken}`;
  return cfg;
});

let refreshPromise = null;
// Reuse an ongoing refresh request to avoid rotating the refresh token multiple times.
export function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = api.post('/auth/refresh')
      .then(({ data }) => {
        if (!data?.accessToken) return Promise.reject(new Error('No active session'));
        setAccessToken(data.accessToken);
        return data.accessToken;
      })
      .finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}

// If a request fails with 401, refresh the token and retry it once.
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const isAuthCall = original?.url?.includes('/auth/'); // Skip auth endpoints to prevent retry loops.
    if (error.response?.status !== 401 || original._retry || isAuthCall) {
      return Promise.reject(error);
    }
    original._retry = true;
    try {
      const token = await refreshAccessToken();
      original.headers.Authorization = `Bearer ${token}`;
      return api(original);
    } catch (e) {
      clearAccessToken();
      // Notify AuthContext so it can clear the user session and trigger a redirect.
      window.dispatchEvent(new Event('auth:logout'));
      return Promise.reject(e);
    }
  }
);

export default api;