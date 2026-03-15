import { useEffect } from 'react';
import { fetchConnections } from '../services/connectionService';
import { useConnectionStore } from '../stores/connectionStore';
import { useAuthStore } from '../stores/authStore';
import type { ConnectionWithUser } from '../types';

export function useConnections() {
  const user = useAuthStore((s) => s.user);
  const { connections, isLoading, setConnections, setLoading } = useConnectionStore();

  useEffect(() => {
    if (user?.uid) loadConnections();
  }, [user?.uid]);

  async function loadConnections() {
    if (!user?.uid) return;
    setLoading(true);
    try {
      const data = await fetchConnections(user.uid);
      setConnections(data);
    } catch (error) {
      console.error('Greška pri učitavanju konekcija:', error);
    } finally {
      setLoading(false);
    }
  }

  const accepted: ConnectionWithUser[] = connections.filter(
    (c) => c.status === 'accepted'
  );

  const pendingReceived: ConnectionWithUser[] = connections.filter(
    (c) => c.status === 'pending' && c.toUserId === user?.uid
  );

  const pendingSent: ConnectionWithUser[] = connections.filter(
    (c) => c.status === 'pending' && c.fromUserId === user?.uid
  );

  return { connections, accepted, pendingReceived, pendingSent, isLoading, reload: loadConnections };
}
