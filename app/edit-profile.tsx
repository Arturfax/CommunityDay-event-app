import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  Button,
  Chip,
  HelperText,
  Switch,
  Text,
  TextInput,
  useTheme,
} from 'react-native-paper';
import { useRouter } from 'expo-router';
import { CountryPickerField } from '../src/components/CountryPickerField';
import { changePassword, updateProfile } from '../src/services/authService';
import { useAuthStore } from '../src/stores/authStore';
import {
  FOOD_PREFERENCES,
  PREDEFINED_INTERESTS,
} from '../src/utils/constants';
import { isValidLinkedIn } from '../src/utils/validators';

export default function EditProfileScreen() {
  const theme = useTheme();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const isDevSession = useAuthStore((state) => state.isDevSession);
  const setUser = useAuthStore((state) => state.setUser);
  const setDevUser = useAuthStore((state) => state.setDevUser);

  const [firstName, setFirstName] = useState(user?.firstName ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');
  const [countryCode, setCountryCode] = useState(user?.countryCode ?? '');
  const [countryName, setCountryName] = useState(user?.countryName ?? '');
  const [company, setCompany] = useState(user?.company ?? '');
  const [position, setPosition] = useState(user?.position ?? '');
  const [linkedinUrl, setLinkedinUrl] = useState(user?.linkedinUrl ?? '');
  const [profileImageUrl, setProfileImageUrl] = useState(user?.profileImageUrl ?? '');
  const [foodNotes, setFoodNotes] = useState(user?.foodNotes ?? '');
  const [acceptingConnections, setAcceptingConnections] = useState(
    user?.acceptingConnections ?? true
  );
  const [interests, setInterests] = useState<string[]>(user?.interests ?? []);
  const [foodPreferences, setFoodPreferences] = useState<string[]>(
    user?.foodPreferences ?? []
  );
  const [allergiesInput, setAllergiesInput] = useState(
    (user?.allergies ?? []).join(', ')
  );
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [profileError, setProfileError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  if (!user) {
    return null;
  }

  const currentUser = user;

  function toggleValue(values: string[], value: string, setValues: (next: string[]) => void) {
    setValues(values.includes(value) ? values.filter((item) => item !== value) : [...values, value]);
  }

  async function handleSaveProfile(): Promise<void> {
    setProfileError('');

    if (!firstName.trim() || !lastName.trim()) {
      setProfileError('First name and last name are required.');
      return;
    }

    if (!countryCode || !countryName) {
      setProfileError('Choose a country.');
      return;
    }

    if (!isValidLinkedIn(linkedinUrl.trim())) {
      setProfileError('LinkedIn URL must use the linkedin.com/in/... format.');
      return;
    }

    setSavingProfile(true);
    try {
      const allergies = allergiesInput
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);

      const updates = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        countryCode,
        countryName,
        company: company.trim(),
        position: position.trim(),
        linkedinUrl: linkedinUrl.trim(),
        profileImageUrl: profileImageUrl.trim(),
        interests,
        foodPreferences,
        allergies,
        foodNotes: foodNotes.trim(),
        acceptingConnections,
      };

      const nextUser = {
        ...currentUser,
        ...updates,
        updatedAt: new Date(),
      };

      if (isDevSession) {
        setDevUser(nextUser);
      } else {
        await updateProfile(currentUser.uid, updates);
        setUser(nextUser);
      }

      router.back();
    } catch (error) {
      setProfileError('Saving the profile failed. Please try again.');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(): Promise<void> {
    setPasswordError('');

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('Fill in all password fields.');
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError('The new password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('The new passwords do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      if (isDevSession) {
        throw new Error('Password change is unavailable in dev mode.');
      }

      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      setPasswordError('Password change failed. Check your current password.');
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={styles.container}>
        <Text variant="titleLarge" style={styles.title}>
          Edit profile
        </Text>

        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Basic details
          </Text>
          <TextInput label="First name" mode="outlined" value={firstName} onChangeText={setFirstName} style={styles.input} />
          <TextInput label="Last name" mode="outlined" value={lastName} onChangeText={setLastName} style={styles.input} />
          <CountryPickerField
            label="Choose country"
            placeholder="Choose country"
            selectedCountryCode={countryCode}
            selectedCountryName={countryName}
            onSelect={(nextCountryCode, nextCountryName) => {
              setCountryCode(nextCountryCode);
              setCountryName(nextCountryName);
            }}
            buttonStyle={styles.menuButton}
          />
          <TextInput label="Company" mode="outlined" value={company} onChangeText={setCompany} style={styles.input} />
          <TextInput label="Position" mode="outlined" value={position} onChangeText={setPosition} style={styles.input} />
          <TextInput label="LinkedIn URL" mode="outlined" value={linkedinUrl} onChangeText={setLinkedinUrl} autoCapitalize="none" style={styles.input} />
          <TextInput label="Profile image URL" mode="outlined" value={profileImageUrl} onChangeText={setProfileImageUrl} autoCapitalize="none" style={styles.input} />
        </View>

        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Interests
          </Text>
          <View style={styles.chips}>
            {PREDEFINED_INTERESTS.map((interest) => (
              <Chip
                key={interest}
                selected={interests.includes(interest)}
                onPress={() => toggleValue(interests, interest, setInterests)}
                style={styles.chip}
                showSelectedCheck
              >
                {interest}
              </Chip>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Food and networking
          </Text>
          <View style={styles.chips}>
            {FOOD_PREFERENCES.map((preference) => (
              <Chip
                key={preference}
                selected={foodPreferences.includes(preference)}
                onPress={() => toggleValue(foodPreferences, preference, setFoodPreferences)}
                style={styles.chip}
                showSelectedCheck
              >
                {preference}
              </Chip>
            ))}
          </View>
          <TextInput
            label="Allergies (comma separated)"
            mode="outlined"
            value={allergiesInput}
            onChangeText={setAllergiesInput}
            style={styles.input}
          />
          <TextInput
            label="Food notes"
            mode="outlined"
            value={foodNotes}
            onChangeText={setFoodNotes}
            multiline
            numberOfLines={3}
            style={styles.input}
          />
          <View style={styles.switchRow}>
            <View style={styles.switchLabel}>
              <Text variant="bodyLarge">Accept connection requests</Text>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                Controls whether other attendees can send you a connection request.
              </Text>
            </View>
            <Switch value={acceptingConnections} onValueChange={setAcceptingConnections} />
          </View>
        </View>

        {profileError ? <HelperText type="error">{profileError}</HelperText> : null}
        <Button
          mode="contained"
          onPress={handleSaveProfile}
          loading={savingProfile}
          disabled={savingProfile}
          style={styles.primaryButton}
        >
          Save profile
        </Button>

        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Change password
          </Text>
          <TextInput
            label="Current password"
            mode="outlined"
            secureTextEntry
            value={currentPassword}
            onChangeText={setCurrentPassword}
            style={styles.input}
          />
          <TextInput
            label="New password"
            mode="outlined"
            secureTextEntry
            value={newPassword}
            onChangeText={setNewPassword}
            style={styles.input}
          />
          <TextInput
            label="Confirm new password"
            mode="outlined"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            style={styles.input}
          />
          {passwordError ? <HelperText type="error">{passwordError}</HelperText> : null}
          <Button
            mode="outlined"
            onPress={handleChangePassword}
            loading={savingPassword}
            disabled={savingPassword}
          >
            Update password
          </Button>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 32,
  },
  title: {
    fontWeight: '700',
    marginBottom: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: 12,
  },
  input: {
    marginBottom: 10,
  },
  menuButton: {
    marginBottom: 10,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  chip: {
    marginBottom: 4,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  switchLabel: {
    flex: 1,
  },
  primaryButton: {
    marginBottom: 24,
  },
});
