
import { useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    View
} from 'react-native';

import { Button, InputField } from '@/src/components/ui';
import {
    incomeRepository,
    type MonthlySalary,
} from '@/src/database/repositories/incomeRepository';
import { useAppTheme } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';

interface MonthlySalaryFormProps {
  salary: MonthlySalary;
  onSuccess: () => void;
  onCancel: () => void;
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

function formatCurrencyInput(value: string): string {
  const digits = value.replace(/\D/g, '');

  if (!digits) {
    return '';
  }

  return (Number(digits) / 100).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function parseCurrencyInput(value: string): number {
  const digits = value.replace(/\D/g, '');
  return digits ? Number(digits) : 0;
}

export function MonthlySalaryForm({
  salary,
  onSuccess,
  onCancel,
}: MonthlySalaryFormProps) {
  const theme = useAppTheme();

  const [amount, setAmount] = useState(
    formatCurrencyInput(String(salary.amountCents)),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const monthName = MONTH_NAMES[salary.month - 1];

  async function handleSave() {
    if (!amount.trim()) {
      setError('Informe o valor do salário.');
      return;
    }

    const amountCents = parseCurrencyInput(amount);

    if (!Number.isSafeInteger(amountCents)) {
      setError('Informe um valor válido.');
      return;
    }

    try {
      setSaving(true);
      setError(null);

      await incomeRepository.updateMonthlySalary(
        salary.year,
        salary.month,
        amountCents,
      );

      onSuccess();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível atualizar o salário.',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text
          style={[
            styles.title,
            { color: theme.colors['on-background'] },
          ]}
        >
          Ajustar salário
        </Text>

        <Text
          style={[
            styles.subtitle,
            { color: theme.colors['on-surface-variant'] },
          ]}
        >
          Altere o salário de {monthName} de {salary.year}.
          Os demais meses não serão modificados.
        </Text>
      </View>

      <InputField
        label="Valor do salário"
        variant="currency"
        placeholder="0,00"
        value={amount}
        onChangeText={(value) => {
          setAmount(formatCurrencyInput(value));
          setError(null);
        }}
        error={error ?? undefined}
      />

      <View style={styles.actions}>
        <Button
          label="Cancelar"
          appearance="secondary"
          onPress={onCancel}
          disabled={saving}
          style={styles.actionButton}
        />

        <Button
          label="Salvar"
          onPress={() => void handleSave()}
          loading={saving}
          disabled={saving}
          style={styles.actionButton}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    gap: 20,
    paddingBottom: 24,
  },
  header: {
    gap: 4,
  },
  title: {
    fontFamily: resolveFontFamily('Outfit', 600),
    fontSize: 22,
    lineHeight: 30,
  },
  subtitle: {
    fontFamily: resolveFontFamily('Commissioner', 400),
    fontSize: 13,
    lineHeight: 19,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
  },
});
