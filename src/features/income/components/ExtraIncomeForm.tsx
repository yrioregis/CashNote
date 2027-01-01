
import { useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { Button, InputField, SelectionButton } from '@/src/components/ui';
import {
    incomeRepository,
    type ExtraIncome,
} from '@/src/database/repositories/incomeRepository';
import { useAppTheme } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';

interface ExtraIncomeFormProps {
  year: number;
  month: number;
  income?: ExtraIncome;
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

const SUGGESTIONS = [
  '13º salário',
  'Férias',
  'Restituição do IR',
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

export function ExtraIncomeForm({
  year,
  month,
  income,
  onSuccess,
  onCancel,
}: ExtraIncomeFormProps) {
  const theme = useAppTheme();

  const [description, setDescription] = useState(
    income?.description ?? '',
  );
  const [amount, setAmount] = useState(
    income
      ? formatCurrencyInput(String(income.amountCents))
      : '',
  );
  const [selectedMonth, setSelectedMonth] = useState(
    income?.month ?? month,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const editing = Boolean(income);

  async function handleSave() {
    const normalizedDescription = description.trim();

    if (!normalizedDescription) {
      setError('Informe a descrição do provento.');
      return;
    }

    if (!amount.trim()) {
      setError('Informe o valor do provento.');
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

      if (income) {
        await incomeRepository.updateExtra(
          income.id,
          normalizedDescription,
          amountCents,
          year,
          selectedMonth,
        );
      } else {
        await incomeRepository.createExtra(
          normalizedDescription,
          amountCents,
          year,
          selectedMonth,
        );
      }

      onSuccess();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível salvar o provento.',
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
          {editing ? 'Editar provento' : 'Adicionar provento'}
        </Text>

        <Text
          style={[
            styles.subtitle,
            { color: theme.colors['on-surface-variant'] },
          ]}
        >
          Registre um valor extra recebido em {year}.
        </Text>
      </View>

      <InputField
        label="Descrição"
        placeholder="Ex.: 13º salário"
        value={description}
        onChangeText={(value) => {
          setDescription(value);
          setError(null);
        }}
      />

      {!editing && (
        <View style={styles.section}>
          <Text
            style={[
              styles.label,
              { color: theme.colors['on-surface'] },
            ]}
          >
            Sugestões
          </Text>

          <View style={styles.suggestions}>
            {SUGGESTIONS.map((suggestion) => (
              <SelectionButton
                key={suggestion}
                label={suggestion}
                selected={description === suggestion}
                onPress={() => {
                  setDescription(suggestion);
                  setError(null);
                }}
              />
            ))}
          </View>
        </View>
      )}

      <InputField
        label="Valor recebido"
        variant="currency"
        placeholder="0,00"
        value={amount}
        onChangeText={(value) => {
          setAmount(formatCurrencyInput(value));
          setError(null);
        }}
      />

      <View style={styles.section}>
        <Text
          style={[
            styles.label,
            { color: theme.colors['on-surface'] },
          ]}
        >
          Mês de recebimento
        </Text>

        <View style={styles.months}>
          {MONTH_NAMES.map((name, index) => {
            const monthNumber = index + 1;

            return (
              <SelectionButton
                key={monthNumber}
                label={name}
                selected={selectedMonth === monthNumber}
                onPress={() => setSelectedMonth(monthNumber)}
              />
            );
          })}
        </View>
      </View>

      {error && (
        <Text
          style={[
            styles.error,
            { color: theme.colors.error },
          ]}
        >
          {error}
        </Text>
      )}

      <View style={styles.actions}>
        <Button
          label="Cancelar"
          appearance="secondary"
          onPress={onCancel}
          disabled={saving}
          style={styles.actionButton}
        />

        <Button
          label={editing ? 'Salvar alterações' : 'Cadastrar'}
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
  section: {
    gap: 10,
  },
  label: {
    fontFamily: resolveFontFamily('Commissioner', 600),
    fontSize: 14,
  },
  suggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  months: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  error: {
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
