import React from 'react';
import { StyleSheet, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { PaperProvider } from 'react-native-paper';
import { darkTheme, lightTheme } from '../theme';

interface AppPaperProviderProps {
  children: React.ReactNode;
}

export function AppPaperProvider({
  children,
}: AppPaperProviderProps): React.JSX.Element {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;

  return (
    <GestureHandlerRootView style={styles.container}>
      <PaperProvider theme={theme}>{children}</PaperProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
