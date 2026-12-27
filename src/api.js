// Authenticated client for the Node backend.
const BASE = import.meta.env.VITE_API_URL || '/api';

async function json(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

const getToken = () => localStorage.getItem('bs_token') || sessionStorage.getItem('bs_token');

const bearer = () => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const authHeaders = () => ({
  'Content-Type': 'application/json',
  ...bearer(),
});

export const getCredits = () => fetch(`${BASE}/credits`, { headers: bearer() }).then(json);
export const getProfile = () => fetch(`${BASE}/auth/profile`, { headers: authHeaders() }).then(json);
export const getDashboard = () => fetch(`${BASE}/dashboard`, { headers: authHeaders() }).then(json);
export const createPaymentOrder = (planId) =>
  fetch(`${BASE}/payments/create-order`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ planId }),
  }).then(json);
export const getPaymentStatus = (orderId) =>
  fetch(`${BASE}/payments/status/${encodeURIComponent(orderId)}`, { headers: authHeaders() }).then(json);
export const submitPaymentUtr = (orderId, utr, app) =>
  fetch(`${BASE}/payments/submit-utr`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ orderId, utr, app }),
  }).then(json);
export const getBilling = () => fetch(`${BASE}/billing`, { headers: authHeaders() }).then(json);
export const getBatches = () => fetch(`${BASE}/batches`, { headers: bearer() }).then(json);
export const getBatch = (id) => fetch(`${BASE}/batches/${encodeURIComponent(id)}`, { headers: bearer() }).then(json);

export const convertFiles = (files) => {
  const fd = new FormData();
  Array.from(files).forEach((f) => fd.append('files', f));
  return fetch(`${BASE}/convert`, { method: 'POST', headers: bearer(), body: fd }).then(json);
};

export const getAdminOverview = () =>
  fetch(`${BASE}/admin/overview`, { headers: authHeaders() }).then(json);

export const updateAdminUser = (id, payload) =>
  fetch(`${BASE}/admin/users/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  }).then(json);

export const createAdminPayment = (payload) =>
  fetch(`${BASE}/admin/payments`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  }).then(json);

export const saveRows = (id, rows) =>
  fetch(`${BASE}/batches/${encodeURIComponent(id)}/rows`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify({ rows }),
  }).then(json);

async function download(path, rows, filename, opening = null) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ rows, opening }),
  });
  if (!res.ok) throw new Error('Export failed');
  const url = URL.createObjectURL(await res.blob());
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
export const exportXlsx = (rows, opening) => download('/export/xlsx', rows, rows[0] && 'narration' in rows[0] ? 'billsysncai-bank-statement.xlsx' : 'billsysncai-export.xlsx', opening);
export const exportTally = (rows) => download('/export/tally', rows, 'billsysncai-tally.xml');
