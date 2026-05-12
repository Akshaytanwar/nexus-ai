// ============================================================
// NexusAI — Auth Store (Zustand)
// Global auth state with persistence
// ============================================================

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/types';
import { api } from '@/services/api';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  fetchMe: () => Promise<void>;
  updateUser: (user: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isLoading: false,
      isAuthenticated: false,

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const result = await api.login(email, password);
          if (result.success && result.data) {
            set({
              user: result.data.user,
              isAuthenticated: true,
              isLoading: false,
            });
          } else {
            throw new Error(result.error || 'Login failed');
          }
        } catch (err) {
          set({ isLoading: false });
          throw err;
        }
      },

      register: async (email, password, name) => {
        set({ isLoading: true });
        try {
          const result = await api.register(email, password, name);
          if (result.success && result.data) {
            api.setToken(result.data.token);
            set({
              user: result.data.user,
              isAuthenticated: true,
              isLoading: false,
            });
          } else {
            throw new Error(result.error || 'Registration failed');
          }
        } catch (err) {
          set({ isLoading: false });
          throw err;
        }
      },

      logout: () => {
        api.clearToken();
        set({ user: null, isAuthenticated: false });
      },

      fetchMe: async () => {
        try {
          const result = await api.getMe();
          if (result.success && result.data) {
            set({ user: result.data, isAuthenticated: true });
          }
        } catch {
          get().logout();
        }
      },

      updateUser: (updates) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        }));
      },
    }),
    {
      name: 'nexus-auth',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
