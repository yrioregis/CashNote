
import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import type { ExtraIncome } from '@/src/database/repositories/incomeRepository';
import { useAppTheme } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';

interface ExtraIncomeListItemProps {
  income: ExtraIncome;
  onPress: () => void;
  onDelete: () => void;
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

export function ExtraIncomeListItem({
  income,
  onPress,
  onDelete,
}: ExtraIncomeListItemProps) {
  const theme = useAppTheme();

  const monthName = MONTH_NAMES[income.month - 1];

  const formattedAmount = (income.amountCents / 100).toLocaleString(
    'pt-BR',
    {
      style: 'currency',
      currency: 'BRL',
    },
  );

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderBottomColor: theme.colors['outline-variant'],
        },
      ]}
    >
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Editar ${income.description}, ${monthName}, ${formattedAmount}`}
        style={({ pressed }) => [
          styles.infoContainer,
          { opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <View style={styles.info}>
          <Text
            style={[
              styles.description,
              { color: theme.colors['on-surface'] },
            ]}
          >
            {income.description}
          </Text>

          <Text
            style={[
              styles.month,
              { color: theme.colors['on-surface-variant'] },
            ]}
          >
            Recebido em {monthName}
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

      <Pressable
        onPress={onDelete}
        accessibilityRole="button"
        accessibilityLabel={`Excluir ${income.description}`}
        hitSlop={8}
        style={({ pressed }) => [
          styles.deleteButton,
          { opacity: pressed ? 0.5 : 1 },
        ]}
      >
        <Text
          style={[
            styles.deleteLabel,
            { color: theme.colors.error },
          ]}
        >
          Excluir
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  infoContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  info: {
    flex: 1,
    gap: 3,
    paddingRight: 4,
  },
  description: {
    fontFamily: resolveFontFamily('Commissioner', 600),
    fontSize: 14,
  },
  month: {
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
  deleteButton: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  deleteLabel: {
    fontFamily: resolveFontFamily('Commissioner', 600),
    fontSize: 12,
  },
});
