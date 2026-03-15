import * as admin from 'firebase-admin';
import {
  Change,
  FirestoreEvent,
  onDocumentCreated,
  onDocumentUpdated,
  QueryDocumentSnapshot,
} from 'firebase-functions/v2/firestore';
import {
  CallableRequest,
  HttpsError,
  onCall,
} from 'firebase-functions/v2/https';

admin.initializeApp();

const db = admin.firestore();
const messaging = admin.messaging();

type NotificationType =
  | 'connection_request'
  | 'connection_accepted'
  | 'lecture_reminder'
  | 'poll_open';

interface UserDoc {
  firstName?: string;
  lastName?: string;
  fcmToken?: string;
  role?: 'attendee' | 'speaker' | 'admin';
}

interface ConnectionDoc {
  fromUserId: string;
  toUserId: string;
  status: 'pending' | 'accepted' | 'declined';
}

interface LectureTopicDoc {
  id: string;
  title: string;
  voteCount: number;
}

interface LectureDoc {
  title?: string;
  location?: string;
  speakerId?: string;
  speakerName?: string;
  topics?: LectureTopicDoc[];
  totalVotes?: number;
}

interface NotificationPayload {
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, string>;
}

interface LectureNotificationRequest {
  lectureId: string;
}

function getUserDisplayName(user: UserDoc): string {
  return [user.firstName ?? '', user.lastName ?? ''].join(' ').trim() || 'Ucesnik';
}

async function getUser(userId: string): Promise<UserDoc | null> {
  const snapshot = await db.collection('users').doc(userId).get();
  if (!snapshot.exists) {
    return null;
  }

  return snapshot.data() as UserDoc;
}

async function createNotificationRecord(
  userId: string,
  payload: NotificationPayload
): Promise<void> {
  await db.collection('notifications').add({
    userId,
    type: payload.type,
    title: payload.title,
    body: payload.body,
    data: payload.data ?? {},
    read: false,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });
}

async function sendPushToUser(
  userId: string,
  payload: NotificationPayload
): Promise<boolean> {
  const user = await getUser(userId);
  if (!user) {
    return false;
  }

  await createNotificationRecord(userId, payload);

  if (!user.fcmToken) {
    return false;
  }

  await messaging.send({
    token: user.fcmToken,
    notification: {
      title: payload.title,
      body: payload.body,
    },
    data: payload.data ?? {},
    android: {
      priority: 'high',
      notification: {
        sound: 'default',
      },
    },
    apns: {
      payload: {
        aps: {
          sound: 'default',
          badge: 1,
        },
      },
    },
  });

  return true;
}

async function sendPushToUsers(
  userIds: string[],
  payload: NotificationPayload
): Promise<number> {
  const uniqueUserIds = [...new Set(userIds)];
  const results = await Promise.all(
    uniqueUserIds.map(async (userId) => {
      try {
        return await sendPushToUser(userId, payload);
      } catch (error) {
        console.error(`Notification delivery failed for user ${userId}`, error);
        return false;
      }
    })
  );

  return results.filter(Boolean).length;
}

async function assertAdmin(request: CallableRequest<unknown>): Promise<string> {
  const callerUid = request.auth?.uid;
  if (!callerUid) {
    throw new HttpsError('unauthenticated', 'Morate biti prijavljeni.');
  }

  const caller = await getUser(callerUid);
  if (caller?.role !== 'admin') {
    throw new HttpsError('permission-denied', 'Samo admin moze da salje notifikacije.');
  }

  return callerUid;
}

function getLectureId(request: CallableRequest<LectureNotificationRequest>): string {
  const lectureId = request.data?.lectureId?.trim();
  if (!lectureId) {
    throw new HttpsError('invalid-argument', 'lectureId je obavezan.');
  }

  return lectureId;
}

async function getLecture(lectureId: string): Promise<LectureDoc> {
  const lectureSnapshot = await db.collection('lectures').doc(lectureId).get();
  if (!lectureSnapshot.exists) {
    throw new HttpsError('not-found', 'Predavanje nije pronadjeno.');
  }

  return lectureSnapshot.data() as LectureDoc;
}

async function getAudienceUserIds(excludedUserIds: string[] = []): Promise<string[]> {
  const excluded = new Set(excludedUserIds);
  const usersSnapshot = await db.collection('users').get();

  return usersSnapshot.docs
    .map((docSnapshot) => ({
      id: docSnapshot.id,
      data: docSnapshot.data() as UserDoc,
    }))
    .filter(({ id, data }) => data.role !== 'admin' && !excluded.has(id))
    .map(({ id }) => id);
}

export const onConnectionRequest = onDocumentCreated(
  'connections/{connId}',
  async (
    event: FirestoreEvent<QueryDocumentSnapshot | undefined, { connId: string }>
  ) => {
    const connection = event.data?.data() as ConnectionDoc | undefined;
    if (!connection || connection.status !== 'pending') {
      return;
    }

    const fromUser = await getUser(connection.fromUserId);
    if (!fromUser) {
      return;
    }

    await sendPushToUser(connection.toUserId, {
      type: 'connection_request',
      title: 'Novi zahtev za konekciju',
      body: `${getUserDisplayName(fromUser)} zeli da se poveze sa vama.`,
      data: {
        type: 'connection_request',
        fromUserId: connection.fromUserId,
      },
    });
  }
);

export const onConnectionAccepted = onDocumentUpdated(
  'connections/{connId}',
  async (
    event: FirestoreEvent<
      Change<QueryDocumentSnapshot> | undefined,
      { connId: string }
    >
  ) => {
    const before = event.data?.before.data() as ConnectionDoc | undefined;
    const after = event.data?.after.data() as ConnectionDoc | undefined;

    if (!before || !after) {
      return;
    }

    if (before.status === after.status || after.status !== 'accepted') {
      return;
    }

    const targetUser = await getUser(after.toUserId);
    if (!targetUser) {
      return;
    }

    await sendPushToUser(after.fromUserId, {
      type: 'connection_accepted',
      title: 'Konekcija prihvacena',
      body: `${getUserDisplayName(targetUser)} je prihvatio/la vas zahtev.`,
      data: {
        type: 'connection_accepted',
        userId: after.toUserId,
      },
    });
  }
);

export const sendLectureReminder = onCall<LectureNotificationRequest>(
  async (request: CallableRequest<LectureNotificationRequest>) => {
    await assertAdmin(request);

    const lectureId = getLectureId(request);
    const lecture = await getLecture(lectureId);
    const recipients = await getAudienceUserIds();

    const sent = await sendPushToUsers(recipients, {
      type: 'lecture_reminder',
      title: 'Predavanje uskoro pocinje',
      body: `${lecture.title ?? 'Predavanje'} pocinje za 15 minuta u ${lecture.location ?? 'sali'}.`,
      data: {
        type: 'lecture_reminder',
        lectureId,
      },
    });

    return { sent };
  }
);

export const sendPollOpenNotification = onCall<LectureNotificationRequest>(
  async (request: CallableRequest<LectureNotificationRequest>) => {
    await assertAdmin(request);

    const lectureId = getLectureId(request);
    const lecture = await getLecture(lectureId);
    const recipients = await getAudienceUserIds(lecture.speakerId ? [lecture.speakerId] : []);

    const sent = await sendPushToUsers(recipients, {
      type: 'poll_open',
      title: 'Glasanje je otvoreno',
      body: `Glasajte za teme predavanja ${lecture.title ?? ''}.`,
      data: {
        type: 'poll_open',
        lectureId,
      },
    });

    return { sent };
  }
);
