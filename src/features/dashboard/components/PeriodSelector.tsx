
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/src/components/ui';
import { useAppTheme } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';

interface PeriodSelectorProps {
  month: number;
  year: number;
  onChange: (month: number, year: number) => void;
}

export function PeriodSelector({
  month,
  year,
  onChange,
}: PeriodSelectorProps) {
  const theme = useAppTheme();

  const currentDate = new Date(year, month - 1, 1);

  const periodLabel = new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric',
  }).format(currentDate);

  function changePeriod(offset: number) {
    const nextDate = new Date(year, month - 1 + offset, 1);

    onChange(
      nextDate.getMonth() + 1,
      nextDate.getFullYear(),
    );
  }

  return (
    <View style={styles.container}>
      <Button
        variant="icon"
        appearance="secondary"
        icon="chevron-back"
        accessibilityLabel="Mês anterior"
        onPress={() => changePeriod(-1)}
      />

      <Text
        style={[
          styles.label,
          { color: theme.colors['on-background'] },
        ]}
      >
        {periodLabel.charAt(0).toUpperCase() + periodLabel.slice(1)}
      </Text>

      <Button
        variant="icon"
        appearance="secondary"
        icon="chevron-forward"
        accessibilityLabel="Próximo mês"
        onPress={() => changePeriod(1)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  label: {
    flex: 1,
    textAlign: 'center',
    fontFamily: resolveFontFamily('Outfit', 600),
    fontSize: 18,
  },
});
