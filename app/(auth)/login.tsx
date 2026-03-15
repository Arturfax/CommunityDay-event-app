import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, TextInput, useTheme } from 'react-native-paper';
import { Link, useRouter } from 'expo-router';
import { login } from '../../src/services/authService';
import {
  DEV_ADMIN_EMAIL,
  DEV_ADMIN_PASSWORD,
  createDevSessionUser,
  DEV_LOGIN_EMAIL,
  DEV_LOGIN_PASSWORD,
  isDevLogin,
} from '../../src/services/devAuth';
import { useAuthStore } from '../../src/stores/authStore';
import { isValidEmail } from '../../src/utils/validators';

export default function LoginScreen() {
  const theme = useTheme();
  const router = useRouter();
  const setDevUser = useAuthStore((state) => state.setDevUser);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(): Promise<void> {
    setError('');

    if (isDevLogin(email, password)) {
      const devUser = createDevSessionUser(email);
      setDevUser(devUser);
      router.replace(devUser.role === 'admin' ? '/(admin)' : '/(tabs)/home');
      return;
    }

    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }

    if (!password) {
      setError('Enter your password.');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
    } catch (error: unknown) {
      const authError = error as { code?: string };
      if (authError.code === 'auth/invalid-credential' || authError.code === 'auth/wrong-password') {
        setError('Wrong email or password.');
      } else {
        setError('Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  function handleUseDevLogin(): void {
    setError('');
    setEmail(DEV_LOGIN_EMAIL);
    setPassword(DEV_LOGIN_PASSWORD);
    setDevUser(createDevSessionUser(DEV_LOGIN_EMAIL));
    router.replace('/(tabs)/home');
  }

  function handleUseAdminLogin(): void {
    setError('');
    setEmail(DEV_ADMIN_EMAIL);
    setPassword(DEV_ADMIN_PASSWORD);
    setDevUser(createDevSessionUser(DEV_ADMIN_EMAIL));
    router.replace('/(admin)');
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text variant="displaySmall" style={{ color: theme.colors.primary, fontWeight: '700' }}>
            CommunityDay
          </Text>
          <Text variant="bodyLarge" style={{ color: theme.colors.onSurfaceVariant, marginTop: 8 }}>
            Sign in to your account
          </Text>
        </View>

        <View style={styles.form}>
          <TextInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            mode="outlined"
            style={styles.input}
            left={<TextInput.Icon icon="email" />}
          />

          <TextInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            mode="outlined"
            style={styles.input}
            left={<TextInput.Icon icon="lock" />}
            right={<TextInput.Icon icon={showPassword ? 'eye-off' : 'eye'} onPress={() => setShowPassword((value) => !value)} />}
          />

          {error ? <HelperText type="error">{error}</HelperText> : null}

          <Button mode="contained" onPress={handleLogin} loading={loading} disabled={loading} style={styles.button} contentStyle={styles.buttonContent}>
            Sign in
          </Button>

          <Button
            mode="outlined"
            onPress={handleUseDevLogin}
            disabled={loading}
            style={styles.secondaryButton}
            contentStyle={styles.buttonContent}
          >
            Continue with dev account
          </Button>

          <Button
            mode="outlined"
            onPress={handleUseAdminLogin}
            disabled={loading}
            style={styles.secondaryButton}
            contentStyle={styles.buttonContent}
          >
            Continue as admin
          </Button>

          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            Dev login: {DEV_LOGIN_EMAIL} / {DEV_LOGIN_PASSWORD}
          </Text>

          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            Admin login: {DEV_ADMIN_EMAIL} / {DEV_ADMIN_PASSWORD}
          </Text>

          <View style={styles.footer}>
            <Text variant="bodyMedium">Need an account? </Text>
            <Link href="/(auth)/register" asChild>
              <Text variant="bodyMedium" style={{ color: theme.colors.primary, fontWeight: '600' }}>
                Register
              </Text>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  header: { alignItems: 'center', marginBottom: 48 },
  form: { gap: 4 },
  input: { marginBottom: 8 },
  button: { marginTop: 16, borderRadius: 8 },
  secondaryButton: { marginTop: 8, borderRadius: 8 },
  buttonContent: { paddingVertical: 6 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
});
