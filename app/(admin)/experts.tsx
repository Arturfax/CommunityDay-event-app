import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import {
  ActivityIndicator,
  Avatar,
  Button,
  Card,
  Dialog,
  FAB,
  Portal,
  Text,
  TextInput,
  useTheme,
} from 'react-native-paper';
import {
  createExpert,
  deleteExpert,
  fetchExperts,
  updateExpert,
} from '../../src/services/expertService';
import { getFlagEmoji, getInitials } from '../../src/utils/helpers';
import type { Expert, ExpertAvailability } from '../../src/types';

interface ExpertFormState {
  firstName: string;
  lastName: string;
  countryCode: string;
  countryName: string;
  expertise: string;
  company: string;
  bio: string;
  profileImageUrl: string;
  availabilityInput: string;
}

const EMPTY_FORM: ExpertFormState = {
  firstName: '',
  lastName: '',
  countryCode: '',
  countryName: '',
  expertise: '',
  company: '',
  bio: '',
  profileImageUrl: '',
  availabilityInput: '',
};

function mapExpertToForm(expert: Expert): ExpertFormState {
  return {
    firstName: expert.firstName,
    lastName: expert.lastName,
    countryCode: expert.countryCode,
    countryName: expert.countryName,
    expertise: expert.expertise,
    company: expert.company,
    bio: expert.bio,
    profileImageUrl: expert.profileImageUrl,
    availabilityInput: expert.availability
      .map((slot) => `${slot.date}|${slot.startTime}|${slot.endTime}|${slot.location}`)
      .join('\n'),
  };
}

function parseAvailability(input: string): ExpertAvailability[] {
  return input
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [date, startTime, endTime, location] = line.split('|').map((part) => part.trim());
      return {
        date: date ?? '',
        startTime: startTime ?? '',
        endTime: endTime ?? '',
        location: location ?? '',
      };
    })
    .filter((slot) => slot.date && slot.startTime && slot.endTime);
}

export default function AdminExpertsScreen() {
  const theme = useTheme();
  const [experts, setExperts] = useState<Expert[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [form, setForm] = useState<ExpertFormState>(EMPTY_FORM);
  const [editingExpert, setEditingExpert] = useState<Expert | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    loadExperts().finally(() => setLoading(false));
  }, []);

  async function loadExperts(): Promise<void> {
    const data = await fetchExperts();
    setExperts(data);
  }

  function openCreateDialog(): void {
    setEditingExpert(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setDialogVisible(true);
  }

  function openEditDialog(expert: Expert): void {
    setEditingExpert(expert);
    setForm(mapExpertToForm(expert));
    setFormError('');
    setDialogVisible(true);
  }

  function closeDialog(): void {
    if (saving) {
      return;
    }

    setDialogVisible(false);
    setEditingExpert(null);
    setForm(EMPTY_FORM);
    setFormError('');
  }

  async function handleDelete(id: string): Promise<void> {
    await deleteExpert(id);
    setExperts((prev) => prev.filter((expert) => expert.id !== id));
  }

  async function handleSave(): Promise<void> {
    setFormError('');

    if (!form.firstName.trim() || !form.lastName.trim() || !form.countryCode.trim()) {
      setFormError('Ime, prezime i oznaka države su obavezni.');
      return;
    }

    if (!form.expertise.trim() || !form.company.trim()) {
      setFormError('Ekspertiza i kompanija su obavezni.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        countryCode: form.countryCode.trim().toUpperCase(),
        countryName: form.countryName.trim(),
        expertise: form.expertise.trim(),
        company: form.company.trim(),
        bio: form.bio.trim(),
        profileImageUrl: form.profileImageUrl.trim(),
        availability: parseAvailability(form.availabilityInput),
      };

      if (editingExpert) {
        await updateExpert(editingExpert.id, payload);
      } else {
        await createExpert(payload);
      }

      await loadExperts();
      closeDialog();
    } catch (error) {
      setFormError('Čuvanje stručnjaka nije uspelo.');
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
        data={experts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Card mode="outlined" style={styles.card} onPress={() => openEditDialog(item)}>
            <Card.Content style={styles.cardRow}>
              {item.profileImageUrl ? (
                <Avatar.Image size={40} source={{ uri: item.profileImageUrl }} />
              ) : (
                <Avatar.Text
                  size={40}
                  label={getInitials(item.firstName, item.lastName)}
                  style={{ backgroundColor: theme.colors.primaryContainer }}
                  labelStyle={{ color: theme.colors.primary }}
                />
              )}
              <View style={{ flex: 1 }}>
                <Text variant="bodyMedium" style={{ fontWeight: '600' }}>
                  {getFlagEmoji(item.countryCode)} {item.firstName} {item.lastName}
                </Text>
                <Text variant="bodySmall" style={{ color: theme.colors.primary }}>{item.expertise}</Text>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  {item.company} · {item.availability.length} termina
                </Text>
              </View>
            </Card.Content>
            <Card.Actions>
              <Button mode="text" onPress={() => openEditDialog(item)}>
                Izmeni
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
          <Dialog.Title>{editingExpert ? 'Izmena stručnjaka' : 'Novi stručnjak'}</Dialog.Title>
          <Dialog.ScrollArea style={styles.dialogScroll}>
            <TextInput label="Ime" mode="outlined" value={form.firstName} onChangeText={(value) => setForm((prev) => ({ ...prev, firstName: value }))} style={styles.input} />
            <TextInput label="Prezime" mode="outlined" value={form.lastName} onChangeText={(value) => setForm((prev) => ({ ...prev, lastName: value }))} style={styles.input} />
            <TextInput label="ISO kod države" mode="outlined" value={form.countryCode} onChangeText={(value) => setForm((prev) => ({ ...prev, countryCode: value }))} style={styles.input} />
            <TextInput label="Naziv države" mode="outlined" value={form.countryName} onChangeText={(value) => setForm((prev) => ({ ...prev, countryName: value }))} style={styles.input} />
            <TextInput label="Ekspertiza" mode="outlined" value={form.expertise} onChangeText={(value) => setForm((prev) => ({ ...prev, expertise: value }))} style={styles.input} />
            <TextInput label="Kompanija" mode="outlined" value={form.company} onChangeText={(value) => setForm((prev) => ({ ...prev, company: value }))} style={styles.input} />
            <TextInput label="Bio" mode="outlined" multiline numberOfLines={3} value={form.bio} onChangeText={(value) => setForm((prev) => ({ ...prev, bio: value }))} style={styles.input} />
            <TextInput label="URL profilne slike" mode="outlined" value={form.profileImageUrl} onChangeText={(value) => setForm((prev) => ({ ...prev, profileImageUrl: value }))} style={styles.input} />
            <TextInput
              label="Dostupnost (YYYY-MM-DD|HH:MM|HH:MM|Lokacija)"
              mode="outlined"
              multiline
              numberOfLines={5}
              value={form.availabilityInput}
              onChangeText={(value) => setForm((prev) => ({ ...prev, availabilityInput: value }))}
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
    </View>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16, paddingBottom: 80 },
  card: { marginBottom: 8 },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dialogScroll: { paddingHorizontal: 0 },
  input: { marginBottom: 10 },
  fab: { position: 'absolute', right: 16, bottom: 24 },
});
