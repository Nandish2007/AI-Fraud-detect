const BASE_URL = '/api';

export async function scanUrl(url, userId = null) {
  const res = await fetch(`${BASE_URL}/scan/url`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, user_id: userId })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to scan URL' }));
    throw new Error(err.detail || 'Failed to scan URL');
  }
  return res.json();
}

export async function scanText(text, userId = null) {
  const res = await fetch(`${BASE_URL}/scan/text`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, user_id: userId })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to analyze text' }));
    throw new Error(err.detail || 'Failed to analyze text');
  }
  return res.json();
}

export async function scanQR(payload, userId = null) {
  const res = await fetch(`${BASE_URL}/scan/qr`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ payload, user_id: userId })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to analyze QR code' }));
    throw new Error(err.detail || 'Failed to analyze QR code');
  }
  return res.json();
}

export async function submitScamReport(reportData) {
  const res = await fetch(`${BASE_URL}/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(reportData)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to submit report' }));
    throw new Error(err.detail || 'Failed to submit report');
  }
  return res.json();
}

export async function getRecentReports() {
  const res = await fetch(`${BASE_URL}/report`);
  if (!res.ok) throw new Error('Failed to fetch reports');
  return res.json();
}

export async function getScanHistory(userId = null) {
  const url = userId ? `${BASE_URL}/history?user_id=${userId}` : `${BASE_URL}/history`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch scan history');
  return res.json();
}

export async function clearScanHistory(userId = null) {
  const url = userId ? `${BASE_URL}/history?user_id=${userId}` : `${BASE_URL}/history`;
  const res = await fetch(url, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to clear history');
  return res.json();
}

export async function getPlatformStats() {
  const res = await fetch(`${BASE_URL}/stats`);
  if (!res.ok) throw new Error('Failed to fetch stats');
  return res.json();
}

export async function getSafetyQuiz() {
  const res = await fetch(`${BASE_URL}/stats/quiz`);
  if (!res.ok) throw new Error('Failed to fetch quiz');
  return res.json();
}

export async function loginUser(email, password) {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Invalid login' }));
    throw new Error(err.detail || 'Invalid login');
  }
  return res.json();
}

export async function registerUser(name, email, password, language = 'en') {
  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password, language })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Registration failed' }));
    throw new Error(err.detail || 'Registration failed');
  }
  return res.json();
}

export async function getAdminReports() {
  const res = await fetch(`${BASE_URL}/admin/reports`);
  if (!res.ok) throw new Error('Failed to fetch admin reports');
  return res.json();
}

export async function actOnReport(reportId, action) {
  const res = await fetch(`${BASE_URL}/admin/reports/${reportId}/action`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action })
  });
  if (!res.ok) throw new Error('Failed to update report');
  return res.json();
}

export async function getAdminBlocklist() {
  const res = await fetch(`${BASE_URL}/admin/blocklist`);
  if (!res.ok) throw new Error('Failed to fetch blocklist');
  return res.json();
}

export async function addToBlocklist(item, category) {
  const res = await fetch(`${BASE_URL}/admin/blocklist`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ item, category })
  });
  if (!res.ok) throw new Error('Failed to add to blocklist');
  return res.json();
}

export async function retrainModels() {
  const res = await fetch(`${BASE_URL}/admin/retrain`, { method: 'POST' });
  if (!res.ok) throw new Error('Retraining failed');
  return res.json();
}

