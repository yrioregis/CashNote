
import { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Button } from '@/src/components/ui';
import { ConfirmDialog } from '@/src/components/ui/ConfirmDialog';
import {
  incomeRepository,
  type ExtraIncome,
  type MonthlySalary,
} from '@/src/database/repositories/incomeRepository';
import { PeriodSelector } from '@/src/features/dashboard/components/PeriodSelector';
import { ExtraIncomeForm } from '@/src/features/income/components/ExtraIncomeForm';
import { ExtraIncomeListItem } from '@/src/features/income/components/ExtraIncomeListItem';
import { MonthlySalaryForm } from '@/src/features/income/components/MonthlySalaryForm';
import { MonthlySalaryListItem } from '@/src/features/income/components/MonthlySalaryListItem';
import { SalarySettingsForm } from '@/src/features/income/components/SalarySettingsForm';
import { useIncome } from '@/src/features/income/hooks/useIncome';
import { useFinancialYear } from '@/src/features/settings/FinancialYearContext';
import { useAppTheme } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';

type ActiveForm =
  | 'settings'
  | 'salary'
  | 'extra'
  | null;

export function IncomeScreen() {
  const theme = useAppTheme();

  const [month, setMonth] = useState(
    () => new Date().getMonth() + 1,
  );

  const { financialYear, setFinancialYear } = useFinancialYear();

  const [activeForm, setActiveForm] = useState<ActiveForm>(null);
  const [editingSalary, setEditingSalary] =
    useState<MonthlySalary | null>(null);
  const [editingExtra, setEditingExtra] =
    useState<ExtraIncome | undefined>(undefined);

  const [extraToDelete, setExtraToDelete] =
    useState<ExtraIncome | null>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [deletingExtra, setDeletingExtra] = useState(false);

  const {
    settings,
    salaries,
    extras,
    loading,
    error,
    refresh,
  } = useIncome(financialYear, month);

  const selectedSalary = salaries.find(
    (salary) => salary.month === month,
  );

  const selectedExtras = extras.filter(
    (income) => income.month === month,
  );

  const salaryTotalCents = selectedSalary?.amountCents ?? 0;

  const extraTotalCents = selectedExtras.reduce(
    (total, income) => total + income.amountCents,
    0,
  );

  const monthlyTotalCents = salaryTotalCents + extraTotalCents;

  function formatCurrency(amountCents: number): string {
    return (amountCents / 100).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  }

  async function handlePeriodChange(
    nextMonth: number,
    nextYear: number,
  ) {
    try {
      if (nextYear !== financialYear) {
        await setFinancialYear(nextYear);
      }

      setMonth(nextMonth);
      setActiveForm(null);
    } catch (error) {
      console.error('Erro ao alterar período dos proventos:', error);
    }
  }

  function handleOpenSalarySettings() {
    setActiveForm('settings');
  }

  function handleOpenSalaryForm(salary: MonthlySalary) {
    setEditingSalary(salary);
    setActiveForm('salary');
  }

  function handleOpenExtraForm(income?: ExtraIncome) {
    setEditingExtra(income);
    setActiveForm('extra');
  }

  function handleDeleteExtra(income: ExtraIncome) {
    setDialogError(null);
    setExtraToDelete(income);
  }

  async function confirmDeleteExtra() {
    if (!extraToDelete || deletingExtra) {
      return;
    }

    const income = extraToDelete;

    try {
      setDeletingExtra(true);

      await incomeRepository.deleteExtra(income.id);

      setExtraToDelete(null);

      await refresh();
    } catch {
      setExtraToDelete(null);
      setDialogError(
        'Não foi possível excluir o provento. Tente novamente.',
      );
    } finally {
      setDeletingExtra(false);
    }
  }

  function closeDeleteDialog() {
    if (deletingExtra) {
      return;
    }

    setExtraToDelete(null);
    setDialogError(null);
  }

  function handleCancelForm() {
    setActiveForm(null);
    setEditingSalary(null);
    setEditingExtra(undefined);
  }

  function handleSuccess() {
    handleCancelForm();
    void refresh();
  }

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text
            style={[
              styles.title,
              { color: theme.colors['on-background'] },
            ]}
          >
            Proventos
          </Text>

          <Text
            style={[
              styles.subtitle,
              { color: theme.colors['on-surface-variant'] },
            ]}
          >
            Gerencie seu salário e outros recebimentos.
          </Text>
        </View>
      </View>

      {activeForm === 'settings' ? (
        <SalarySettingsForm
          year={financialYear}
          onSuccess={handleSuccess}
        />
      ) : activeForm === 'salary' && editingSalary ? (
        <MonthlySalaryForm
          salary={editingSalary}
          onSuccess={handleSuccess}
          onCancel={handleCancelForm}
        />
      ) : activeForm === 'extra' ? (
        <ExtraIncomeForm
          year={financialYear}
          month={month}
          income={editingExtra}
          onSuccess={handleSuccess}
          onCancel={handleCancelForm}
        />
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <PeriodSelector
            month={month}
            year={financialYear}
            onChange={handlePeriodChange}
          />

          {loading ? (
            <ActivityIndicator
              size="large"
              color={theme.colors.primary}
            />
          ) : (
            <>
              {error && (
                <View style={styles.section}>
                  <Text
                    style={[
                      styles.error,
                      { color: theme.colors.error },
                    ]}
                  >
                    {error}
                  </Text>

                  <Button
                    label="Tentar novamente"
                    appearance="secondary"
                    onPress={() => void refresh()}
                  />
                </View>
              )}

              <View
                style={[
                  styles.summary,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors['outline-variant'],
                  },
                ]}
              >
                <Text
                  style={[
                    styles.summaryLabel,
                    { color: theme.colors['on-surface-variant'] },
                  ]}
                >
                  Total de proventos do mês
                </Text>

                <Text
                  style={[
                    styles.summaryAmount,
                    {
                      color: theme.colors.primary,
                      fontFamily: resolveFontFamily(
                        'Spline Sans Mono',
                        600,
                      ),
                    },
                  ]}
                >
                  {formatCurrency(monthlyTotalCents)}
                </Text>

                <View style={styles.summaryDetails}>
                  <View style={styles.summaryDetail}>
                    <Text
                      style={[
                        styles.detailLabel,
                        { color: theme.colors['on-surface-variant'] },
                      ]}
                    >
                      Salário
                    </Text>

                    <Text
                      style={[
                        styles.detailValue,
                        { color: theme.colors['on-surface'] },
                      ]}
                    >
                      {formatCurrency(salaryTotalCents)}
                    </Text>
                  </View>

                  <View style={styles.summaryDetail}>
                    <Text
                      style={[
                        styles.detailLabel,
                        { color: theme.colors['on-surface-variant'] },
                      ]}
                    >
                      Extras
                    </Text>

                    <Text
                      style={[
                        styles.detailValue,
                        { color: theme.colors['on-surface'] },
                      ]}
                    >
                      {formatCurrency(extraTotalCents)}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionTitleContainer}>
                    <Text
                      style={[
                        styles.sectionTitle,
                        { color: theme.colors['on-background'] },
                      ]}
                    >
                      Salário-base
                    </Text>

                    <Text
                      style={[
                        styles.sectionDescription,
                        { color: theme.colors['on-surface-variant'] },
                      ]}
                    >
                      Configuração anual de {financialYear}
                    </Text>
                  </View>

                  <Button
                    label={settings ? 'Editar' : 'Configurar'}
                    appearance="secondary"
                    onPress={handleOpenSalarySettings}
                  />
                </View>

                <View
                  style={[
                    styles.baseSalary,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors['outline-variant'],
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.baseSalaryLabel,
                      { color: theme.colors['on-surface-variant'] },
                    ]}
                  >
                    Valor mensal de referência
                  </Text>

                  <Text
                    style={[
                      styles.baseSalaryAmount,
                      { color: theme.colors['on-surface'] },
                    ]}
                  >
                    {formatCurrency(settings?.baseAmountCents ?? 0)}
                  </Text>

                  {!settings && (
                    <Text
                      style={[
                        styles.helper,
                        { color: theme.colors['on-surface-variant'] },
                      ]}
                    >
                      Configure o salário-base para começar.
                    </Text>
                  )}
                </View>
              </View>

              <View style={styles.section}>
                <Text
                  style={[
                    styles.sectionTitle,
                    { color: theme.colors['on-background'] },
                  ]}
                >
                  Salários mensais
                </Text>

                <Text
                  style={[
                    styles.sectionDescription,
                    { color: theme.colors['on-surface-variant'] },
                  ]}
                >
                  Selecione um mês para ajustar seu valor individual.
                </Text>

                {salaries.length === 0 ? (
                  <Text
                    style={[
                      styles.emptyText,
                      { color: theme.colors['on-surface-variant'] },
                    ]}
                  >
                    Nenhum salário cadastrado. Configure o salário-base
                    e aplique-o aos 12 meses.
                  </Text>
                ) : (
                  <View
                    style={[
                      styles.list,
                      {
                        backgroundColor: theme.colors.surface,
                        borderColor: theme.colors['outline-variant'],
                      },
                    ]}
                  >
                    {salaries.map((salary) => (
                      <MonthlySalaryListItem
                        key={salary.id}
                        salary={salary}
                        onPress={() => handleOpenSalaryForm(salary)}
                      />
                    ))}
                  </View>
                )}
              </View>

              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionTitleContainer}>
                    <Text
                      style={[
                        styles.sectionTitle,
                        { color: theme.colors['on-background'] },
                      ]}
                    >
                      Proventos extras
                    </Text>

                    <Text
                      style={[
                        styles.sectionDescription,
                        { color: theme.colors['on-surface-variant'] },
                      ]}
                    >
                      Recebimentos adicionais de {financialYear}
                    </Text>
                  </View>

                  <Button
                    label="Adicionar"
                    onPress={() => handleOpenExtraForm()}
                  />
                </View>

                {selectedExtras.length === 0 ? (
                  <Text
                    style={[
                      styles.emptyText,
                      { color: theme.colors['on-surface-variant'] },
                    ]}
                  >
                    Nenhum provento extra cadastrado neste mês.
                  </Text>
                ) : (
                  <View
                    style={[
                      styles.list,
                      {
                        backgroundColor: theme.colors.surface,
                        borderColor: theme.colors['outline-variant'],
                      },
                    ]}
                  >
                    {selectedExtras.map((income) => (
                      <ExtraIncomeListItem
                        key={income.id}
                        income={income}
                        onPress={() => handleOpenExtraForm(income)}
                        onDelete={() => handleDeleteExtra(income)}
                      />
                    ))}
                  </View>
                )}
              </View>
            </>
          )}
        </ScrollView>
      )}

      <ConfirmDialog
        visible={!!extraToDelete || !!dialogError}
        title={
          dialogError
            ? 'Não foi possível excluir'
            : 'Excluir provento?'
        }
        message={
          dialogError
            ? dialogError
            : `Deseja realmente excluir "${extraToDelete?.description}"? Essa ação não poderá ser desfeita.`
        }
        confirmLabel={dialogError ? 'Entendi' : 'Excluir'}
        cancelLabel={dialogError ? '' : 'Cancelar'}
        variant={dialogError ? 'default' : 'danger'}
        loading={deletingExtra}
        onConfirm={
          dialogError
            ? () => setDialogError(null)
            : confirmDeleteExtra
        }
        onCancel={closeDeleteDialog}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 16,
    gap: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 24,
  },
  headerText: {
    flex: 1,
    flexShrink: 1,
    gap: 4,
  },
  title: {
    fontFamily: resolveFontFamily('Outfit', 600),
    fontSize: 26,
    lineHeight: 34,
  },
  subtitle: {
    fontFamily: resolveFontFamily('Commissioner', 400),
    fontSize: 13,
    lineHeight: 19,
  },
  scroll: {
    flex: 1,
  },
  content: {
    gap: 24,
    paddingBottom: 32,
  },
  summary: {
    padding: 16,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  summaryLabel: {
    fontFamily: resolveFontFamily('Commissioner', 600),
    fontSize: 13,
  },
  summaryAmount: {
    fontSize: 25,
  },
  summaryDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  summaryDetail: {
    flex: 1,
    gap: 4,
  },
  detailLabel: {
    fontFamily: resolveFontFamily('Commissioner', 400),
    fontSize: 12,
  },
  detailValue: {
    fontFamily: resolveFontFamily('Spline Sans Mono', 500),
    fontSize: 13,
  },
  section: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sectionTitleContainer: {
    flex: 1,
    gap: 4,
  },
  sectionTitle: {
    fontFamily: resolveFontFamily('Outfit', 600),
    fontSize: 18,
    lineHeight: 24,
  },
  sectionDescription: {
    fontFamily: resolveFontFamily('Commissioner', 400),
    fontSize: 12,
    lineHeight: 18,
  },
  baseSalary: {
    padding: 16,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 6,
  },
  baseSalaryLabel: {
    fontFamily: resolveFontFamily('Commissioner', 400),
    fontSize: 12,
  },
  baseSalaryAmount: {
    fontFamily: resolveFontFamily('Spline Sans Mono', 600),
    fontSize: 20,
  },
  helper: {
    fontFamily: resolveFontFamily('Commissioner', 400),
    fontSize: 12,
    lineHeight: 18,
  },
  list: {
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
    overflow: 'hidden',
  },
  emptyText: {
    fontFamily: resolveFontFamily('Commissioner', 400),
    fontSize: 13,
    lineHeight: 20,
  },
  error: {
    fontFamily: resolveFontFamily('Commissioner', 400),
    fontSize: 13,
    lineHeight: 19,
  },
});
