// src/api/index.ts
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ⚠️ Change this to your backend URL
export const BASE_URL = 'https://micro-finance-one.vercel.app';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor - attach token
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('auth_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor - handle errors
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.removeItem('auth_token');
      await AsyncStorage.removeItem('auth_user');
    }
    return Promise.reject(error.response?.data?.error || error.message || 'Something went wrong');
  }
);

// Auth
export const authAPI = {
  login: (email: string, password: string) => api.post('/api/auth/login', { email, password }),
  logout: () => api.post('/api/auth/logout'),
};

// Dashboard
export const dashboardAPI = {
  get: () => api.get('/api/dashboard'),
};

// Parties
export const partiesAPI = {
  list: (params?: any) => api.get('/api/parties', { params }),
  get: (id: string) => api.get(`/api/parties/${id}`),
  create: (data: any) => api.post('/api/parties', data),
  update: (id: string, data: any) => api.put(`/api/parties/${id}`, data),
  sendReminder: (id: string, type: string) => api.post(`/api/parties/${id}/reminder`, { type }),
};

// Loans
export const loansAPI = {
  list: (params?: any) => api.get('/api/loans', { params }),
  get: (id: string) => api.get(`/api/loans/${id}`),
  create: (data: any) => api.post('/api/loans', data),
  close: (id: string) => api.delete(`/api/loans/${id}`),
  changeAgent: (id: string, agentId: string) => api.patch(`/api/loans/${id}/agent`, { agentId }),
  passbookUrl: (id: string) => `${BASE_URL}/api/loans/${id}/passbook`,
};

// Payments
export const paymentsAPI = {
  list: (params?: any) => api.get('/api/payments', { params }),
  create: (data: any) => api.post('/api/payments', data),
  receiptUrl: (id: string) => `${BASE_URL}/api/payments/${id}/receipt`,
};

// Reports
export const reportsAPI = {
  get: (params: any) => api.get('/api/reports', { params }),
  exportUrl: (params: any) => `${BASE_URL}/api/reports?${new URLSearchParams({ ...params, format: 'excel' }).toString()}`,
};

// Agents
export const agentsAPI = {
  list: () => api.get('/api/agents'),
  create: (data: any) => api.post('/api/agents', data),
  update: (data: any) => api.put('/api/agents', data),
  toggle: (id: string, isActive: boolean) => api.patch('/api/agents', { id, isActive }),
};

// Documents
export const docsAPI = {
  agreementUrl: (loanId: string) => `${BASE_URL}/api/documents/agreement/${loanId}`,
  nocUrl: (loanId: string) => `${BASE_URL}/api/documents/noc/${loanId}`,
  closureUrl: (loanId: string) => `${BASE_URL}/api/documents/closure/${loanId}`,
};

export default api;
