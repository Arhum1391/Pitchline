const API_BASE = import.meta.env.VITE_API_URL || '/api';

export const BOOKING_CATEGORIES = [
  'Cricket',
  'Football',
  'Basketball',
  'Tennis',
  'Badminton',
];

export const BOOKING_STATUSES = [
  'Pending',
  'Verified',
  'Confirmed',
  'Completed',
];

export function getNextStatus(current) {
  const idx = BOOKING_STATUSES.indexOf(current);
  if (idx === -1 || idx === BOOKING_STATUSES.length - 1) return null;
  return BOOKING_STATUSES[idx + 1];
}

async function request(path, options = {}) {
  const token = localStorage.getItem('pitchline_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const err = new Error(data.message || `Request failed (${response.status})`);
    err.status = response.status;
    err.errors = data.errors;
    throw err;
  }

  return data;
}

export const authApi = {
  login: (credentials) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
  register: (payload) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: () => request('/auth/me'),
};

export const bookingsApi = {
  list: (params = {}) => {
    const query = new URLSearchParams();
    if (params.status && params.status !== 'All') query.set('status', params.status);
    if (params.category && params.category !== 'All') query.set('category', params.category);
    const qs = query.toString();
    return request(`/bookings${qs ? `?${qs}` : ''}`);
  },
  statsByCategory: () => request('/bookings/stats/pending-by-category'),
  create: (payload) =>
    request('/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id, payload) =>
    request(`/bookings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  advanceStatus: (id, status) =>
    request(`/bookings/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  remove: (id) =>
    request(`/bookings/${id}`, {
      method: 'DELETE',
    }),
};
