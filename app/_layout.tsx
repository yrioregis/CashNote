import type { Theme } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import 'react-native-reanimated';
import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';

import { useColorScheme } from '@/components/useColorScheme';
import { getDatabase } from '@/src/database';
import { darkTheme, lightTheme } from '@/src/theme';
import { AppThemeProvider } from '@/src/theme/ThemeContext';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary
} from 'expo-router';

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  anchor: '(tabs)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    OutfitRegular: require('../assets/fonts/Outfit-Regular.ttf'),
    OutfitMedium: require('../assets/fonts/Outfit-Medium.ttf'),
    OutfitSemiBold: require('../assets/fonts/Outfit-SemiBold.ttf'),
    OutfitBold: require('../assets/fonts/Outfit-Bold.ttf'),

    CommissionerRegular: require('../assets/fonts/Commissioner-Regular.ttf'),
    CommissionerSemiBold: require('../assets/fonts/Commissioner-SemiBold.ttf'),

    SplineSansMonoMedium: require('../assets/fonts/SplineSansMono-Medium.ttf'),
    SplineSansMonoSemiBold: require('../assets/fonts/SplineSansMono-SemiBold.ttf'),
    SplineSansMonoBold: require('../assets/fonts/SplineSansMono-Bold.ttf'),
  });

  const [databaseReady, setDatabaseReady] = useState(false);
  const [databaseError, setDatabaseError] = useState<unknown>(null);

  useEffect(() => {
  let mounted = true;

  getDatabase()
    .then(() => {
      if (mounted) {
        setDatabaseReady(true);
      }
    })
    .catch((databaseInitializationError: unknown) => {
      if (mounted) {
        setDatabaseError(databaseInitializationError);
      }
    });

  return () => {
    mounted = false;
  };
}, []);

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded && databaseReady) {
      SplashScreen.hideAsync();
    }
  }, [loaded, databaseReady]);

  if (error) {
    throw error;
  }

  if (databaseError) {
    throw databaseError;
  }

  if (!loaded || !databaseReady) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const appTheme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const baseTheme = colorScheme === 'dark' ? DarkTheme : DefaultTheme;

  const navigationTheme: Theme = {
    ...baseTheme,
    dark: colorScheme === 'dark',
    colors: {
      ...baseTheme.colors,
      primary: appTheme.colors.primary,
      background: appTheme.colors.background,
      card: appTheme.colors.surface,
      text: appTheme.colors['on-background'],
      border: appTheme.colors.outline,
      notification: appTheme.colors.error,
    },
  };

    return (
    <SafeAreaProvider>
      <AppThemeProvider>
        <ThemeProvider value={navigationTheme}>
          <SafeAreaView
            edges={['top']}
            style={{
              flex: 1,
              backgroundColor: navigationTheme.colors.background,
            }}
          >
            <Stack>
              <Stack.Screen
                name="(tabs)"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="modal"
                options={{ presentation: 'modal' }}
              />
            </Stack>
          </SafeAreaView>
        </ThemeProvider>
      </AppThemeProvider>
    </SafeAreaProvider>
  );
}
