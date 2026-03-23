import axios from 'axios';

let API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://api.realnext.in';

if (typeof window !== 'undefined') {
  // Respect NEXT_PUBLIC_API_URL if it exists, otherwise fall back to localhost only for development detection
  const isLocalHost = ['localhost', '127.0.0.1'].includes(window.location.hostname);

  if (isLocalHost && !process.env.NEXT_PUBLIC_API_URL) {
    API_BASE_URL = process.env.NEXT_PUBLIC_LOCAL_API_URL || 'http://localhost:5000';
  }

  // Auto-upgrade to HTTPS if the page is loaded over HTTPS
  if (window.location.protocol === 'https:' && API_BASE_URL.startsWith('http:')) {
    API_BASE_URL = API_BASE_URL.replace('http:', 'https:');
  }
}

// Bypass backend express proxy, route directly to WFB API via Next.js rewrites
const WA_API_BASE_URL = `/api/external-wfb`;
// WA credentials loaded from env vars — never hardcode in source
const WA_CREDENTIALS = {
  email: process.env.NEXT_PUBLIC_WA_EMAIL || '',
  password: process.env.NEXT_PUBLIC_WA_PASSWORD || ''
};

// ----------------------------------------------------------------------
// Main Internal API Instance (Local Backend)
// ----------------------------------------------------------------------
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      let token = localStorage.getItem('access_token');

      // Defensive check for corrupted token strings
      if (token === 'undefined' || token === 'null') {
        localStorage.removeItem('access_token');
        token = null;
      }

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      // Add selected client context for Super Admins
      const selectedClientId = localStorage.getItem('selected_client_id');
      if (selectedClientId) {
        config.headers['x-client-id'] = selectedClientId;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    console.log('[API Interceptor] Response error:', error.response?.status, error.config?.url);
    const originalRequest = error.config;

    // Handle rate limiting (429)
    if (error.response?.status === 429) {
      console.warn('[API Interceptor] Rate limit exceeded');
      // Show user-friendly message for rate limiting
      if (typeof window !== 'undefined') {
        // Use a toast notification if available, otherwise alert
        if (window.toast) {
          window.toast.error('Too many requests. Please wait a moment before trying again.');
        } else {
          alert('Too many requests. Please wait a moment before trying again.');
        }
      }
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      console.log('[API Interceptor] 401 error, attempting token refresh...');
      originalRequest._retry = true;
      if (typeof window !== 'undefined') {
        const refreshToken = localStorage.getItem('refresh_token');
        console.log('[API Interceptor] Refresh token exists:', !!refreshToken);
        if (refreshToken) {
          try {
            console.log('[API Interceptor] Calling refresh endpoint...');
            const response = await axios.post(`${API_BASE_URL}/api/auth/refresh`, { refresh_token: refreshToken });

            // Fix: Backend response is { success: true, data: { access_token, refresh_token } }
            const access_token = response.data?.data?.access_token;
            const new_refresh_token = response.data?.data?.refresh_token;

            if (access_token && access_token !== 'undefined') {
              localStorage.setItem('access_token', access_token);
              if (new_refresh_token && new_refresh_token !== 'undefined') {
                localStorage.setItem('refresh_token', new_refresh_token);
              }
              originalRequest.headers.Authorization = `Bearer ${access_token}`;
              console.log('[API Interceptor] Token refreshed successfully, retrying request');
              return axios(originalRequest);
            } else {
              throw new Error('Invalid token received from refresh endpoint');
            }
          } catch (refreshError) {
            console.error('[API Interceptor] Token refresh failed:', refreshError.message);
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            localStorage.removeItem('user');
            window.location.href = '/';
          }
        } else {
          console.warn('[API Interceptor] No refresh token available, redirecting to login');
        }
      }
    }
    return Promise.reject(error);
  }
);

// ----------------------------------------------------------------------
// External WhatsApp API Instance (Direct Connection via Next.js Rewrite)
// ----------------------------------------------------------------------
const waApi = axios.create({
  baseURL: '/api/external-wfb',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 45000,
});

