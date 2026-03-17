import axios from 'axios';

// Base URL for all API requests
const API_BASE_URL = 'http://localhost:8080/api';

// Create axios instance with base URL
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Auth APIs
export const registerUser = (userData) => {
  return api.post('/users/register', userData);
};

export const loginUser = (loginData) => {
  return api.post('/users/login', loginData);
};

export const getUserProfile = (upiId) => {
  return api.get(`/users/profile/${upiId}`);
};

// Wallet APIs
export const getWalletBalance = (upiId) => {
  return api.get(`/wallet/${upiId}`);
};

export const addMoney = (walletData) => {
  return api.post('/wallet/add', walletData);
};

// Transaction APIs
export const sendMoney = (transactionData) => {
  return api.post('/transaction/send', transactionData);
};

export const getTransactionHistory = (upiId) => {
  return api.get(`/transaction/history/${upiId}`);
};

export default api;
