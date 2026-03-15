import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import {
  Button,
  Chip,
  HelperText,
  ProgressBar,
  Text,
  TextInput,
  useTheme,
} from 'react-native-paper';
import { CountryPickerField } from '../../src/components/CountryPickerField';
import { checkWhitelist, register } from '../../src/services/authService';
import { FOOD_PREFERENCES, PREDEFINED_INTERESTS } from '../../src/utils/constants';
import { validateRegisterForm } from '../../src/utils/validators';

const TOTAL_STEPS = 3;

export default function RegisterScreen() {
  const theme = useTheme();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [countryCode, setCountryCode] = useState('');
  const [countryName, setCountryName] = useState('');
  const [company, setCompany] = useState('');
  const [position, setPosition] = useState('');
  const [interests, setInterests] = useState<string[]>([]);

  const [foodPreferences, setFoodPreferences] = useState<string[]>([]);
  const [allergies, setAllergies] = useState<string[]>([]);
  const [foodNotes, setFoodNotes] = useState('');

  function toggleInterest(interest: string): void {
    setInterests((current) =>
      current.includes(interest) ? current.filter((item) => item !== interest) : [...current, interest]
    );
  }

  function toggleFoodPreference(preference: string): void {
    setFoodPreferences((current) =>
      current.includes(preference)
        ? current.filter((item) => item !== preference)
        : [...current, preference]
    );
  }

  async function handleNextStep(): Promise<void> {
    setError('');

    if (step === 1) {
      const errors = validateRegisterForm({
        firstName,
        lastName,
        email,
        password,
        confirmPassword,
        countryCode: 'validated-in-step-2',
      });

      if (errors.firstName || errors.lastName || errors.email || errors.password || errors.confirmPassword) {
        setError(Object.values(errors)[0]);
        return;
      }

      setLoading(true);
      try {
        const isWhitelisted = await checkWhitelist(email);
        if (!isWhitelisted) {
          setError('Your email is not on the attendee whitelist.');
          return;
        }

        setStep(2);
      } catch {
        setError('Whitelist check failed. Please try again.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (step === 2) {
      if (!countryCode) {
        setError('Choose your country.');
        return;
      }

      setStep(3);
      return;
    }

    setLoading(true);
    try {
      await register({
        firstName,
        lastName,
        email,
        password,
        countryCode,
        countryName,
        company,
        position,
        interests,
        allergies,
        foodPreferences,
        foodNotes,
      });
    } catch (error: unknown) {
      const authError = error as { message?: string };
      setError(authError.message ?? 'Registration failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text variant="titleLarge" style={{ fontWeight: '700' }}>
            Registration - Step {step}/{TOTAL_STEPS}
          </Text>
          <ProgressBar progress={step / TOTAL_STEPS} style={styles.progress} color={theme.colors.primary} />
        </View>

        {step === 1 && (
          <View style={styles.form}>
            <TextInput label="First name" value={firstName} onChangeText={setFirstName} mode="outlined" style={styles.input} />
            <TextInput label="Last name" value={lastName} onChangeText={setLastName} mode="outlined" style={styles.input} />
            <TextInput label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" mode="outlined" style={styles.input} />
            <TextInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              mode="outlined"
              style={styles.input}
              right={<TextInput.Icon icon={showPassword ? 'eye-off' : 'eye'} onPress={() => setShowPassword((value) => !value)} />}
            />
            <TextInput label="Confirm password" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry mode="outlined" style={styles.input} />
          </View>
        )}

        {step === 2 && (
          <View style={styles.form}>
            <CountryPickerField
              label="Choose country"
              placeholder="Choose country"
              selectedCountryCode={countryCode}
              selectedCountryName={countryName}
              onSelect={(nextCountryCode, nextCountryName) => {
                setCountryCode(nextCountryCode);
                setCountryName(nextCountryName);
              }}
              buttonStyle={styles.input}
            />

            <TextInput label="Company" value={company} onChangeText={setCompany} mode="outlined" style={styles.input} />
            <TextInput label="Position" value={position} onChangeText={setPosition} mode="outlined" style={styles.input} />

            <Text variant="titleSmall" style={styles.sectionTitle}>
              Interests
            </Text>
            <View style={styles.chips}>
              {PREDEFINED_INTERESTS.map((interest) => (
                <Chip key={interest} selected={interests.includes(interest)} onPress={() => toggleInterest(interest)} style={styles.chip} showSelectedCheck>
                  {interest}
                </Chip>
              ))}
            </View>
          </View>
        )}

        {step === 3 && (
          <View style={styles.form}>
            <Text variant="titleSmall" style={styles.sectionTitle}>
              Food preferences
            </Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginBottom: 8 }}>
              These details are visible only to you and the event organizer.
            </Text>
            <View style={styles.chips}>
              {FOOD_PREFERENCES.map((preference) => (
                <Chip key={preference} selected={foodPreferences.includes(preference)} onPress={() => toggleFoodPreference(preference)} style={styles.chip} showSelectedCheck>
                  {preference}
                </Chip>
              ))}
            </View>
            <TextInput
              label="Allergies (comma separated)"
              value={allergies.join(', ')}
              onChangeText={(value) => setAllergies(value.split(',').map((item) => item.trim()).filter(Boolean))}
              mode="outlined"
              style={styles.input}
            />
            <TextInput
              label="Additional note"
              value={foodNotes}
              onChangeText={setFoodNotes}
              mode="outlined"
              multiline
              numberOfLines={3}
              style={[styles.input, { marginTop: 16 }]}
            />
          </View>
        )}

        {error ? <HelperText type="error">{error}</HelperText> : null}

        <View style={styles.actions}>
          {step > 1 && (
            <Button mode="outlined" onPress={() => setStep((current) => current - 1)} style={{ flex: 1 }}>
              Back
            </Button>
          )}
          <Button mode="contained" onPress={handleNextStep} loading={loading} disabled={loading} style={{ flex: 2 }}>
            {step === TOTAL_STEPS ? 'Create account' : 'Next'}
          </Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24 },
  header: { marginBottom: 24 },
  progress: { marginTop: 12, height: 6, borderRadius: 3 },
  form: { gap: 4 },
  input: { marginBottom: 8 },
  sectionTitle: { marginTop: 16, marginBottom: 8, fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { marginBottom: 4 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 24 },
});
