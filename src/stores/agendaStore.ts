import { create } from 'zustand';
import type { Lecture } from '../types';

interface AgendaState {
  lectures: Lecture[];
  selectedDay: string;
  isLoading: boolean;
  setLectures: (lectures: Lecture[]) => void;
  setSelectedDay: (day: string) => void;
  setLoading: (loading: boolean) => void;
  updateLecture: (lecture: Lecture) => void;
}

export const useAgendaStore = create<AgendaState>((set) => ({
  lectures: [],
  selectedDay: '',
  isLoading: false,

  setLectures: (lectures) => set({ lectures }),
  setSelectedDay: (selectedDay) => set({ selectedDay }),
  setLoading: (isLoading) => set({ isLoading }),

  updateLecture: (updated) =>
    set((state) => ({
      lectures: state.lectures.map((l) => (l.id === updated.id ? updated : l)),
    })),
}));
