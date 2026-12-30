
import { StyleSheet, View } from 'react-native';

import { Button } from '@/src/components/ui/Button';
import { useAppTheme } from '@/src/theme/ThemeContext';

interface BottomActionBarProps {
  primaryLabel: string;
  onPrimaryPress: () => void;
  secondaryLabel?: string;
  onSecondaryPress?: () => void;
  primaryDisabled?: boolean;
  secondaryDisabled?: boolean;
}

export function BottomActionBar({
  primaryLabel,
  onPrimaryPress,
  secondaryLabel,
  onSecondaryPress,
  primaryDisabled = false,
  secondaryDisabled = false,
}: BottomActionBarProps) {
  const theme = useAppTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors['outline-variant'],
          padding: theme.spacing['gutter-lg'],
          gap: theme.spacing['gutter-md'],
        },
      ]}
    >
      {secondaryLabel && onSecondaryPress && (
        <View style={styles.buttonWrapper}>
          <Button
            label={secondaryLabel}
            appearance="secondary"
            onPress={onSecondaryPress}
            disabled={secondaryDisabled}
          />
        </View>
      )}

      <View style={styles.buttonWrapper}>
        <Button
          label={primaryLabel}
          onPress={onPrimaryPress}
          disabled={primaryDisabled}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
  },
  buttonWrapper: {
    flex: 1,
  },
});
