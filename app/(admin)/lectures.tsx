import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import {
  ActivityIndicator,
  Button,
  Card,
  Chip,
  Dialog,
  FAB,
  Portal,
  Snackbar,
  Text,
  TextInput,
  useTheme,
} from 'react-native-paper';
import {
  createLecture,
  deleteLecture,
  fetchLectures,
  updateLecture,
} from '../../src/services/lectureService';
import {
  sendLectureReminderNotification,
  sendPollOpenNotification,
} from '../../src/services/notificationService';
import { EVENT_DAYS } from '../../src/utils/constants';
import { formatTimeRange } from '../../src/utils/helpers';
import type { Lecture, LectureTopic } from '../../src/types';

interface LectureFormState {
  title: string;
  description: string;
  speakerId: string;
  speakerName: string;
  day: string;
  startTime: string;
  endTime: string;
  location: string;
  topicsInput: string;
}

const EMPTY_FORM: LectureFormState = {
  title: '',
  description: '',
  speakerId: '',
  speakerName: '',
  day: EVENT_DAYS[0]?.date ?? '',
  startTime: '10:00',
  endTime: '11:00',
  location: '',
  topicsInput: '',
};

function parseDateTime(day: string, time: string): Date {
  return new Date(`${day}T${time}:00`);
}

function parseTopics(input: string, previousTopics: LectureTopic[] = []): LectureTopic[] {
  const previousByTitle = new Map(previousTopics.map((topic) => [topic.title.toLowerCase(), topic]));

  return input
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((title, index) => {
      const existing = previousByTitle.get(title.toLowerCase());
      return {
        id: existing?.id ?? `${title.toLowerCase().replace(/\s+/g, '-')}-${index}`,
        title,
        voteCount: existing?.voteCount ?? 0,
      };
    });
}

function mapLectureToForm(lecture: Lecture): LectureFormState {
  return {
    title: lecture.title,
    description: lecture.description,
    speakerId: lecture.speakerId,
    speakerName: lecture.speakerName,
    day: lecture.day,
    startTime: lecture.startTime.toLocaleTimeString('sr-RS', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }),
    endTime: lecture.endTime.toLocaleTimeString('sr-RS', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }),
    location: lecture.location,
    topicsInput: lecture.topics.map((topic) => topic.title).join('\n'),
  };
}

