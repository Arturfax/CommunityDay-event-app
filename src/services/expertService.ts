import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  orderBy,
  query,
} from 'firebase/firestore';
import { db } from './firebase';
import { COLLECTIONS } from '../utils/constants';
import { DEMO_EXPERTS } from '../data/demoData';
import { useAuthStore } from '../stores/authStore';
import type { Expert } from '../types';

let demoExperts: Expert[] = DEMO_EXPERTS.map(cloneExpert);

function cloneExpert(expert: Expert): Expert {
  return {
    ...expert,
    availability: expert.availability.map((slot) => ({ ...slot })),
  };
}

function compareExperts(left: Expert, right: Expert): number {
  return (
    left.countryCode.localeCompare(right.countryCode) ||
    left.lastName.localeCompare(right.lastName) ||
    left.firstName.localeCompare(right.firstName)
  );
}

function getFallbackExperts(): Expert[] {
  return demoExperts.map(cloneExpert).sort(compareExperts);
}

function shouldUseDemoExperts(): boolean {
  return useAuthStore.getState().isDevSession;
}

function mergeExperts(experts: Expert[]): Expert[] {
  const mergedExperts = new Map<string, Expert>();

  experts.forEach((expert) => {
    mergedExperts.set(expert.id, cloneExpert(expert));
  });

  demoExperts.forEach((expert) => {
    if (!mergedExperts.has(expert.id)) {
      mergedExperts.set(expert.id, cloneExpert(expert));
    }
  });

  return Array.from(mergedExperts.values()).sort(compareExperts);
}

function isDemoExpert(id: string): boolean {
  return id.startsWith('demo-expert-');
}

export async function fetchExperts(): Promise<Expert[]> {
  try {
    const snap = await getDocs(
      query(collection(db, COLLECTIONS.EXPERTS), orderBy('countryCode', 'asc'))
    );

    if (snap.empty) {
      return shouldUseDemoExperts() ? getFallbackExperts() : [];
    }

    const firestoreExperts = snap.docs.map((d) => ({ ...d.data(), id: d.id } as Expert));
    return shouldUseDemoExperts() ? mergeExperts(firestoreExperts) : firestoreExperts;
  } catch {
    return shouldUseDemoExperts() ? getFallbackExperts() : [];
  }
}

export async function fetchExpert(id: string): Promise<Expert | null> {
  if (isDemoExpert(id)) {
    const expert = demoExperts.find((item) => item.id === id);
    return expert ? cloneExpert(expert) : null;
  }

  try {
    const snap = await getDoc(doc(db, COLLECTIONS.EXPERTS, id));
    if (!snap.exists()) {
      return null;
    }

    return { ...snap.data(), id: snap.id } as Expert;
  } catch {
    return null;
  }
}

export async function createExpert(
  data: Omit<Expert, 'id'>
): Promise<string> {
  const ref = await addDoc(collection(db, COLLECTIONS.EXPERTS), data);
  return ref.id;
}

export async function updateExpert(
  id: string,
  data: Partial<Omit<Expert, 'id'>>
): Promise<void> {
  if (isDemoExpert(id)) {
    const expertIndex = demoExperts.findIndex((expert) => expert.id === id);
    if (expertIndex === -1) {
      throw new Error(`Demo expert with id "${id}" was not found.`);
    }

    demoExperts = demoExperts.map((expert, index) =>
      index === expertIndex
        ? cloneExpert({
            ...expert,
            ...data,
            availability: data.availability ?? expert.availability,
          })
        : expert
    );
    return;
  }

  await updateDoc(doc(db, COLLECTIONS.EXPERTS, id), data);
}

export async function deleteExpert(id: string): Promise<void> {
  if (isDemoExpert(id)) {
    const hasExpert = demoExperts.some((expert) => expert.id === id);
    if (!hasExpert) {
      throw new Error(`Demo expert with id "${id}" was not found.`);
    }

    demoExperts = demoExperts.filter((expert) => expert.id !== id);
    return;
  }

  await deleteDoc(doc(db, COLLECTIONS.EXPERTS, id));
}
