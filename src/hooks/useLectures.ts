import { useEffect } from 'react';
import { fetchLectures } from '../services/lectureService';
import { useAgendaStore } from '../stores/agendaStore';
import { EVENT_DAYS } from '../utils/constants';

export function useLectures() {
  const { lectures, selectedDay, isLoading, setLectures, setSelectedDay, setLoading } =
    useAgendaStore();

  useEffect(() => {
    if (!selectedDay && EVENT_DAYS.length > 0) {
      setSelectedDay(EVENT_DAYS[0].date);
    }
  }, []);

  useEffect(() => {
    loadLectures();
  }, []);

  async function loadLectures() {
    setLoading(true);
    try {
      const data = await fetchLectures();
      setLectures(data);
    } catch (error) {
      console.error('Greška pri učitavanju predavanja:', error);
    } finally {
      setLoading(false);
    }
  }

  const lecturesByDay = lectures.filter((l) => l.day === selectedDay);

  return { lectures, lecturesByDay, selectedDay, isLoading, setSelectedDay, reload: loadLectures };
}
