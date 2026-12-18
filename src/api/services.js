import { apiRequest, getAccessToken, resolveApiUrl } from './client';

function toQuery(params) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== '') {
      qs.set(key, String(val));
    }
  });
  const encoded = qs.toString();
  return encoded ? `?${encoded}` : '';
}

export const authApi = {
  login: (payload) =>
    apiRequest('/auth/login', { method: 'POST', body: payload, skipAuth: true }),

  register: (payload) =>
    apiRequest('/auth/register', { method: 'POST', body: payload, skipAuth: true }),

  logout: () => apiRequest('/auth/logout', { method: 'POST' }),

  forgotPassword: (email) =>
    apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: { email },
      skipAuth: true,
    }),

  resetPassword: (payload) =>
    apiRequest('/auth/reset-password', {
      method: 'POST',
      body: payload,
      skipAuth: true,
    }),
};

export const discoveryApi = {
  getNearby: (params) => apiRequest(`/discovery/nearby${toQuery(params)}`),

  search: (params) => apiRequest(`/search${toQuery(params)}`),

  getBusiness: (businessId) => apiRequest(`/businesses/${businessId}`),

  getBranch: (branchId) => apiRequest(`/branches/${branchId}`),

  getOffer: (offerId) => apiRequest(`/offers/${offerId}`),

  getVideosFeed: (params) => apiRequest(`/videos/feed${toQuery(params ?? {})}`),

  redeemOffer: (offerId, idempotencyKey) =>
    apiRequest(`/offers/${offerId}/redemptions`, {
      method: 'POST',
      body: { idempotencyKey },
    }),

  submitReport: (payload) => apiRequest('/reports', { method: 'POST', body: payload }),
};

export const customerApi = {
  getMe: () => apiRequest('/customers/me'),

  updateMe: (payload) => apiRequest('/customers/me', { method: 'PATCH', body: payload }),

  saveItem: (payload) => apiRequest('/customers/me/saved', { method: 'POST', body: payload }),

  removeSaved: (savedId) =>
    apiRequest(`/customers/me/saved/${savedId}`, { method: 'DELETE' }),

  getRedemptions: () => apiRequest('/customers/me/redemptions'),

  getNotifications: () => apiRequest('/notifications'),

  markNotificationRead: (id) =>
    apiRequest(`/notifications/${id}/read`, { method: 'PATCH' }),
};

export const merchantApi = {
  createBusiness: (payload) =>
    apiRequest('/merchant/businesses', { method: 'POST', body: payload }),

  updateBusiness: (id, payload) =>
    apiRequest(`/merchant/businesses/${id}`, { method: 'PATCH', body: payload }),

  createBranch: (businessId, payload) =>
    apiRequest(`/merchant/businesses/${businessId}/branches`, {
      method: 'POST',
      body: payload,
    }),

  createProduct: (payload) =>
    apiRequest('/merchant/products', { method: 'POST', body: payload }),

  createOffer: (payload) =>
    apiRequest('/merchant/offers', { method: 'POST', body: payload }),

  updateOffer: (id, payload) =>
    apiRequest(`/merchant/offers/${id}`, { method: 'PATCH', body: payload }),

  requestVideoUploadIntent: (payload) =>
    apiRequest('/merchant/videos/upload-intent', { method: 'POST', body: payload }),

  publishVideo: (videoId, payload) =>
    apiRequest(`/merchant/videos/${videoId}/publish`, {
      method: 'POST',
      body: payload,
    }),

  uploadVideoBinary: async (uploadUrl, file) => {
    const token = getAccessToken();
    const isInternalUpload = uploadUrl.startsWith('/');
    const targetUrl = resolveApiUrl(uploadUrl);
    const headers = { 'Content-Type': file.type };
    if (token && isInternalUpload) {
      headers.Authorization = `Bearer ${token}`;
    }
    const res = await fetch(targetUrl, { method: 'PUT', headers, body: file });
    if (!res.ok) {
      throw new Error(`Video binary upload failed with status ${res.status}`);
    }
  },

  getAnalytics: (params) => apiRequest(`/merchant/analytics${toQuery(params)}`),

  getSubscription: () => apiRequest('/merchant/subscription'),

  checkoutSubscription: (payload) =>
    apiRequest('/merchant/subscription/checkout', { method: 'POST', body: payload }),
};

export const adminApi = {
  getVerifications: () => apiRequest('/admin/verifications'),

  approveBusiness: (id, note) =>
    apiRequest(`/admin/businesses/${id}/approve`, {
      method: 'POST',
      body: { note },
    }),

  rejectBusiness: (id, reason) =>
    apiRequest(`/admin/businesses/${id}/reject`, {
      method: 'POST',
      body: { reason },
    }),

  getReports: () => apiRequest('/admin/reports'),

  moderateContent: (contentId, payload) =>
    apiRequest(`/admin/content/${contentId}/moderate`, {
      method: 'POST',
      body: payload,
    }),

  getPlans: () => apiRequest('/admin/plans'),

  updatePlan: (planCode, payload) =>
    apiRequest(`/admin/plans/${planCode}`, { method: 'PATCH', body: payload }),

  getAuditLogs: () => apiRequest('/admin/audit-logs'),

  suspendBusiness: (id, reason) =>
    apiRequest(`/admin/businesses/${id}/suspend`, {
      method: 'POST',
      body: { reason },
    }),

  activateBusiness: (id) =>
    apiRequest(`/admin/businesses/${id}/activate`, {
      method: 'POST',
    }),

  getUsers: () => apiRequest('/admin/users'),

  updateUserStatus: (id, status, reason) =>
    apiRequest(`/admin/users/${id}/status`, { method: 'PATCH', body: { status, reason } }),

  getAnalytics: () => apiRequest('/admin/analytics'),
};

export const subscriptionApi = {
  getPlans: () => apiRequest('/subscriptions/plans'),
};
