// Thin fetch wrapper: attaches the JWT, parses JSON, and throws Errors with the server's message.
const TOKEN_KEY = 'spendly_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

async function request(path, { method = 'GET', body } = {}) {
  const token = tokenStore.get();
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Is the API running?');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || 'Request failed');
    err.status = res.status;
    throw err;
  }
  return data;
}

const qs = (params) => {
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v && v !== 'All'));
  const s = new URLSearchParams(clean).toString();
  return s ? `?${s}` : '';
};

export const api = {
  register: (b) => request('/auth/register', { method: 'POST', body: b }),
  login: (b) => request('/auth/login', { method: 'POST', body: b }),
  me: () => request('/auth/me'),
  listExpenses: (f) => request(`/expenses${qs(f)}`),
  summary: (f) => request(`/expenses/summary${qs(f)}`),
  createExpense: (b) => request('/expenses', { method: 'POST', body: b }),
  updateExpense: (id, b) => request(`/expenses/${id}`, { method: 'PUT', body: b }),
  deleteExpense: (id) => request(`/expenses/${id}`, { method: 'DELETE' }),
};
