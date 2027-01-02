
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  variant?: 'default' | 'danger';
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancelar',
  variant = 'default',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const theme = useAppTheme();
  const isDanger = variant === 'danger';

  const confirmColor = isDanger
    ? theme.colors.error
    : theme.colors.primary;

  const confirmTextColor = isDanger
    ? theme.colors['on-error']
    : theme.colors['on-primary'];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onCancel}
          disabled={loading}
          accessibilityLabel="Fechar confirmação"
        />

        <View
          accessibilityRole="alert"
          style={[
            styles.dialog,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors['outline-variant'],
            },
          ]}
        >
          <Text
            style={[
              styles.title,
              { color: theme.colors['on-surface'] },
            ]}
          >
            {title}
          </Text>

          <Text
            style={[
              styles.message,
              { color: theme.colors['on-surface-variant'] },
            ]}
          >
            {message}
          </Text>

          <View style={styles.actions}>
            {!!cancelLabel && (
              <Pressable
                onPress={onCancel}
                disabled={loading}
                style={({ pressed }) => [
                  styles.actionButton,
                  styles.cancelButton,
                  {
                    borderColor: theme.colors.outline,
                    opacity: pressed || loading ? 0.65 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.cancelText,
                    { color: theme.colors.primary },
                  ]}
                >
                  {cancelLabel}
                </Text>
              </Pressable>
            )}

            <Pressable
              onPress={onConfirm}
              disabled={loading}
              style={({ pressed }) => [
                styles.actionButton,
                {
                  backgroundColor: confirmColor,
                  opacity: pressed || loading ? 0.75 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.confirmText,
                  { color: confirmTextColor },
                ]}
              >
                {loading ? 'Aguarde...' : confirmLabel}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.48)',
  },
  dialog: {
    width: '100%',
    maxWidth: 400,
    borderWidth: 1,
    borderRadius: 20,
    padding: 24,
    gap: 14,
  },
  title: {
    fontFamily: resolveFontFamily('Outfit', 600),
    fontSize: 20,
    lineHeight: 26,
  },
  message: {
    fontFamily: resolveFontFamily('Commissioner', 400),
    fontSize: 14,
    lineHeight: 21,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 8,
  },
  actionButton: {
    minHeight: 44,
    minWidth: 100,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  cancelText: {
    fontFamily: resolveFontFamily('Commissioner', 600),
    fontSize: 13,
  },
  confirmText: {
    fontFamily: resolveFontFamily('Commissioner', 600),
    fontSize: 13,
  },
});
