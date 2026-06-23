import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../services/api.js';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user:        null,
      accessToken: null,
      isLoading:   false,
      isAuth:      false,

      setAuth: (user, accessToken) => {
        localStorage.setItem('accessToken', accessToken);
        set({ user, accessToken, isAuth: true });
      },

      clearAuth: () => {
        localStorage.removeItem('accessToken');
        set({ user: null, accessToken: null, isAuth: false });
      },

      fetchMe: async () => {
        set({ isLoading: true });
        try {
          const { data } = await api.get('/users/me');
          set({ user: data.data, isAuth: true });
        } catch {
          get().clearAuth();
        } finally {
          set({ isLoading: false });
        }
      },

      logout: async () => {
        try {
          await api.post('/auth/logout');
        } catch { /* ignore */ }
        get().clearAuth();
      },

      updateUser: (updates) =>
        set((state) => ({ user: { ...state.user, ...updates } })),
    }),
    {
      name: 'wc-auth', // localStorage key
      partialize: (state) => ({ user: state.user, accessToken: state.accessToken, isAuth: state.isAuth }),
    }
  )
);

export default useAuthStore;
