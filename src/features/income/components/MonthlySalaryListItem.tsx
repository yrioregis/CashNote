
import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import type { MonthlySalary } from '@/src/database/repositories/incomeRepository';
import { useAppTheme } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';

interface MonthlySalaryListItemProps {
  salary: MonthlySalary;
  onPress: () => void;
}

const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export function MonthlySalaryListItem({
  salary,
  onPress,
}: MonthlySalaryListItemProps) {
  const theme = useAppTheme();

  const monthName = MONTH_NAMES[salary.month - 1];

  const formattedAmount = (salary.amountCents / 100).toLocaleString(
    'pt-BR',
    {
      style: 'currency',
      currency: 'BRL',
    },
  );

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Editar salário de ${monthName}: ${formattedAmount}`}
      style={({ pressed }) => [
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderBottomColor: theme.colors['outline-variant'],
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View style={styles.info}>
        <Text
          style={[
            styles.month,
            { color: theme.colors['on-surface'] },
          ]}
        >
          {monthName}
        </Text>

        <Text
          style={[
            styles.description,
            { color: theme.colors['on-surface-variant'] },
          ]}
        >
          Salário mensal
        </Text>
      </View>

      <View style={styles.valueContainer}>
        <Text
          style={[
            styles.amount,
            {
              color: theme.colors['on-surface'],
              fontFamily: resolveFontFamily('Spline Sans Mono', 500),
            },
          ]}
        >
          {formattedAmount}
        </Text>

        <Text
          style={[
            styles.editLabel,
            { color: theme.colors.primary },
          ]}
        >
          Editar
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  info: {
    flex: 1,
    gap: 3,
  },
  month: {
    fontFamily: resolveFontFamily('Commissioner', 600),
    fontSize: 14,
  },
  description: {
    fontFamily: resolveFontFamily('Commissioner', 400),
    fontSize: 12,
  },
  valueContainer: {
    alignItems: 'flex-end',
    gap: 4,
  },
  amount: {
    fontSize: 13,
  },
  editLabel: {
    fontFamily: resolveFontFamily('Commissioner', 600),
    fontSize: 11,
  },
});
