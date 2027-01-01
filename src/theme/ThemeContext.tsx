
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import { useColorScheme } from '@/components/useColorScheme';
import { darkTheme, lightTheme } from '@/src/theme';
import type { AppTheme, ThemePreference } from './types';

const THEME_PREFERENCE_KEY = '@cashnote:theme-preference';

interface ThemeContextValue {
  theme: AppTheme;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => Promise<void>;
  isThemeReady: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

interface ThemeProviderProps {
  children: ReactNode;
}

export function AppThemeProvider({ children }: ThemeProviderProps) {
  const systemColorScheme = useColorScheme();

  const [preference, setPreferenceState] =
    useState<ThemePreference>('system');

  const [isThemeReady, setIsThemeReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadPreference() {
      try {
        const storedPreference = await AsyncStorage.getItem(
          THEME_PREFERENCE_KEY,
        );

        if (
          mounted &&
          (
            storedPreference === 'light' ||
            storedPreference === 'dark' ||
            storedPreference === 'system'
          )
        ) {
          setPreferenceState(storedPreference);
        }
      } catch (error) {
        console.error('Erro ao carregar preferência de tema:', error);
      } finally {
        if (mounted) {
          setIsThemeReady(true);
        }
      }
    }

    void loadPreference();

    return () => {
      mounted = false;
    };
  }, []);

  async function setPreference(nextPreference: ThemePreference) {
    await AsyncStorage.setItem(
      THEME_PREFERENCE_KEY,
      nextPreference,
    );

    setPreferenceState(nextPreference);
  }

  const effectiveMode =
    preference === 'system'
      ? systemColorScheme
      : preference;

  const theme =
    effectiveMode === 'dark'
      ? darkTheme
      : lightTheme;

  return (
    <ThemeContext.Provider
      value={{
        theme,
        preference,
        setPreference,
        isThemeReady,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme(): AppTheme {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      'useAppTheme deve ser utilizado dentro de AppThemeProvider.',
    );
  }

  return context.theme;
}

export function useThemePreference() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      'useThemePreference deve ser utilizado dentro de AppThemeProvider.',
    );
  }

  return {
    preference: context.preference,
    setPreference: context.setPreference,
    isThemeReady: context.isThemeReady,
  };
}
