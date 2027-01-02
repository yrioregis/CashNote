
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Button, Card, StatusBadge } from '@/src/components/ui';
import { ConfirmDialog } from '@/src/components/ui/ConfirmDialog';
import {
  categoryRepository,
  type Category,
  type CategoryType,
} from '@/src/database/repositories/categoryRepository';
import { CategoryForm } from '@/src/features/categories/components/CategoryForm';
import { useAppTheme } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';

export default function CategoriesScreen() {
  const theme = useAppTheme();

  const [categories, setCategories] = useState<Category[]>([]);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [selectedType, setSelectedType] = useState<CategoryType>('expense');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [categoryToToggle, setCategoryToToggle] = useState<Category | null>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [dialogLoading, setDialogLoading] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result =
        await categoryRepository.findAllIncludingInactive(selectedType);

      setCategories(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar as categorias.',
      );
    } finally {
      setLoading(false);
    }
  }, [selectedType]);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  function handleToggleCategory(category: Category) {
    setDialogError(null);
    setCategoryToToggle(category);
  }

  async function confirmToggleCategory() {
    if (!categoryToToggle || dialogLoading) {
      return;
    }

    const category = categoryToToggle;
    const nextActive = !category.active;

    setDialogLoading(true);

    try {
      await categoryRepository.setActive(category.id, nextActive);

      setCategoryToToggle(null);

      await loadCategories();
    } catch (err) {
      setCategoryToToggle(null);

      setDialogError(
        err instanceof Error
          ? err.message
          : 'Não foi possível atualizar a categoria.',
      );
    } finally {
      setDialogLoading(false);
    }
  }

  function closeDialog() {
    if (dialogLoading) {
      return;
    }

    setCategoryToToggle(null);
    setDialogError(null);
  }

  function renderCategory({ item }: { item: Category }) {
    return (
      <Card style={styles.categoryCard}>
        <View style={styles.categoryContent}>
          <View
            style={[
              styles.categoryIcon,
              { backgroundColor: theme.colors['primary-container'] },
            ]}
          >
            <Text
              style={[
                styles.categoryIconText,
                { color: theme.colors['on-primary-container'] },
              ]}
            >
              {item.type === 'expense' ? '−' : '+'}
            </Text>
          </View>

          <View style={styles.categoryInfo}>
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={[
                styles.categoryName,
                { color: theme.colors['on-surface'] },
              ]}
            >
              {item.name}
            </Text>

            <View style={styles.categoryBadges}>
              <StatusBadge
                label={item.type === 'expense' ? 'Despesa' : 'Receita'}
                variant={item.type === 'expense' ? 'warning' : 'success'}
              />

              <StatusBadge
                label={item.active ? 'Ativa' : 'Inativa'}
                variant={item.active ? 'success' : 'neutral'}
              />
            </View>
          </View>

          <View style={styles.categoryActions}>
            <Button
              variant="icon"
              appearance="secondary"
              icon="create-outline"
              iconSize={16}
              accessibilityLabel={`Editar ${item.name}`}
              onPress={() => {
                setEditingCategory(item);
                setShowForm(true);
              }}
            />

            <Button
              variant="icon"
              appearance="secondary"
              icon={item.active ? 'eye-off-outline' : 'refresh-outline'}
              iconSize={14}
              accessibilityLabel={
                item.active
                  ? `Desativar ${item.name}`
                  : `Reativar ${item.name}`
              }
              onPress={() => handleToggleCategory(item)}
            />
          </View>
        </View>
      </Card>
    );
  }

  return (
    <View
      style={[
        styles.screen,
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
            Categorias
          </Text>

          <Text
            style={[
              styles.subtitle,
              { color: theme.colors['on-surface-variant'] },
            ]}
          >
            Organize suas receitas e despesas
          </Text>
        </View>

        {!showForm && (
          <Button
            label="Adicionar"
            icon="add"
            variant="with-icon"
            onPress={() => {
              setEditingCategory(null);
              setShowForm(true);
            }}
            style={{ flexShrink: 0 }}
          />
        )}
      </View>

      {showForm ? (
        <CategoryForm
          category={editingCategory ?? undefined}
          onCancel={() => {
            setShowForm(false);
            setEditingCategory(null);
          }}
          onSuccess={() => {
            setShowForm(false);
            setEditingCategory(null);
            void loadCategories();
          }}
        />
      ) : (
        <>
          <View style={styles.filters}>
            <Button
              label="Despesas"
              appearance={selectedType === 'expense' ? 'primary' : 'secondary'}
              onPress={() => setSelectedType('expense')}
              style={styles.filterButton}
            />

            <Button
              label="Receitas"
              appearance={selectedType === 'income' ? 'primary' : 'secondary'}
              onPress={() => setSelectedType('income')}
              style={styles.filterButton}
            />
          </View>

          {loading ? (
            <View style={styles.centerContent}>
              <ActivityIndicator
                size="large"
                color={theme.colors.primary}
              />

              <Text
                style={[
                  styles.feedbackText,
                  { color: theme.colors['on-surface-variant'] },
                ]}
              >
                Carregando categorias...
              </Text>
            </View>
          ) : error ? (
            <View style={styles.centerContent}>
              <Text
                style={[
                  styles.feedbackText,
                  { color: theme.colors.error },
                ]}
              >
                {error}
              </Text>

              <Button
                label="Tentar novamente"
                icon="refresh"
                variant="with-icon"
                onPress={() => void loadCategories()}
              />
            </View>
          ) : (
            <FlatList
              data={categories}
              keyExtractor={(item) => String(item.id)}
              renderItem={renderCategory}
              contentContainerStyle={[
                styles.listContent,
                categories.length === 0 && styles.emptyList,
              ]}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.centerContent}>
                  <Text
                    style={[
                      styles.emptyTitle,
                      { color: theme.colors['on-surface'] },
                    ]}
                  >
                    Nenhuma categoria cadastrada
                  </Text>

                  <Text
                    style={[
                      styles.feedbackText,
                      { color: theme.colors['on-surface-variant'] },
                    ]}
                  >
                    As categorias de{' '}
                    {selectedType === 'expense' ? 'despesas' : 'receitas'}{' '}
                    aparecerão aqui.
                  </Text>
                </View>
              }
            />
          )}
        </>
      )}

      <ConfirmDialog
        visible={!!categoryToToggle || !!dialogError}
        title={
          dialogError
            ? 'Não foi possível concluir'
            : categoryToToggle?.active
              ? 'Desativar categoria?'
              : 'Reativar categoria?'
        }
        message={
          dialogError
            ? dialogError
            : categoryToToggle?.active
              ? `A categoria "${categoryToToggle.name}" ficará inativa e não poderá ser selecionada em novos cadastros. Os registros anteriores serão preservados.`
              : `Deseja reativar a categoria "${categoryToToggle?.name}"?`
        }
        confirmLabel={
          dialogError
            ? 'Entendi'
            : categoryToToggle?.active
              ? 'Desativar'
              : 'Reativar'
        }
        cancelLabel={dialogError ? '' : 'Cancelar'}
        variant={
          categoryToToggle?.active && !dialogError
            ? 'danger'
            : 'default'
        }
        loading={dialogLoading}
        onConfirm={
          dialogError
            ? () => setDialogError(null)
            : confirmToggleCategory
        }
        onCancel={closeDialog}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 16,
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
    fontFamily: resolveFontFamily('Outfit', 700),
    fontSize: 26,
    lineHeight: 32,
  },
  subtitle: {
    fontFamily: resolveFontFamily('Commissioner', 400),
    fontSize: 13,
  },
  filters: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  filterButton: {
    flex: 1,
  },
  listContent: {
    gap: 10,
    paddingBottom: 32,
  },
  emptyList: {
    flexGrow: 1,
  },
  categoryCard: {
    padding: 12,
  },
  categoryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  categoryIconText: {
    fontSize: 25,
    fontFamily: resolveFontFamily('Outfit', 600),
  },
  categoryInfo: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
    gap: 7,
  },
  categoryName: {
    fontFamily: resolveFontFamily('Commissioner', 600),
    fontSize: 15,
    lineHeight: 20,
  },
  categoryBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  categoryActions: {
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    padding: 24,
  },
  feedbackText: {
    fontFamily: resolveFontFamily('Commissioner', 400),
    fontSize: 13,
    textAlign: 'center',
  },
  emptyTitle: {
    fontFamily: resolveFontFamily('Outfit', 600),
    fontSize: 17,
    textAlign: 'center',
  },
});
