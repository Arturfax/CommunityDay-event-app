import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, initializeAuth, type Auth, type Persistence } from 'firebase/auth';
import { getFirestore, initializeFirestore, persistentLocalCache } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';
import { getStorage } from 'firebase/storage';
import { Platform } from 'react-native';

const firebaseConfig = {
  apiKey: 'AIzaSyB833VU2C1IlqCAYN6oy6ZL3NBgh-peq88',
  authDomain: 'communityday-6ef69.firebaseapp.com',
  projectId: 'communityday-6ef69',
  storageBucket: 'communityday-6ef69.firebasestorage.app',
  messagingSenderId: '801843338834',
  appId: '1:801843338834:web:ced38666ec667d79fec98b',
  measurementId: 'G-H1DLGR2HKK'
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

const STORAGE_AVAILABLE_KEY = 'firebase:authUser';

interface ReactNativeAsyncStorageLike {
  setItem(key: string, value: string): Promise<void>;
  getItem(key: string): Promise<string | null>;
  removeItem(key: string): Promise<void>;
}

type PersistenceValue = string | Record<string, unknown>;
type StorageEventListener = () => void;

interface ReactNativePersistence {
  readonly type: 'LOCAL';
  _isAvailable(): Promise<boolean>;
  _set(key: string, value: PersistenceValue): Promise<void>;
  _get<T extends PersistenceValue>(key: string): Promise<T | null>;
  _remove(key: string): Promise<void>;
  _addListener(key: string, listener: StorageEventListener): void;
  _removeListener(key: string, listener: StorageEventListener): void;
}

type ReactNativePersistenceFactory = {
  new (): ReactNativePersistence;
  readonly type: 'LOCAL';
};

function getReactNativePersistence(
  storage: ReactNativeAsyncStorageLike
): Persistence {
  const persistenceFactory: ReactNativePersistenceFactory = class implements ReactNativePersistence {
    static readonly type = 'LOCAL';
    readonly type = 'LOCAL';

    async _isAvailable(): Promise<boolean> {
      try {
        await storage.setItem(STORAGE_AVAILABLE_KEY, '1');
        await storage.removeItem(STORAGE_AVAILABLE_KEY);
        return true;
      } catch {
        return false;
      }
    }

    async _set(key: string, value: PersistenceValue): Promise<void> {
      await storage.setItem(key, JSON.stringify(value));
    }

    async _get<T extends PersistenceValue>(key: string): Promise<T | null> {
      const json = await storage.getItem(key);
      return json ? (JSON.parse(json) as T) : null;
    }

    async _remove(key: string): Promise<void> {
      await storage.removeItem(key);
    }

    _addListener(_key: string, _listener: StorageEventListener): void {}

    _removeListener(_key: string, _listener: StorageEventListener): void {}
  };

  return persistenceFactory as unknown as Persistence;
}

function createAuth(): Auth {
  if (Platform.OS === 'web') {
    return getAuth(app);
  }

  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    return getAuth(app);
  }
}

export const auth = createAuth();

export const db = (() => {
  try {
    return initializeFirestore(app, {
      localCache: persistentLocalCache(),
    });
  } catch {
    return getFirestore(app);
  }
})();

export const storage = getStorage(app);
export const functionsClient = getFunctions(app);

export default app;