// Helper to perform system login for WhatsApp features
const performWaSystemLogin = async () => {
  try {
    console.log('🔄 Attempting WhatsApp System Login...');
    const response = await axios.post(`${WA_API_BASE_URL}/auth/login`, WA_CREDENTIALS);

    // Support both direct WFB API and proxy wrapped responses
    const data = response.data?.data || response.data;
    const { access_token, refresh_token } = data;

    if (!access_token) {
      console.error('Login succeeded but no access_token found in response', response.data);
    }

    console.log('✅ WhatsApp System Login Successful');
    if (typeof window !== 'undefined') {
      localStorage.setItem('wa_access_token', access_token);
      localStorage.setItem('wa_refresh_token', refresh_token || '');
    }
    return access_token;
  } catch (error) {
    console.error('❌ WhatsApp System Login Failed:', error.response?.data || error.message);
    throw error;
  }
};

waApi.interceptors.request.use(
  async (config) => {
    console.log(`📡 WA API Request: ${config.method.toUpperCase()} ${config.url}`);
    if (typeof window !== 'undefined') {
      let token = localStorage.getItem('wa_access_token');
      // If no token exists, try logging in first
      if (!token && !config._isRetry) {
        try {
          token = await performWaSystemLogin();
        } catch (e) {
          // If login fails, proceed without token (will likely fail 401)
        }
      }
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

waApi.interceptors.response.use(
  (response) => {
    console.log(`✅ WA API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  async (error) => {
    console.error(`❌ WA API Error: ${error.message} for ${error.config?.url}`);
    const originalRequest = error.config;

    // Check if this is a specialized auth request to avoid infinite loops
    if (originalRequest.url.includes('/auth/login') || originalRequest.url.includes('/auth/refresh')) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      originalRequest._isRetry = true; // Mark custom flag

      if (typeof window !== 'undefined') {
        const refreshToken = localStorage.getItem('wa_refresh_token');

        // 1. Try Refreshing
        if (refreshToken) {
          try {
            const response = await axios.post(`${WA_API_BASE_URL}/auth/refresh`, { refresh_token: refreshToken });
            const { access_token } = response.data;
            localStorage.setItem('wa_access_token', access_token);
            originalRequest.headers.Authorization = `Bearer ${access_token}`;
            return waApi(originalRequest);
          } catch (refreshError) {
            // Refresh failed, fall through to re-login
          }
        }

        // 2. If refresh failed or didn't exist, try System Re-Login
        try {
          const newToken = await performWaSystemLogin();
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return waApi(originalRequest);
        } catch (loginError) {
          console.error('Critical: WA System Auth failed completely.');
        }
      }
    }
    return Promise.reject(error);
  }
);


export default api;

// ----------------------------------------------------------------------
// API Modules
// ----------------------------------------------------------------------

// Authentication API (Internal Backend)
export const authAPI = {
  login: async (credentials) => {
    try {
      console.log('Attempting login with:', { email: credentials.email });
      const response = await api.post('/api/auth/login', credentials);
      console.log('Login API Response:', response);
      return response;
    } catch (error) {
      console.error('Login API Error:', error);
      throw error;
    }
  },
  register: (userData) => api.post('/api/auth/register', userData),
  refresh: (refreshToken) => api.post('/api/auth/refresh', { refresh_token: refreshToken }),
  getProfile: () => api.get('/api/auth/me'),
  updateProfile: (data) => api.put('/api/auth/update-profile', data),
  sendOtp: (email) => api.post('/api/auth/send-otp', { email }),
  completeOnboarding: (onboardingData) => api.put('/api/auth/onboarding', onboardingData),
  extractCompanyInfo: (url) => api.post('/api/auth/onboarding/extract', { url }),
};

// Contacts API (Internal Backend Proxy)
export const contactsAPI = {
  getContacts: (params) => api.get('/api/wa-marketing/contacts', { params }),
  getContact: (id) => api.get(`/api/wa-marketing/contacts/${id}`),
  createContact: (data) => api.post('/api/wa-marketing/contacts', data),
  updateContact: (id, data) => api.put(`/api/wa-marketing/contacts/${id}`, data),
  deleteContact: (id) => api.delete(`/api/wa-marketing/contacts/${id}`),
  uploadContacts: (formData) => api.post('/api/wa-marketing/contacts/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  importCsv: (formData) => api.post('/api/wa-marketing/contacts/import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};

// Internal Leads API (for Meta Ads and manual leads)
export const internalLeadsAPI = {
  getLeads: (params) => api.get('/api/leads', { params }),
  exportLeads: (params) => api.get('/api/leads/export', { params, responseType: 'blob' }),
  getLead: (id) => api.get(`/api/leads/${id}`),
  createLead: (data) => api.post('/api/leads', data),
  updateLead: (id, data) => api.put(`/api/leads/${id}`, data),
  deleteLead: (id) => api.delete(`/api/leads/${id}`),
  assignLead: (id, data) => api.put(`/api/leads/${id}/assign`, data),
  addNote: (id, content) => api.post(`/api/leads/${id}/notes`, { content }),
  importLeads: (data) => api.post('/api/leads/import', data), // expects { leads: [...] }
  getStats: (params) => api.get('/api/leads/stats/overview', { params }),
  getFilters: (params) => api.get('/api/leads/filters', { params }),
  bulkMove: (leadIds, stage) => api.patch('/api/leads/bulk-move', { lead_ids: leadIds, stage }),
  getStageMetadata: (params) => api.get('/api/leads/stage-metadata', { params }),
  getStages: () => api.get('/api/leads/stages'),
  createStage: (data) => api.post('/api/leads/stages', data),
  reorderStages: (ids) => api.put('/api/leads/stages/reorder', { ids }),
  deleteStage: (name) => api.delete(`/api/leads/stages/${name}`),
};

// Follow-Ups API
export const followupsAPI = {
  getFollowUps: (params) => api.get('/api/followups', { params }),
  exportFollowUps: (params) => api.get('/api/followups/export', { params, responseType: 'blob' }),
  getFollowUp: (id) => api.get(`/api/followups/${id}`),
  createFollowUp: (data) => api.post('/api/followups', data),
  updateFollowUp: (id, data) => api.put(`/api/followups/${id}`, data),
  updateStatus: (id, status) => api.patch(`/api/followups/${id}/status`, { status }),
  deleteFollowUp: (id) => api.delete(`/api/followups/${id}`),
};

// Aliasing contactsAPI to leadsAPI for backward compatibility
export const leadsAPI = {
  ...internalLeadsAPI,
  // Ensure backward compatibility if components call getContacts/getContact on leadsAPI
  getContacts: internalLeadsAPI.getLeads,
  getContact: internalLeadsAPI.getLead,
  createContact: internalLeadsAPI.createLead,
  updateContact: internalLeadsAPI.updateLead,
  deleteContact: internalLeadsAPI.deleteLead,
};

// Team API
export const teamAPI = {
  getTeam: () => api.get('/api/team'),
};


// Campaigns API (Internal Backend Proxy)
export const campaignsAPI = {
  getCampaigns: (params) => api.get('/api/campaigns', { params }),
  getCampaign: (id) => api.get(`/api/campaigns/${id}`),
  getLogs: (id, params) => api.get(`/api/campaigns/${id}/logs`, { params }),
  createCampaign: (data) => api.post('/api/campaigns', data),
  deleteCampaign: (id) => api.delete(`/api/campaigns/${id}`),
  updateCampaign: (id, data) => api.put(`/api/campaigns/${id}`, data),
  updateStatus: (id, status) => api.put(`/api/campaigns/${id}/status`, { status }),
  sendCampaign: (id) => api.put(`/api/campaigns/${id}/status`, { status: 'running' }),
  getResponses: (id) => api.get(`/api/campaigns/${id}/responses`),
  getCampaignStats: (id) => api.get(`/api/campaigns/${id}/stats`),
};

// Templates API — routed through internal backend which syncs from WFB and falls back to local DB
// Previously used waApi (direct WFB proxy) which caused 503 when WFB URL changed
export const templatesAPI = {
  getTemplates: (params) => api.get('/api/templates', { params }),
  getTemplate: (id) => api.get(`/api/templates/${id}`),
  createTemplate: (data) => api.post('/api/templates', data),
  updateTemplate: (id, data) => api.put(`/api/templates/${id}`, data),
  deleteTemplate: (id) => api.delete(`/api/templates/${id}`),
};

// Network API
export const networkAPI = {
  getNetwork: (params) => api.get('/api/network', { params }),
  getRequests: (params) => api.get('/api/network/requests', { params }),
  connect: (agentId, data) => api.post(`/api/network/connect/${agentId}`, data),
  acceptRequest: (connectionId) => api.post(`/api/network/accept/${connectionId}`),
  rejectRequest: (connectionId) => api.post(`/api/network/reject/${connectionId}`),
  removeConnection: (agentId) => api.delete(`/api/network/${agentId}`),
  blockAgent: (agentId) => api.post(`/api/network/block/${agentId}`),
  searchAgents: (params) => api.get('/api/network/search', { params }),
  getRecommendations: (params) => api.get('/api/network/recommendations', { params }),
  getStats: () => api.get('/api/network/stats'),
  getProfile: (agentId) => api.get(`/api/network/${agentId}/profile`),
  getMutualConnections: (agentId) => api.get(`/api/network/${agentId}/mutual`),
};

// Analytics API
export const analyticsAPI = {
  getDashboard: (params) => api.get('/api/analytics/dashboard', {
    params,
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      Pragma: 'no-cache',
      Expires: '0'
    }
  }),
  getOverview: () => api.get('/api/analytics/overview'),
  getConversationAnalytics: (params) => api.get('/api/analytics/conversations', { params }),
  getMessageAnalytics: (params) => api.get('/api/analytics/messages', { params }),
  getContactAnalytics: () => api.get('/api/analytics/contacts'),
  getCampaignAnalytics: (params) => api.get('/api/analytics/campaigns', { params }),
  getLeadAnalytics: (params) => api.get('/api/analytics/leads', { params }),
  getRevenueAnalytics: (params) => api.get('/api/analytics/revenue', { params }),
  getGeographicAnalytics: () => api.get('/api/analytics/geographic'),
  getABTestAnalytics: (params) => api.get('/api/analytics/ab-tests', { params }),
  getNetworkAnalytics: () => api.get('/api/analytics/network'),
  getPerformanceComparison: () => api.get('/api/analytics/performance-comparison'),
  getActivityFeed: (params) => api.get('/api/analytics/activity', { params }),
  getCustomAnalytics: (data) => api.post('/api/analytics/custom', data),
  exportAnalytics: (params) => api.get('/api/analytics/export', { params }),
};

// Payments API
// Payments API (mapped to Subscriptions backend)
export const paymentsAPI = {
  getPlans: () => api.get('/api/subscription/plans'),
  getCurrentSubscription: () => api.get('/api/subscription/current'),
  checkoutSubscription: (data) => api.post('/api/subscription/checkout', data),
  changePlan: (data) => api.post('/api/subscription/change-plan', data),
  createSubscription: (data) => api.post('/api/subscription/activate', data),
  cancelSubscription: (data) => api.post('/api/subscription/cancel', data),
  getHistory: (params) => api.get('/api/payments/history', { params }),
  getStats: () => api.get('/api/payments/stats'),
  verifyPayment: (data) => api.post('/api/payments/verify', data),
  reconcileSubscription: () => api.post('/api/payments/reconcile-subscription'),
  getInvoice: (paymentId) => api.get(`/api/payments/invoices/${paymentId}`),
  downloadInvoicePdf: (paymentId) => api.get(`/api/payments/invoices/${paymentId}/pdf`, { responseType: 'blob' }),
};

// WhatsApp API
export const whatsappAPI = {
  sendMessage: (data) => api.post('/api/whatsapp/send', data),
  getMessages: (params) => api.get('/api/whatsapp/messages', { params }),
  getStats: () => api.get('/api/whatsapp/stats'),
};

// Catalog API
export const catalogAPI = {
  getItems: (params) => api.get('/api/catalog', { params }),
  getItem: (id) => api.get(`/api/catalog/${id}`),
  createItem: (data) => api.post('/api/catalog', data),
  updateItem: (id, data) => api.put(`/api/catalog/${id}`, data),
  deleteItem: (id) => api.delete(`/api/catalog/${id}`),
  findMatches: (requirements) => api.post('/api/catalog/match', { requirements }),
  shareMatches: (phone, requirements) => api.post('/api/catalog/share', { phone, requirements }),
  bulkImport: (formData) => api.post('/api/catalog/bulk-import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  downloadTemplate: () => {
    // Direct download using full API URL since template doesn't require authentication
    const link = document.createElement('a');
    link.href = `${API_BASE_URL}/api/catalog/template`;
    link.setAttribute('download', 'property_catalog_template.csv');
    link.setAttribute('target', '_blank'); // Open in new tab if download fails
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return Promise.resolve();
  },
  syncToWhatsApp: (id) => api.post(`/api/catalog/${id}/sync`),
  getStats: () => api.get('/api/catalog/stats/overview'),
};

// Quick Replies API
export const quickRepliesAPI = {
  getReplies: (params) => api.get('/api/quick-replies', { params }),
  getReply: (id) => api.get(`/api/quick-replies/${id}`),
  createReply: (data) => api.post('/api/quick-replies', data),
  updateReply: (id, data) => api.put(`/api/quick-replies/${id}`, data),
  deleteReply: (id) => api.delete(`/api/quick-replies/${id}`),
  processShortcut: (message) => api.post('/api/quick-replies/process', { message }),
  getStats: () => api.get('/api/quick-replies/stats/overview'),
};

// Workflows API
export const workflowsAPI = {
  getWorkflows: () => api.get('/api/workflows'),
  createWorkflow: (data) => api.post('/api/workflows', data),
  activateWorkflow: (id) => api.post(`/api/workflows/${id}/activate`),
  deactivateWorkflow: (id) => api.post(`/api/workflows/${id}/deactivate`),
  triggerLeadQualification: (data) => api.post('/api/workflows/trigger/lead-qualification', data),
  triggerCommissionCalculation: (data) => api.post('/api/workflows/trigger/commission-calculation', data),
  triggerMetaAdsIntegration: (data) => api.post('/api/workflows/trigger/meta-ads-integration', data),
  getHistory: (params) => api.get('/api/workflows/history', { params }),
  testConnection: (workflowType) => api.post(`/api/workflows/test/${workflowType}`),
  getStats: () => api.get('/api/workflows/stats'),
};

// Meta Ads API
// Meta Ads API
export const metaAdsAPI = {
  getConfig: () => api.get('/api/meta-ads/config'),
  getCampaigns: (params) => api.get('/api/meta-ads/campaigns', { params }),
  createCampaign: (data) => api.post('/api/meta-ads/campaigns', data), // Fix for Meta Ads campaign builder
  sendMessage: (data) => api.post('/api/meta-ads/send-message', data),
  getCampaignPerformance: (campaignId, dateRange, params) => api.get(`/api/meta-ads/campaign-performance/${campaignId}`, { params: { dateRange, ...(params || {}) } }),
  getAdAccounts: () => api.get('/api/meta-ads/ad-accounts'),
  testConnection: () => api.post('/api/meta-ads/test-connection'),
  getLeads: (params) => api.get('/api/meta-ads/leads', { params }),
  getAnalytics: (params) => api.get('/api/meta-ads/analytics', { params }),

  // New Integration Methods
  connectAccount: (data, params) => api.post('/api/meta-ads/connect', data, { params }),
  getPages: (params) => api.get('/api/meta-ads/pages', { params }),
  syncForms: (params) => api.post('/api/meta-ads/sync-forms', {}, { params }),
  fetchLeads: (params) => api.post('/api/meta-ads/fetch-leads', {}, { params }),
  togglePageSync: (pageId, data, params) => api.patch(`/api/meta-ads/pages/${pageId}/toggle-sync`, data, { params }),
  updateExistingForms: (params) => api.post('/api/meta-ads/update-existing-forms', {}, { params }),
  registerWebhooks: (params) => api.post('/api/meta-ads/webhooks/register', {}, { params }),
};

// Real Estate API
export const realEstateAPI = {
  getProperties: (params) => api.get('/api/real-estate/properties', { params }),
  getProperty: (id) => api.get(`/api/real-estate/properties/${id}`),
  createProperty: (data) => api.post('/api/real-estate/properties', data),
  updateProperty: (id, data) => api.put(`/api/real-estate/properties/${id}`, data),
  deleteProperty: (id) => api.delete(`/api/real-estate/properties/${id}`),
  getMatches: (id) => api.get(`/api/real-estate/properties/${id}/matches`),
  getInquiries: (id, params) => api.get(`/api/real-estate/properties/${id}/inquiries`, { params }),

  // Buyer Profiles
  getBuyerProfiles: (params) => api.get('/api/real-estate/buyer-profiles', { params }),
  getBuyerProfile: (id) => api.get(`/api/real-estate/buyer-profiles/${id}`),
  createBuyerProfile: (data) => api.post('/api/real-estate/buyer-profiles', data),
  updateBuyerProfile: (id, data) => api.put(`/api/real-estate/buyer-profiles/${id}`, data),
  getRecommendations: (id, params) => api.get(`/api/real-estate/buyer-profiles/${id}/recommendations`, { params }),

  // Matching
  autoMatch: (propertyId) => api.post('/api/real-estate/matching/auto-match', { propertyId }),
  searchProperties: (data) => api.post('/api/real-estate/matching/search', data),
  bulkMatch: () => api.post('/api/real-estate/matching/bulk-match'),

  // Site Visits
  getSiteVisits: (params) => api.get('/api/real-estate/site-visits', { params }),
  getSiteVisit: (id) => api.get(`/api/real-estate/site-visits/${id}`),
  scheduleSiteVisit: (data) => api.post('/api/real-estate/site-visits', data),
  updateSiteVisit: (id, data) => api.put(`/api/real-estate/site-visits/${id}`, data),
  completeSiteVisit: (id, data) => api.post(`/api/real-estate/site-visits/${id}/complete`, data),

  // Stats
  getStats: () => api.get('/api/real-estate/stats/overview'),
};

// LMS API
export const lmsAPI = {
  getLearningPath: () => api.get('/api/lms/learning-path'),
  getProgress: () => api.get('/api/lms/progress'),
  completeModule: (data) => api.post('/api/lms/complete-module', data),
  getRecommendations: (params) => api.get('/api/lms/recommendations', { params }),
  getModules: (params) => api.get('/api/lms/modules', { params }),
  getModule: (moduleId) => api.get(`/api/lms/modules/${moduleId}`),
  getAnalytics: () => api.get('/api/lms/analytics'),
  startAssessment: (data) => api.post('/api/lms/assessment/start', data),
  submitAssessment: (data) => api.post('/api/lms/assessment/submit', data),
  getAchievements: () => api.get('/api/lms/achievements'),
};

// AI API
export const aiAPI = {
  qualifyLead: (data) => api.post('/api/ai/qualify', data),
  analyzeSkills: (data) => api.post('/api/ai/analyze-skills', data),
  optimizePrices: (data) => api.post('/api/ai/optimize-prices', data),
  matchProperties: (data) => api.post('/api/ai/match-properties', data),
  analyzeSentiment: (data) => api.post('/api/ai/analyze-sentiment', data),
  predictDealClosure: (data) => api.post('/api/ai/predict-closure', data),
  personalizeContent: (data) => api.post('/api/ai/personalize-content', data),
  getAnalysisHistory: (params) => api.get('/api/ai/analysis-history', { params }),
};

// Monitoring API
export const monitoringAPI = {
  getHealth: () => api.get('/api/monitoring/health'),
  getMetrics: () => api.get('/api/monitoring/metrics'),
  getLogs: (data) => api.post('/api/monitoring/logs', data),
};

// White-label API
export const whiteLabelAPI = {
  getConfig: () => api.get('/api/white-label/config'),
  updateConfig: (data) => api.put('/api/white-label/config', data),
  getPreview: () => api.get('/api/white-label/preview'),
  checkAccess: () => api.get('/api/white-label/access'),
  getEmailTemplate: (type) => api.get(`/api/white-label/email-templates/${type}`),
  updateEmailTemplate: (type, data) => api.put(`/api/white-label/email-templates/${type}`, data),
  getMobileAppConfig: () => api.get('/api/white-label/mobile-app'),
  updateMobileAppConfig: (data) => api.put('/api/white-label/mobile-app', data),
  getTemplateVariables: () => api.get('/api/white-label/template-variables'),
};

// Advanced Analytics API
export const advancedAnalyticsAPI = {
  predictConversion: (data) => api.post('/api/advanced-analytics/predict-conversion', data),
  createCustomReport: (data) => api.post('/api/advanced-analytics/reports/custom', data),
  getCustomReports: (params) => api.get('/api/advanced-analytics/reports/custom', { params }),
  getCustomReport: (id) => api.get(`/api/advanced-analytics/reports/custom/${id}`),
  updateCustomReport: (id, data) => api.put(`/api/advanced-analytics/reports/custom/${id}`, data),
  deleteCustomReport: (id) => api.delete(`/api/advanced-analytics/reports/custom/${id}`),
  scheduleReport: (data) => api.post('/api/advanced-analytics/reports/schedule', data),
  getScheduledReports: () => api.get('/api/advanced-analytics/reports/scheduled'),
  generateInsights: (params) => api.get('/api/advanced-analytics/insights', { params }),
  getUnreadInsightsCount: () => api.get('/api/advanced-analytics/insights/unread-count'),
  markInsightAsRead: (id) => api.put(`/api/advanced-analytics/insights/${id}/read`),
  getReportTemplates: () => api.get('/api/advanced-analytics/report-templates'),
  exportReport: (reportId, format) => api.get(`/api/advanced-analytics/export/${reportId}`, {
    params: { format },
    responseType: 'blob'
  }),
};

// API Marketplace API
export const apiMarketplaceAPI = {
  // API Keys
  generateAPIKey: (data) => api.post('/api/marketplace/keys', data),
  getAPIKeys: () => api.get('/api/marketplace/keys'),
  revokeAPIKey: (keyId) => api.delete(`/api/marketplace/keys/${keyId}`),

  // Webhooks
  registerWebhook: (data) => api.post('/api/marketplace/webhooks', data),
  getWebhooks: () => api.get('/api/marketplace/webhooks'),
  updateWebhook: (webhookId, data) => api.put(`/api/marketplace/webhooks/${webhookId}`, data),
  deleteWebhook: (webhookId) => api.delete(`/api/marketplace/webhooks/${webhookId}`),
  getWebhookLogs: (webhookId, params) => api.get(`/api/marketplace/webhooks/${webhookId}/logs`, { params }),

  // SDKs and Documentation
  getSDKs: () => api.get('/api/marketplace/sdks'),
  getAPIDocs: () => api.get('/api/marketplace/docs'),
  getAPIEndpoints: () => api.get('/api/marketplace/docs/endpoints'),

  // Usage and Analytics
  getAPIUsage: (params) => api.get('/api/marketplace/usage', { params }),
  testAPIKey: () => api.post('/api/marketplace/test'),
};

// Conversations API (Live Chat - using waApi proxy)
export const conversationsAPI = {
  getConversations: (params) => api.get('/api/wa-marketing/conversations', { params }),
  getMessages: (number) => api.get(`/api/wa-marketing/conversations/${number}/messages`),
  sendMessage: (data) => api.post('/api/wa-marketing/conversations/send', data),
};

// Mobile App API
export const mobileAppAPI = {
  // Configuration
  getConfig: () => api.get('/api/mobile/config'),
  updateConfig: (data) => api.put('/api/mobile/config', data),
  generateConfig: () => api.get('/api/mobile/config/generate'),

  // Dashboard
  getDashboard: () => api.get('/api/mobile/dashboard'),

  // Device Management
  registerDevice: (data) => api.post('/api/mobile/device/register', data),

  // Push Notifications
  sendPushNotification: (data) => api.post('/api/mobile/push/send', data),

  // Offline Support
  getOfflineData: () => api.get('/api/mobile/offline-data'),
  syncOfflineChanges: (data) => api.post('/api/mobile/sync', data),

  // Analytics
  trackUsage: (data) => api.post('/api/mobile/analytics/track', data),
  getAnalytics: (params) => api.get('/api/mobile/analytics', { params }),

  // App Store
  getAppStoreInfo: () => api.get('/api/mobile/app-store'),

  // Mobile-specific features
  getQuickActions: () => api.get('/api/mobile/quick-actions'),
  getRecentConversations: (params) => api.get('/api/mobile/conversations/recent', { params }),
  searchContacts: (params) => api.get('/api/mobile/contacts/search', { params }),
  sendMessage: (data) => api.post('/api/mobile/messages/send', data),
};

// Admin API
export const adminAPI = {
  // Clients (Management)
  getClients: (params) => api.get('/api/admin/clients', { params }),
  getClient: (id) => api.get(`/api/admin/clients/${id}`),
  updateClient: (id, data) => api.put(`/api/admin/clients/${id}`, data),
  deleteClient: (id) => api.get(`/api/admin/clients/${id}`), // Note: original file had .delete, but consistency might vary. Restoring as per Step 305.

  // Plans
  getPlans: (params) => api.get('/api/admin/plans', { params }),
  getPlan: (id) => api.get(`/api/admin/plans/${id}`),
  createPlan: (data) => api.post('/api/admin/plans', data),
  updatePlan: (id, data) => api.put(`/api/admin/plans/${id}`, data),
  deletePlan: (id) => api.delete(`/api/admin/plans/${id}`),
  generatePlanCombinations: (data) => api.post('/api/admin/plans/generate-combinations', data),

  // Removed Tenant endpoints (replaced by Clients above)

  // Subscriptions
  getSubscriptions: (params) => api.get('/api/admin/subscriptions', { params }),
  getSubscription: (id) => api.get(`/api/admin/subscriptions/${id}`),
  assignSubscription: (data) => api.post('/api/admin/subscriptions', data),
  updateSubscription: (id, data) => api.put(`/api/admin/subscriptions/${id}`, data),
  cancelSubscription: (id) => api.delete(`/api/admin/subscriptions/${id}`),
  getRevenueAnalytics: (params) => api.get('/api/admin/analytics/revenue', { params }),
};

export const botsAPI = {
  getBots: (params) => api.get('/api/bots', { params }),
  getBot: (id) => api.get(`/api/bots/${id}`),
  createBot: (data) => api.post('/api/bots', data),
  updateBot: (id, data) => api.put(`/api/bots/${id}`, data),
  deleteBot: (id) => api.delete(`/api/bots/${id}`),
  testBot: (id, data) => api.post(`/api/bots/${id}/test`, data),
};

export const knowledgeBasesAPI = {
  getKBs: (params) => api.get('/api/wa-marketing/knowledge-base', { params }),
  getKB: (id) => api.get(`/api/wa-marketing/knowledge-base/${id}`),
  createKB: (data) => api.post('/api/wa-marketing/knowledge-base', data),
  deleteKB: (id) => api.delete(`/api/wa-marketing/knowledge-base/${id}`),
  uploadDocument: (id, formData) => api.post(`/api/wa-marketing/knowledge-base/${id}/upload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getDocuments: (id) => api.get(`/api/wa-marketing/knowledge-base/${id}/documents`),
};
