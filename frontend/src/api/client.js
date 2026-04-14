const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

function buildQuery(params = {}) {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      query.set(key, value);
    }
  }

  const serialized = query.toString();
  return serialized ? `?${serialized}` : '';
}

async function request(path, options = {}) {
  const { body, headers = {}, formData = false, method = 'GET' } = options;
  const requestHeaders = { Accept: 'application/json', ...headers };

  const fetchOptions = {
    method,
    credentials: 'include',
    headers: requestHeaders,
  };

  if (body !== undefined && body !== null) {
    if (formData) {
      fetchOptions.body = body;
      delete fetchOptions.headers['Content-Type'];
    } else {
      fetchOptions.body = JSON.stringify(body);
      fetchOptions.headers['Content-Type'] = 'application/json';
    }
  }

  const response = await fetch(`${API_BASE}${path}`, fetchOptions);
  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message = typeof payload === 'string'
      ? payload
      : payload?.error || payload?.message || 'Request failed';
    throw new Error(message);
  }

  return payload;
}

export const api = {
  health: () => request('/health'),
  getCurrentUser: () => request('/auth/me'),
  getStats: () => request('/stats'),
  listResources: (params = {}) => request(`/resources${buildQuery(params)}`),
  createResource: (formData) => request('/resources', { method: 'POST', body: formData, formData: true }),
  deleteResource: (resourceId) => request(`/resources/${resourceId}`, { method: 'DELETE' }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  logout: () => request('/auth/logout', { method: 'POST' }),
};

export { API_BASE, buildQuery };