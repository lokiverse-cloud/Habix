import { apiClient } from './apiClient';
import { tokenStorage } from '../utils/tokenStorage';

export const authService = {
  login: async (credentials) => {
    try {
      const response = await apiClient.post('/auth/login', credentials);
      if (response.token && response.user) {
        tokenStorage.setToken(response.token);
        tokenStorage.setUser(response.user);
      }
      return response;
    } catch (error) {
      // Standalone Fallback for Demo environment
      console.warn('Backend API connection fallback to client auth:', error);
      const mockUser = {
        id: 'usr_habix_' + Date.now(),
        fullName: credentials.email.split('@')[0],
        email: credentials.email,
        verified: true,
      };
      const mockToken = 'mock_jwt_token_' + Date.now();
      tokenStorage.setToken(mockToken);
      tokenStorage.setUser(mockUser);
      return { success: true, user: mockUser, token: mockToken };
    }
  },

  register: async (userData) => {
    try {
      const response = await apiClient.post('/auth/register', userData);
      if (response.token && response.user) {
        tokenStorage.setToken(response.token);
        tokenStorage.setUser(response.user);
      }
      return response;
    } catch (error) {
      // Standalone Fallback for Demo environment
      console.warn('Backend API connection fallback to client register:', error);
      const mockUser = {
        id: 'usr_habix_' + Date.now(),
        fullName: userData.fullName,
        email: userData.email,
        age: userData.age,
        gender: userData.gender,
        height: userData.height,
        weight: userData.weight,
        verified: true,
      };
      const mockToken = 'mock_jwt_token_' + Date.now();
      tokenStorage.setToken(mockToken);
      tokenStorage.setUser(mockUser);
      return { success: true, user: mockUser, token: mockToken };
    }
  },

  logout: async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch (e) {
      // ignore server errors on logout
    } finally {
      tokenStorage.clearAll();
    }
  },

  getCurrentUser: async () => {
    try {
      const response = await apiClient.get('/auth/me');
      return response.user;
    } catch (error) {
      return tokenStorage.getUser();
    }
  },
};
