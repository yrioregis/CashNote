
import { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  Button,
  InputField,
  SelectionButton,
} from '@/src/components/ui';
import {
  categoryRepository,
  type Category,
  type CategoryType,
} from '@/src/database/repositories/categoryRepository';
import { useAppTheme } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';

interface CategoryFormProps {
  onSuccess: () => void;
  onCancel: () => void;
  category?: Category;
}

export function CategoryForm({
  onSuccess,
  onCancel,
  category,
}: CategoryFormProps) {
  const theme = useAppTheme();

  const [name, setName] = useState(category?.name ?? '');
  const [type, setType] = useState<CategoryType>(
    category?.type ?? 'expense',
  );
  const [nameError, setNameError] = useState<string>();
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const isEditing = Boolean(category);

  async function handleSave() {
    const normalizedName = name.trim();

    if (!normalizedName) {
      setNameError('Informe o nome da categoria.');
      return;
    }

    setNameError(undefined);
    setError(null);
    setSaving(true);

    try {
      if (category) {
        await categoryRepository.update(category.id, normalizedName);
      } else {
        await categoryRepository.create(normalizedName, type);
      }

      onSuccess();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível salvar a categoria.',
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
          { color: theme.colors['on-background'] },
        ]}
      >
        {isEditing ? 'Editar categoria' : 'Nova categoria'}
      </Text>

      <Text
        style={[
          styles.subtitle,
          { color: theme.colors['on-surface-variant'] },
        ]}
      >
        {isEditing
          ? 'Altere o nome da categoria.'
          : 'Informe os dados da categoria.'}
      </Text>

      <InputField
        label="Nome da categoria"
        placeholder="Ex.: Alimentação"
        value={name}
        onChangeText={(value) => {
          setName(value);
          if (nameError) setNameError(undefined);
        }}
        error={nameError}
        maxLength={50}
        autoCapitalize="sentences"
        returnKeyType="done"
        editable={!saving}
      />

      {!isEditing && (
        <View style={styles.typeSection}>
          <Text
            style={[
              styles.label,
              { color: theme.colors['on-surface'] },
            ]}
          >
            Tipo de categoria
          </Text>

          <View style={styles.typeOptions}>
            <SelectionButton
              label="Despesa"
              selected={type === 'expense'}
              onPress={() => setType('expense')}
            />

            <SelectionButton
              label="Receita"
              selected={type === 'income'}
              onPress={() => setType('income')}
            />
          </View>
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
          style={styles.actionButton}
        />

        <Button
          label={isEditing ? 'Salvar alterações' : 'Salvar categoria'}
          onPress={handleSave}
          loading={saving}
          disabled={saving}
          style={styles.actionButton}
        />
      </View>

      {saving && (
        <ActivityIndicator
          color={theme.colors.primary}
          size="small"
        />
      )}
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
    fontFamily: resolveFontFamily('Outfit', 600),
    fontSize: 22,
    lineHeight: 30,
  },
  subtitle: {
    fontFamily: resolveFontFamily('Commissioner', 400),
    fontSize: 13,
  },
  typeSection: {
    gap: 10,
  },
  label: {
    fontFamily: resolveFontFamily('Commissioner', 600),
    fontSize: 14,
  },
  typeOptions: {
    flexDirection: 'row',
    gap: 10,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
  },
  error: {
    fontFamily: resolveFontFamily('Commissioner', 400),
    fontSize: 13,
  },
});