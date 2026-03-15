import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  where,
  or,
  serverTimestamp,
  getDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import { COLLECTIONS } from '../utils/constants';
import { DEMO_CONNECTIONS, DEMO_USERS } from '../data/demoData';
import type { Connection, ConnectionStatus, ConnectionWithUser, UserPreview } from '../types';

let demoConnections: Connection[] = DEMO_CONNECTIONS.map(cloneConnection);

function cloneConnection(connection: Connection): Connection {
  return {
    ...connection,
    createdAt: new Date(connection.createdAt),
    updatedAt: new Date(connection.updatedAt),
  };
}

function getDemoUser(uid: string): UserPreview | null {
  const user = DEMO_USERS.find((item) => item.uid === uid);
  if (!user) {
    return null;
  }

  return {
    uid: user.uid,
    firstName: user.firstName,
    lastName: user.lastName,
    countryCode: user.countryCode,
    countryName: user.countryName,
    company: user.company,
    position: user.position,
    profileImageUrl: user.profileImageUrl,
    interests: user.interests,
  };
}

async function getUserPreview(uid: string): Promise<UserPreview> {
  const demoUser = getDemoUser(uid);
  if (demoUser) {
    return demoUser;
  }

  const snap = await getDoc(doc(db, COLLECTIONS.USERS, uid));
  if (!snap.exists()) {
    throw new Error(`User preview for "${uid}" was not found.`);
  }

  const d = snap.data() ?? {};
  return {
    uid,
    firstName: d.firstName ?? '',
    lastName: d.lastName ?? '',
    countryCode: d.countryCode ?? '',
    countryName: d.countryName ?? '',
    company: d.company ?? '',
    position: d.position ?? '',
    profileImageUrl: d.profileImageUrl ?? '',
    interests: d.interests ?? [],
  };
}

// ─── Fetch connections for a user ─────────────────────────────────────────────

export async function fetchConnections(userId: string): Promise<ConnectionWithUser[]> {
  let firestoreResults: ConnectionWithUser[] = [];

  try {
    const snap = await getDocs(
      query(
        collection(db, COLLECTIONS.CONNECTIONS),
        or(
          where('fromUserId', '==', userId),
          where('toUserId', '==', userId)
        )
      )
    );

    firestoreResults = await Promise.all(
      snap.docs.map(async (d) => {
        const data = d.data() as Omit<Connection, 'id' | 'createdAt' | 'updatedAt'> & {
          createdAt: { toDate: () => Date };
          updatedAt: { toDate: () => Date };
        };
        const otherUserId =
          data.fromUserId === userId ? data.toUserId : data.fromUserId;
        const user = await getUserPreview(otherUserId);
        return {
          id: d.id,
          ...data,
          createdAt: data.createdAt?.toDate() ?? new Date(),
          updatedAt: data.updatedAt?.toDate() ?? new Date(),
          user,
        } as ConnectionWithUser;
      })
    );
  } catch (error) {
    console.error('Failed to fetch Firestore connections:', error);
  }

  const localResults = await Promise.all(
    demoConnections
      .filter((connection) => connection.fromUserId === userId || connection.toUserId === userId)
      .map(async (connection) => {
        const otherUserId =
          connection.fromUserId === userId ? connection.toUserId : connection.fromUserId;
        const user = await getUserPreview(otherUserId);
        return {
          ...connection,
          user,
        } as ConnectionWithUser;
      })
  );

  return [...firestoreResults, ...localResults].sort(
    (left, right) => right.updatedAt.getTime() - left.updatedAt.getTime()
  );
}

// ─── Get connection status between two users ──────────────────────────────────

export async function getConnectionBetween(
  userId: string,
  otherUserId: string
): Promise<Connection | null> {
  const localConnection = demoConnections.find(
    (connection) =>
      (connection.fromUserId === userId && connection.toUserId === otherUserId) ||
      (connection.fromUserId === otherUserId && connection.toUserId === userId)
  );
  if (localConnection) {
    return localConnection;
  }

  const snap = await getDocs(
    query(
      collection(db, COLLECTIONS.CONNECTIONS),
      where('fromUserId', '==', userId),
      where('toUserId', '==', otherUserId)
    )
  );
  const snap2 = await getDocs(
    query(
      collection(db, COLLECTIONS.CONNECTIONS),
      where('fromUserId', '==', otherUserId),
      where('toUserId', '==', userId)
    )
  );

  const all = [...snap.docs, ...snap2.docs];
  if (all.length === 0) return null;

  const d = all[0];
  const data = d.data();
  return {
    id: d.id,
    ...data,
    createdAt: data.createdAt?.toDate() ?? new Date(),
    updatedAt: data.updatedAt?.toDate() ?? new Date(),
  } as Connection;
}

// ─── Send request ─────────────────────────────────────────────────────────────

export async function sendConnectionRequest(
  fromUserId: string,
  toUserId: string
): Promise<string> {
  if (getDemoUser(toUserId)) {
    const id = `demo-connection-${demoConnections.length + 1}`;
    const now = new Date();
    const connection: Connection = {
      id,
      fromUserId,
      toUserId,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };
    demoConnections = [...demoConnections, connection];
    return id;
  }

  const ref = await addDoc(collection(db, COLLECTIONS.CONNECTIONS), {
    fromUserId,
    toUserId,
    status: 'pending' as ConnectionStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

// ─── Accept / decline ─────────────────────────────────────────────────────────

export async function respondToConnection(
  connectionId: string,
  status: 'accepted' | 'declined'
): Promise<void> {
  const localConnection = demoConnections.find((connection) => connection.id === connectionId);
  if (localConnection) {
    demoConnections = demoConnections.map((connection) =>
      connection.id === connectionId
        ? { ...connection, status, updatedAt: new Date() }
        : connection
    );
    return;
  }

  await updateDoc(doc(db, COLLECTIONS.CONNECTIONS, connectionId), {
    status,
    updatedAt: serverTimestamp(),
  });
}
