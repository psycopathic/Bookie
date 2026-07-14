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
  user: AuthUser;
  token: string;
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
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          email,
          password,
        }),
      });

      const data: AuthResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      await AsyncStorage.multiSet([
        ['user', JSON.stringify(data.user)],
        ['token', data.token],
      ]);

      set({ token: data.token, user: data.user, isLoading: false });

      return { success: true };
    } catch (error) {
      set({ isLoading: false });
      return { success: false, error: getErrorMessage(error) };
    }
  },

  login: async (email, password) => {
    set({ isLoading: true });

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data: AuthResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      await AsyncStorage.multiSet([
        ['user', JSON.stringify(data.user)],
        ['token', data.token],
      ]);

      set({ token: data.token, user: data.user, isLoading: false });

      return { success: true };
    } catch (error) {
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
