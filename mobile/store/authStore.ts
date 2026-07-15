import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

import { API_URL } from '../constants/api';

type AuthUser = {
  id?: string;
  username?: string;
  email?: string;
  [key: string]: unknown;
};

type AuthResult = {
  success: boolean;
  error?: string;
};

type AuthStore = {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  isCheckingAuth: boolean;
  register: (username: string, email: string, password: string) => Promise<AuthResult>;
  login: (email: string, password: string) => Promise<AuthResult>;
  checkAuth: () => Promise<void>;
  logout: () => Promise<void>;
};

type AuthResponse = {
  data?: {
    user?: AuthUser;
    token?: string;
  };
  message?: string;
};

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong';

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  token: null,
  isLoading: false,
  isCheckingAuth: true,

  register: async (username, email, password) => {
    set({ isLoading: true });

    try {
      const url = `${API_URL}/auth/register`;
      console.log('[Auth] POST', url);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          email,
          password,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const data: AuthResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      const user = data.data?.user;
      const token = data.data?.token;

      if (!user || !token) {
        throw new Error('Invalid authentication response');
      }

      await AsyncStorage.multiSet([
        ['user', JSON.stringify(user)],
        ['token', token],
      ]);

      set({ token, user, isLoading: false });

      return { success: true };
    } catch (error) {
      console.error('[Auth] Register failed:', error);
      set({ isLoading: false });
      return { success: false, error: getErrorMessage(error) };
    }
  },

  login: async (email, password) => {
    set({ isLoading: true });

    try {
      const url = `${API_URL}/auth/login`;
      console.log('[Auth] POST', url);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const data: AuthResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      const user = data.data?.user;
      const token = data.data?.token;

      if (!user || !token) {
        throw new Error('Invalid authentication response');
      }

      await AsyncStorage.multiSet([
        ['user', JSON.stringify(user)],
        ['token', token],
      ]);

      set({ token, user, isLoading: false });

      return { success: true };
    } catch (error) {
      console.error('[Auth] Login failed:', error);
      set({ isLoading: false });
      return { success: false, error: getErrorMessage(error) };
    }
  },

  checkAuth: async () => {
    try {
      const [[, token], [, userJson]] = await AsyncStorage.multiGet(['token', 'user']);
      const user = userJson ? (JSON.parse(userJson) as AuthUser) : null;

      set({ token, user });
    } catch (error) {
      console.log('Auth check failed', error);
    } finally {
      set({ isCheckingAuth: false });
    }
  },

  logout: async () => {
    await AsyncStorage.multiRemove(['token', 'user']);
    set({ token: null, user: null });
  },
}));
