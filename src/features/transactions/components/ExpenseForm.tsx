
import { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';

import { Button, InputField, SelectionButton } from '@/src/components/ui';
import { categoryRepository, type Category } from '@/src/database/repositories/categoryRepository';
import {
  expenseRepository,
  type ExpenseMonth,
  type ExpenseRecurrenceType,
} from '@/src/database/repositories/expenseRepository';
import { useAppTheme } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';

interface ExpenseFormProps {
  year: number;
  onSuccess: () => void;
  onCancel: () => void;
  expense?: ExpenseMonth;
}

const months = [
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

function parseCurrencyToCents(value: string): number | null {
  const normalized = value
    .trim()
    .replace(/[R$\s]/g, '')
    .replace(/\./g, '')
    .replace(',', '.');

  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    return null;
  }

  const cents = Math.round(Number(normalized) * 100);

  return Number.isSafeInteger(cents) ? cents : null;
}

function formatCentsToInput(amountCents: number): string {
  return (amountCents / 100).toFixed(2).replace('.', ',');
}

export function ExpenseForm({
  year,
  onSuccess,
  onCancel,
  expense,
}: ExpenseFormProps) {
  const theme = useAppTheme();

  const [description, setDescription] = useState(
    expense?.description ?? '',
  );

  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);

  const [categoryId, setCategoryId] = useState<number | null>(
    expense?.categoryId ?? null,
  );

  const [recurrenceType, setRecurrenceType] =
    useState<ExpenseRecurrenceType>(
      expense?.recurrenceType ?? 'fixed',
    );

  const [fixedAmount, setFixedAmount] = useState('');

  const [dueDay, setDueDay] = useState(
    expense?.dueDay != null ? String(expense.dueDay) : '',
  );

  const [monthlyAmounts, setMonthlyAmounts] = useState<
    Record<number, string>
  >({});

  const [loadingCategories, setLoadingCategories] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadCategories() {
      try {
        const result = await categoryRepository.findAll('expense');
        setCategories(result);
      } catch {
        setError('Não foi possível carregar as categorias.');
      } finally {
        setLoadingCategories(false);
      }
    }

    void loadCategories();
  }, []);

    useEffect(() => {
                
        if (!expense) {
        return;
        }

        const expenseId = expense.expenseId;
        const expenseMonth = expense.month;
        async function loadMonthlyValues() {
        try {
            setError(null);

            const result = await expenseRepository.findByYear(
            expenseId,
            year,
            );

            const values: Record<number, string> = {};

            result.forEach((item) => {
            values[item.month] = formatCentsToInput(item.amountCents);
            });

            setMonthlyAmounts(values);

            const currentMonth = result.find(
              (item) => item.month === expenseMonth,
            );

            setDueDay(
              currentMonth?.dueDay != null
                ? String(currentMonth.dueDay)
                : '',
            );

            if (result.length > 0) {
            setFixedAmount(
                formatCentsToInput(result[0].amountCents),
            );
            }
        } catch (err) {
            setError(
            err instanceof Error
                ? err.message
                : 'Não foi possível carregar os valores mensais.',
            );
        }
        }

        void loadMonthlyValues();
    }, [expense, year]);

  function updateMonthlyAmount(month: number, value: string) {
    setMonthlyAmounts((current) => ({
      ...current,
      [month]: value,
    }));
  }

  async function handleTogglePaymentStatus() {
    if (!expense) {
      return;
    }

    const nextStatus =
      expense.status === 'paid' ? 'pending' : 'paid';

    try {
      setUpdatingStatus(true);
      setError(null);

      await expenseRepository.setMonthlyStatus(
        expense.expenseId,
        year,
        expense.month,
        nextStatus,
      );

      onSuccess();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível atualizar o status do pagamento.',
      );
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function handleSave() {
    if (!description.trim()) {
      setError('Informe a descrição da despesa.');
      return;
    }

    const normalizedDueDay = dueDay.trim();

    const parsedDueDay =
      normalizedDueDay === '' ? null : Number(normalizedDueDay);

    if (
      parsedDueDay !== null &&
      (!Number.isInteger(parsedDueDay) ||
        parsedDueDay < 1 ||
        parsedDueDay > 31)
    ) {
      setError('O dia do vencimento deve estar entre 1 e 31.');
      return;
    }

    const amounts: number[] = [];

    if (recurrenceType === 'fixed' && !expense) {
      const cents = parseCurrencyToCents(fixedAmount);

      if (cents === null || cents < 0) {
        setError('Informe um valor fixo válido.');
        return;
      }

      amounts.push(...Array(12).fill(cents));
    } else {
      for (let month = 1; month <= 12; month += 1) {
        const inputValue = monthlyAmounts[month]?.trim() ?? '';
        const cents = inputValue === ''
        ? 0
        : parseCurrencyToCents(inputValue);

        if (cents === null || cents < 0) {
          setError(
            `Informe um valor válido para ${months[month - 1]}.`,
          );
          return;
        }

        amounts.push(cents);
      }
    }

    try {
      setSaving(true);
      setError(null);

      if (expense) {
        await expenseRepository.updateWithMonthlyValues(
            expense.expenseId,
            description.trim(),
            recurrenceType,
            categoryId,
            year,
            amounts,
            parsedDueDay,
        );
        } else {
        await expenseRepository.createWithMonthlyValues(
            description.trim(),
            recurrenceType,
            categoryId,
            year,
            amounts,
            parsedDueDay
        );
        }

        onSuccess();

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível cadastrar a despesa.',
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
      <Text
        style={[
          styles.title,
          {
            color: theme.colors['on-background'],
            fontFamily: resolveFontFamily('Outfit', 600),
          },
        ]}
      >
        {expense ? 'Editar despesa' : 'Nova despesa'}
      </Text>

      <InputField
        label="Descrição"
        placeholder="Ex.: Conta de energia"
        value={description}
        onChangeText={setDescription}
        maxLength={100}
      />

      <View style={styles.section}>
        <Text
          style={[
            styles.sectionTitle,
            { color: theme.colors['on-surface'] },
          ]}
        >
          Categoria
        </Text>

        {loadingCategories ? (
          <Text style={{ color: theme.colors['on-surface-variant'] }}>
            Carregando categorias...
          </Text>
        ) : (
          <View style={styles.options}>
            <SelectionButton
              label="Sem categoria"
              selected={categoryId === null}
              onPress={() => setCategoryId(null)}
            />

            {categories.map((category) => (
              <SelectionButton
                key={category.id}
                label={category.name}
                selected={categoryId === category.id}
                onPress={() => setCategoryId(category.id)}
              />
            ))}
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text
          style={[
            styles.sectionTitle,
            { color: theme.colors['on-surface'] },
          ]}
        >
          Tipo de despesa
        </Text>

        <View style={styles.options}>
          <SelectionButton
            label="Fixa"
            selected={recurrenceType === 'fixed'}
            onPress={() => setRecurrenceType('fixed')}
          />

          <SelectionButton
            label="Variável"
            selected={recurrenceType === 'variable'}
            onPress={() => setRecurrenceType('variable')}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text
          style={[
            styles.sectionTitle,
            { color: theme.colors['on-surface'] },
          ]}
        >
          Dia do vencimento
        </Text>

        <TextInput
          style={[
            styles.dueDayInput,
            {
              color: theme.colors['on-surface'],
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors['outline'],
            },
          ]}
          value={dueDay}
          onChangeText={(value) =>
            setDueDay(value.replace(/[^0-9]/g, '').slice(0, 2))
          }
          placeholder="Ex.: 10"
          placeholderTextColor={theme.colors['on-surface-variant']}
          keyboardType="number-pad"
          maxLength={2}
        />

        <Text
          style={{
            color: theme.colors['on-surface-variant'],
            fontSize: 12,
          }}
        >
          Informe um dia entre 1 e 31. Deixe vazio se não houver vencimento definido.
        </Text>
      </View>

      {recurrenceType === 'fixed' && !expense ? (
        <InputField
          label="Valor mensal"
          variant="currency"
          placeholder="0,00"
          value={fixedAmount}
          onChangeText={setFixedAmount}
          helperText="Este valor será aplicado aos 12 meses do ano."
        />
      ) : (
        <View style={styles.section}>
          <Text
            style={[
              styles.sectionTitle,
              { color: theme.colors['on-surface'] },
            ]}
          >
            Valores mensais — {year}
          </Text>

          {months.map((month, index) => (
            <InputField
              key={month}
              label={month}
              variant="currency"
              placeholder="0,00"
              value={monthlyAmounts[index + 1] ?? ''}
              onChangeText={(value) =>
                updateMonthlyAmount(index + 1, value)
              }
            />
          ))}
        </View>
      )}

      {expense && (
        <View style={styles.section}>
          <Text
            style={[
              styles.sectionTitle,
              { color: theme.colors['on-surface'] },
            ]}
          >
            Status do pagamento: {expense.status === 'paid' ? 'Pago' : 'Pendente'}
          </Text>

          <Button
            label={
              expense.status === 'paid'
                ? 'Voltar para pendente'
                : 'Marcar como paga'
            }
            appearance={expense.status === 'paid' ? 'secondary' : undefined}
            onPress={() => void handleTogglePaymentStatus()}
            loading={updatingStatus}
            disabled={saving}
          />
        </View>
      )}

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
        />

        <Button
          label={expense ? 'Salvar alterações' : 'Salvar despesa'}
          onPress={() => void handleSave()}
          loading={saving}
          disabled={loadingCategories}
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
  title: {
    fontSize: 22,
    lineHeight: 30,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: resolveFontFamily('Commissioner', 600),
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  error: {
    fontSize: 13,
    lineHeight: 19,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  dueDayInput: {
    height: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    fontFamily: resolveFontFamily('Commissioner', 400),
  },
});
