import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  runTransaction,
  increment,
} from 'firebase/firestore';
import { db } from './firebase';
import { COLLECTIONS } from '../utils/constants';
import { DEMO_LECTURES } from '../data/demoData';
import type { Lecture, Vote } from '../types';

let demoLectures: Lecture[] = DEMO_LECTURES.map((lecture) => ({
  ...lecture,
  topics: lecture.topics.map((topic) => ({ ...topic })),
}));

const demoVotes = new Map<string, Set<string>>();

function cloneLecture(lecture: Lecture): Lecture {
  return {
    ...lecture,
    topics: lecture.topics.map((topic) => ({ ...topic })),
  };
}

function getFallbackLectures(): Lecture[] {
  return demoLectures.map(cloneLecture);
}

function isDemoLecture(lectureId: string): boolean {
  return lectureId.startsWith('demo-lecture-');
}

// ─── Fetch lectures ───────────────────────────────────────────────────────────

export async function fetchLectures(): Promise<Lecture[]> {
  try {
    const snap = await getDocs(
      query(collection(db, COLLECTIONS.LECTURES), orderBy('startTime', 'asc'))
    );

    if (snap.empty) {
      return getFallbackLectures();
    }

    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...data,
        id: d.id,
        startTime: data.startTime?.toDate() ?? new Date(),
        endTime: data.endTime?.toDate() ?? new Date(),
        createdAt: data.createdAt?.toDate() ?? new Date(),
      } as Lecture;
    });
  } catch {
    return getFallbackLectures();
  }
}

export async function fetchLecturesByDay(day: string): Promise<Lecture[]> {
  try {
    const snap = await getDocs(
      query(
        collection(db, COLLECTIONS.LECTURES),
        where('day', '==', day),
        orderBy('startTime', 'asc')
      )
    );

    if (snap.empty) {
      return getFallbackLectures().filter((lecture) => lecture.day === day);
    }

    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...data,
        id: d.id,
        startTime: data.startTime?.toDate() ?? new Date(),
        endTime: data.endTime?.toDate() ?? new Date(),
        createdAt: data.createdAt?.toDate() ?? new Date(),
      } as Lecture;
    });
  } catch {
    return getFallbackLectures().filter((lecture) => lecture.day === day);
  }
}

export async function fetchLecture(id: string): Promise<Lecture | null> {
  if (isDemoLecture(id)) {
    const demoLecture = demoLectures.find((lecture) => lecture.id === id);
    return demoLecture ? cloneLecture(demoLecture) : null;
  }

  const snap = await getDoc(doc(db, COLLECTIONS.LECTURES, id));
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    ...data,
    id: snap.id,
    startTime: data.startTime?.toDate() ?? new Date(),
    endTime: data.endTime?.toDate() ?? new Date(),
    createdAt: data.createdAt?.toDate() ?? new Date(),
  } as Lecture;
}

// ─── Vote ─────────────────────────────────────────────────────────────────────

export async function getUserVoteForLecture(
  userId: string,
  lectureId: string
): Promise<string[]> {
  if (isDemoLecture(lectureId)) {
    const votes = demoVotes.get(`${userId}:${lectureId}`);
    return votes ? [...votes] : [];
  }

  const snap = await getDocs(
    query(
      collection(db, COLLECTIONS.VOTES),
      where('userId', '==', userId),
      where('lectureId', '==', lectureId)
    )
  );
  return snap.docs.map((d) => d.data().topicId as string);
}

export async function voteForTopic(
  userId: string,
  lectureId: string,
  topicId: string
): Promise<void> {
  if (isDemoLecture(lectureId)) {
    const lectureIndex = demoLectures.findIndex((lecture) => lecture.id === lectureId);
    if (lectureIndex === -1) {
      return;
    }

    const voteKey = `${userId}:${lectureId}`;
    const currentVotes = demoVotes.get(voteKey) ?? new Set<string>();
    const hasVote = currentVotes.has(topicId);
    const updatedVotes = new Set(currentVotes);

    demoLectures = demoLectures.map((lecture, index) => {
      if (index !== lectureIndex) {
        return lecture;
      }

      const updatedTopics = lecture.topics.map((topic) => {
        if (topic.id !== topicId) {
          return topic;
        }

        return {
          ...topic,
          voteCount: hasVote ? Math.max(0, topic.voteCount - 1) : topic.voteCount + 1,
        };
      });

      if (hasVote) {
        updatedVotes.delete(topicId);
      } else {
        updatedVotes.add(topicId);
      }

      return {
        ...lecture,
        topics: updatedTopics,
        totalVotes: updatedTopics.reduce((sum, topic) => sum + topic.voteCount, 0),
      };
    });

    demoVotes.set(voteKey, updatedVotes);
    return;
  }

  // Check for existing vote on this topic
  const existing = await getDocs(
    query(
      collection(db, COLLECTIONS.VOTES),
      where('userId', '==', userId),
      where('lectureId', '==', lectureId),
      where('topicId', '==', topicId)
    )
  );

  if (!existing.empty) {
    // Toggle off — remove vote
    await runTransaction(db, async (tx) => {
      await tx.delete(existing.docs[0].ref);
      const lectureRef = doc(db, COLLECTIONS.LECTURES, lectureId);
      const lectureSnap = await tx.get(lectureRef);
      if (lectureSnap.exists()) {
        const topics = lectureSnap.data().topics as Lecture['topics'];
        const updatedTopics = topics.map((t) =>
          t.id === topicId ? { ...t, voteCount: Math.max(0, t.voteCount - 1) } : t
        );
        tx.update(lectureRef, {
          topics: updatedTopics,
          totalVotes: increment(-1),
        });
      }
    });
  } else {
    // Add vote
    await runTransaction(db, async (tx) => {
      const voteRef = doc(collection(db, COLLECTIONS.VOTES));
      tx.set(voteRef, {
        userId,
        lectureId,
        topicId,
        createdAt: serverTimestamp(),
      });
      const lectureRef = doc(db, COLLECTIONS.LECTURES, lectureId);
      const lectureSnap = await tx.get(lectureRef);
      if (lectureSnap.exists()) {
        const topics = lectureSnap.data().topics as Lecture['topics'];
        const updatedTopics = topics.map((t) =>
          t.id === topicId ? { ...t, voteCount: t.voteCount + 1 } : t
        );
        tx.update(lectureRef, {
          topics: updatedTopics,
          totalVotes: increment(1),
        });
      }
    });
  }
}

// ─── Admin CRUD ───────────────────────────────────────────────────────────────

export async function createLecture(
  data: Omit<Lecture, 'id' | 'createdAt' | 'totalVotes'>
): Promise<string> {
  const ref = await addDoc(collection(db, COLLECTIONS.LECTURES), {
    ...data,
    totalVotes: 0,
    topics: data.topics.map((t) => ({ ...t, voteCount: 0 })),
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateLecture(
  id: string,
  data: Partial<Omit<Lecture, 'id' | 'createdAt'>>
): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.LECTURES, id), data);
}

export async function deleteLecture(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.LECTURES, id));
}