export default function AdminLecturesScreen() {
  const theme = useTheme();
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [form, setForm] = useState<LectureFormState>(EMPTY_FORM);
  const [editingLecture, setEditingLecture] = useState<Lecture | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notificationAction, setNotificationAction] = useState<string | null>(null);

  useEffect(() => {
    loadLectures().finally(() => setLoading(false));
  }, []);

  async function loadLectures(): Promise<void> {
    const data = await fetchLectures();
    setLectures(data);
  }

  function openCreateDialog(): void {
    setEditingLecture(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setDialogVisible(true);
  }

  function openEditDialog(lecture: Lecture): void {
    setEditingLecture(lecture);
    setForm(mapLectureToForm(lecture));
    setFormError('');
    setDialogVisible(true);
  }

  function closeDialog(): void {
    if (saving) {
      return;
    }

    setDialogVisible(false);
    setEditingLecture(null);
    setForm(EMPTY_FORM);
    setFormError('');
  }

  async function handleDelete(id: string): Promise<void> {
    await deleteLecture(id);
    setLectures((prev) => prev.filter((lecture) => lecture.id !== id));
  }

  async function handleSendNotification(
    lectureId: string,
    action: 'reminder' | 'poll'
  ): Promise<void> {
    setNotificationAction(`${action}:${lectureId}`);
    try {
      const sent =
        action === 'reminder'
          ? await sendLectureReminderNotification(lectureId)
          : await sendPollOpenNotification(lectureId);

      setNotificationMessage(
        action === 'reminder'
          ? `Podsetnik poslat na ${sent} uredjaja.`
          : `Poll notifikacija poslata na ${sent} uredjaja.`
      );
    } catch (error) {
      setNotificationMessage('Slanje notifikacije nije uspelo.');
    } finally {
      setNotificationAction(null);
    }
  }

  async function handleSave(): Promise<void> {
    setFormError('');

    if (!form.title.trim() || !form.speakerName.trim() || !form.location.trim()) {
      setFormError('Naslov, predavač i lokacija su obavezni.');
      return;
    }

    if (!form.day || !/^\d{2}:\d{2}$/.test(form.startTime) || !/^\d{2}:\d{2}$/.test(form.endTime)) {
      setFormError('Dan i vreme moraju biti validni.');
      return;
    }

    const startTime = parseDateTime(form.day, form.startTime);
    const endTime = parseDateTime(form.day, form.endTime);
    if (Number.isNaN(startTime.getTime()) || Number.isNaN(endTime.getTime()) || startTime >= endTime) {
      setFormError('Vremenski opseg nije ispravan.');
      return;
    }

    setSaving(true);
    try {
      const topics = parseTopics(form.topicsInput, editingLecture?.topics ?? []);
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        speakerId: form.speakerId.trim(),
        speakerName: form.speakerName.trim(),
        startTime,
        endTime,
        location: form.location.trim(),
        day: form.day,
        topics,
      };

      if (editingLecture) {
        await updateLecture(editingLecture.id, payload);
      } else {
        await createLecture(payload);
      }

      await loadLectures();
      closeDialog();
    } catch (error) {
      setFormError('Čuvanje predavanja nije uspelo.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <FlatList
        data={lectures}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Card mode="outlined" style={styles.card} onPress={() => openEditDialog(item)}>
            <Card.Content>
              <View style={styles.cardHeader}>
                <Chip compact>{item.day}</Chip>
                <Chip compact icon="clock-outline">
                  {formatTimeRange(item.startTime, item.endTime)}
                </Chip>
                <Chip compact icon="map-marker">{item.location}</Chip>
              </View>
              <Text variant="titleSmall" style={styles.cardTitle}>{item.title}</Text>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                {item.speakerName}
              </Text>
              <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 4 }}>
                {item.topics.length} tema · {item.totalVotes} glasova
              </Text>
            </Card.Content>
            <Card.Actions>
              <Button mode="text" onPress={() => openEditDialog(item)}>
                Izmeni
              </Button>
              <Button
                mode="text"
                onPress={() => handleSendNotification(item.id, 'reminder')}
                loading={notificationAction === `reminder:${item.id}`}
                disabled={notificationAction !== null}
              >
                Podsetnik
              </Button>
              <Button
                mode="text"
                onPress={() => handleSendNotification(item.id, 'poll')}
                loading={notificationAction === `poll:${item.id}`}
                disabled={notificationAction !== null || item.topics.length === 0}
              >
                Poll
              </Button>
              <Button mode="text" textColor={theme.colors.error} onPress={() => handleDelete(item.id)}>
                Obriši
              </Button>
            </Card.Actions>
          </Card>
        )}
        contentContainerStyle={styles.list}
      />

      <Portal>
        <Dialog visible={dialogVisible} onDismiss={closeDialog}>
          <Dialog.Title>{editingLecture ? 'Izmena predavanja' : 'Novo predavanje'}</Dialog.Title>
          <Dialog.ScrollArea style={styles.dialogScroll}>
            <TextInput label="Naslov" mode="outlined" value={form.title} onChangeText={(value) => setForm((prev) => ({ ...prev, title: value }))} style={styles.input} />
            <TextInput label="Opis" mode="outlined" multiline numberOfLines={3} value={form.description} onChangeText={(value) => setForm((prev) => ({ ...prev, description: value }))} style={styles.input} />
            <TextInput label="ID predavača" mode="outlined" value={form.speakerId} onChangeText={(value) => setForm((prev) => ({ ...prev, speakerId: value }))} style={styles.input} />
            <TextInput label="Ime predavača" mode="outlined" value={form.speakerName} onChangeText={(value) => setForm((prev) => ({ ...prev, speakerName: value }))} style={styles.input} />
            <TextInput label="Dan (YYYY-MM-DD)" mode="outlined" value={form.day} onChangeText={(value) => setForm((prev) => ({ ...prev, day: value }))} style={styles.input} />
            <View style={styles.timeRow}>
              <TextInput label="Početak (HH:MM)" mode="outlined" value={form.startTime} onChangeText={(value) => setForm((prev) => ({ ...prev, startTime: value }))} style={[styles.input, styles.timeInput]} />
              <TextInput label="Kraj (HH:MM)" mode="outlined" value={form.endTime} onChangeText={(value) => setForm((prev) => ({ ...prev, endTime: value }))} style={[styles.input, styles.timeInput]} />
            </View>
            <TextInput label="Lokacija" mode="outlined" value={form.location} onChangeText={(value) => setForm((prev) => ({ ...prev, location: value }))} style={styles.input} />
            <TextInput
              label="Teme (jedna po redu)"
              mode="outlined"
              multiline
              numberOfLines={5}
              value={form.topicsInput}
              onChangeText={(value) => setForm((prev) => ({ ...prev, topicsInput: value }))}
              style={styles.input}
            />
            {formError ? <Text style={{ color: theme.colors.error }}>{formError}</Text> : null}
          </Dialog.ScrollArea>
          <Dialog.Actions>
            <Button onPress={closeDialog}>Otkaži</Button>
            <Button onPress={handleSave} loading={saving} disabled={saving}>
              Sačuvaj
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        color="#fff"
        onPress={openCreateDialog}
      />

      <Snackbar visible={notificationMessage !== ''} onDismiss={() => setNotificationMessage('')}>
        {notificationMessage}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16, paddingBottom: 80 },
  card: { marginBottom: 12 },
  cardHeader: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  cardTitle: { marginTop: 8 },
  dialogScroll: { paddingHorizontal: 0 },
  input: { marginBottom: 10 },
  timeRow: { flexDirection: 'row', gap: 10 },
  timeInput: { flex: 1 },
  fab: { position: 'absolute', right: 16, bottom: 24 },
});
