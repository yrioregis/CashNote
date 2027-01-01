
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from 'react';

const FINANCIAL_YEAR_KEY = '@cashnote:financial-year';

interface FinancialYearContextValue {
  financialYear: number;
  setFinancialYear: (year: number) => Promise<void>;
  isFinancialYearReady: boolean;
}

const FinancialYearContext =
  createContext<FinancialYearContextValue | null>(null);

interface FinancialYearProviderProps {
  children: ReactNode;
}

export function FinancialYearProvider({
  children,
}: FinancialYearProviderProps) {
  const [financialYear, setFinancialYearState] = useState(
    () => new Date().getFullYear(),
  );

  const [isFinancialYearReady, setIsFinancialYearReady] =
    useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadFinancialYear() {
      try {
        const storedYear = await AsyncStorage.getItem(
          FINANCIAL_YEAR_KEY,
        );

        const parsedYear = Number(storedYear);

        if (
          mounted &&
          storedYear !== null &&
          Number.isInteger(parsedYear) &&
          parsedYear >= 1900 &&
          parsedYear <= 9999
        ) {
          setFinancialYearState(parsedYear);
        }
      } catch (error) {
        console.error('Erro ao carregar ano financeiro:', error);
      } finally {
        if (mounted) {
          setIsFinancialYearReady(true);
        }
      }
    }

    void loadFinancialYear();

    return () => {
      mounted = false;
    };
  }, []);

  const setFinancialYear = useCallback(async (year: number) => {
    if (!Number.isInteger(year) || year < 1900 || year > 9999) {
      throw new Error('Ano financeiro inválido.');
    }

    await AsyncStorage.setItem(
      FINANCIAL_YEAR_KEY,
      String(year),
    );

    setFinancialYearState(year);
  }, []);

  return (
    <FinancialYearContext.Provider
      value={{
        financialYear,
        setFinancialYear,
        isFinancialYearReady,
      }}
    >
      {children}
    </FinancialYearContext.Provider>
  );
}

export function useFinancialYear() {
  const context = useContext(FinancialYearContext);

  if (!context) {
    throw new Error(
      'useFinancialYear deve ser utilizado dentro de FinancialYearProvider.',
    );
  }

  return context;
}
