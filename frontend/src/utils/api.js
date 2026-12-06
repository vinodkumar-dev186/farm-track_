const API_BASE_URL = "https://farm-track-nonf.onrender.com/api";

export async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Network response was not ok');
    }
    return data;
  } catch (error) {
    console.error(`API Error on ${endpoint}:`, error.message);
    throw error;
  }
}

export const api = {
  // Auth
  demoLogin: (name, role) => request('/auth/demo-login', { method: 'POST', body: { name, role } }),
  getUsers: () => request('/users'),
  getUserById: (id) => request(`/users/${id}`),
  updateFarmerProfile: (profileData) => request('/farmers/profile', { method: 'POST', body: profileData }),

  // Batches
  getBatches: () => request('/batches'),
  getBatchDetails: (batchId) => request(`/trace/${batchId}`),
  getFarmerBatches: (farmerId) => request(`/farmers/${farmerId}/batches`),
  createBatch: (batchData) => request('/batches', { method: 'POST', body: batchData }),

  // Handover & Discrepancies
  confirmReceipt: (batchId, confirmData) => request(`/batches/${batchId}/confirm-receipt`, { method: 'POST', body: confirmData }),
  reportDiscrepancy: (batchId, discrepancyData) => request(`/batches/${batchId}/discrepancy`, { method: 'POST', body: discrepancyData }),

  // Admin Controls
  completeBatch: (batchId) => request(`/batches/${batchId}/complete`, { method: 'POST' }),
  flagBatch: (batchId, notes) => request(`/batches/${batchId}/flag`, { method: 'POST', body: { notes } }),

  // Alerts & Analytics
  getAlerts: () => request('/alerts'),
  getAnalyticsOverview: () => request('/analytics/overview'),
};
