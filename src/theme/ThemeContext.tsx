
import {
    createContext,
    useContext,
    type ReactNode,
} from 'react';

import { useColorScheme } from '@/components/useColorScheme';
import { darkTheme, lightTheme } from '@/src/theme';
import type { AppTheme } from './types';

const ThemeContext = createContext<AppTheme>(lightTheme);

interface ThemeProviderProps {
  children: ReactNode;
}

export function AppThemeProvider({ children }: ThemeProviderProps) {
  const colorScheme = useColorScheme();

  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme(): AppTheme {
  return useContext(ThemeContext);
}
