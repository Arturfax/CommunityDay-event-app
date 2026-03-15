import { useEffect } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../services/firebase';
import { fetchCurrentUser } from '../services/authService';
import { useAuthStore } from '../stores/authStore';

export function useAuth() {
  const { user, isLoading, isAuthenticated, setUser, setLoading, clearUser } =
    useAuthStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      const { isDevSession } = useAuthStore.getState();

      if (firebaseUser) {
        try {
          const userData = await fetchCurrentUser(firebaseUser.uid);
          if (!userData) {
            await signOut(auth);
            clearUser();
            return;
          }

          setUser(userData);
        } catch (error) {
          console.error('Failed to restore authenticated user session:', error);

          try {
            await signOut(auth);
          } catch (signOutError) {
            console.error('Failed to clear invalid authenticated session:', signOutError);
          }

          clearUser();
        }
      } else if (isDevSession) {
        setLoading(false);
      } else {
        clearUser();
      }
    });

    return unsubscribe;
  }, []);

  return { user, isLoading, isAuthenticated };
}
