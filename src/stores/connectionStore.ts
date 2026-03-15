import { create } from 'zustand';
import type { ConnectionWithUser } from '../types';

interface ConnectionState {
  connections: ConnectionWithUser[];
  isLoading: boolean;
  setConnections: (connections: ConnectionWithUser[]) => void;
  setLoading: (loading: boolean) => void;
  updateConnection: (connection: ConnectionWithUser) => void;
  removeConnection: (id: string) => void;
}

export const useConnectionStore = create<ConnectionState>((set) => ({
  connections: [],
  isLoading: false,

  setConnections: (connections) => set({ connections }),
  setLoading: (isLoading) => set({ isLoading }),

  updateConnection: (updated) =>
    set((state) => ({
      connections: state.connections.map((c) =>
        c.id === updated.id ? updated : c
      ),
    })),

  removeConnection: (id) =>
    set((state) => ({
      connections: state.connections.filter((c) => c.id !== id),
    })),
}));
