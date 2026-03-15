import { create } from 'zustand';
import type { User } from '../types';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isDevSession: boolean;
  setUser: (user: User | null) => void;
  setDevUser: (user: User) => void;
  setLoading: (loading: boolean) => void;
  clearUser: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  isDevSession: false,

  setUser: (user) =>
    set({ user, isAuthenticated: user !== null, isLoading: false, isDevSession: false }),

  setDevUser: (user) =>
    set({ user, isAuthenticated: true, isLoading: false, isDevSession: true }),

  setLoading: (isLoading) => set({ isLoading }),

  clearUser: () =>
    set({ user: null, isAuthenticated: false, isLoading: false, isDevSession: false }),
}));
