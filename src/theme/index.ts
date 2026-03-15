import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';

const palette = {
  primary: '#1976D2',
  primaryContainer: '#BBDEFB',
  secondary: '#0288D1',
  secondaryContainer: '#B3E5FC',
  error: '#D32F2F',
  success: '#388E3C',
  warning: '#F57C00',
  surface: '#FFFFFF',
  background: '#F5F7FA',
  onSurface: '#1A1A2E',
  onBackground: '#1A1A2E',
  outline: '#E0E0E0',
};

export const lightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: palette.primary,
    primaryContainer: palette.primaryContainer,
    secondary: palette.secondary,
    secondaryContainer: palette.secondaryContainer,
    error: palette.error,
    surface: palette.surface,
    background: palette.background,
    onSurface: palette.onSurface,
    onBackground: palette.onBackground,
    outline: palette.outline,
    surfaceVariant: '#EEF2F7',
    onSurfaceVariant: '#4A4A6A',
  },
};

export const darkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#64B5F6',
    primaryContainer: '#1565C0',
    secondary: '#4FC3F7',
    background: '#0D1117',
    surface: '#161B22',
    onSurface: '#E6EDF3',
    onBackground: '#E6EDF3',
  },
};

export type AppTheme = typeof lightTheme;
