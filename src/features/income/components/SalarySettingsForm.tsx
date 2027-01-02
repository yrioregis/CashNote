
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Button, InputField } from '@/src/components/ui';
import { ConfirmDialog } from '@/src/components/ui/ConfirmDialog';
import { incomeRepository } from '@/src/database/repositories/incomeRepository';
import { useAppTheme } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';

interface SalarySettingsFormProps {
  year: number;
  onSuccess: () => void;
}

function formatCurrencyInput(value: string): string {
  const digits = value.replace(/\D/g, '');

  if (!digits) {
    return '';
  }

  const cents = Number(digits);

  return (cents / 100).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function parseCurrencyInput(value: string): number {
  const digits = value.replace(/\D/g, '');

  return digits ? Number(digits) : 0;
}

export function SalarySettingsForm({
  year,
  onSuccess,
}: SalarySettingsFormProps) {
  const theme = useAppTheme();

  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showApplyDialog, setShowApplyDialog] = useState(false);

  const busy = saving || applying;

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      try {
        setLoading(true);
        setError(null);

        const settings =
          await incomeRepository.findSalarySettings(year);

        if (active && settings) {
          setAmount(
            formatCurrencyInput(
              String(settings.baseAmountCents),
            ),
          );
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Não foi possível carregar o salário-base.',
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadSettings();

    return () => {
      active = false;
    };
  }, [year]);

  function validateAmount(): number | null {
    const cents = parseCurrencyInput(amount);

    if (!amount.trim()) {
      setError('Informe o salário-base.');
      return null;
    }

    if (!Number.isSafeInteger(cents)) {
      setError('Informe um valor válido.');
      return null;
    }

    return cents;
  }

  async function handleSave(): Promise<boolean> {
    const cents = validateAmount();

    if (cents === null) {
      return false;
    }

    try {
      setSaving(true);
      setError(null);

      await incomeRepository.saveSalarySettings(year, cents);

      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível salvar o salário-base.',
      );

      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleApply(): Promise<void> {
    if (applying) {
      return;
    }

    const cents = validateAmount();

    if (cents === null) {
      setShowApplyDialog(false);
      return;
    }

    try {
      setApplying(true);
      setError(null);

      await incomeRepository.saveSalarySettings(year, cents);
      await incomeRepository.applySalaryToYear(year);

      setShowApplyDialog(false);
      onSuccess();
    } catch (err) {
      setShowApplyDialog(false);

      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível aplicar o salário aos meses.',
      );
    } finally {
      setApplying(false);
    }
  }

  function confirmApply(): void {
    if (busy || validateAmount() === null) {
      return;
    }

    setShowApplyDialog(true);
  }

  async function handleSaveAndReturn(): Promise<void> {
    const success = await handleSave();

    if (success) {
      onSuccess();
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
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
            Salário-base
          </Text>

          <Text
            style={[
              styles.subtitle,
              { color: theme.colors['on-surface-variant'] },
            ]}
          >
            Configure o salário mensal de referência para {year}.
          </Text>
        </View>

        <InputField
          label="Valor do salário-base"
          variant="currency"
          placeholder="0,00"
          value={amount}
          onChangeText={(value) => {
            setAmount(formatCurrencyInput(value));
            setError(null);
          }}
          error={error ?? undefined}
        />

        <Text
          style={[
            styles.helper,
            { color: theme.colors['on-surface-variant'] },
          ]}
        >
          O salário-base pode ser ajustado individualmente em cada mês
          depois de aplicado.
        </Text>

        <View style={styles.actions}>
          <Button
            label="Salvar"
            onPress={() => void handleSaveAndReturn()}
            loading={saving}
            disabled={busy}
            style={styles.actionButton}
          />

          <Button
            label="Aplicar aos 12 meses"
            appearance="secondary"
            onPress={confirmApply}
            loading={applying}
            disabled={busy}
            style={styles.actionButton}
          />
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={showApplyDialog}
        title="Aplicar salário aos 12 meses?"
        message="Essa operação substituirá os valores salariais individuais já cadastrados em todos os meses do ano selecionado."
        confirmLabel="Aplicar"
        cancelLabel="Cancelar"
        variant="default"
        loading={applying}
        onConfirm={() => void handleApply()}
        onCancel={() => {
          if (!applying) {
            setShowApplyDialog(false);
          }
        }}
      />
    </View>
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
  helper: {
    fontFamily: resolveFontFamily('Commissioner', 400),
    fontSize: 12,
    lineHeight: 18,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    minWidth: 140,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
