
import { Stack, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/src/components/ui';
import { useAppTheme } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';

export default function NotFoundScreen() {
  const theme = useAppTheme();

  return (
    <>
      <Stack.Screen options={{ title: 'Página não encontrada' }} />

      <View
        style={[
          styles.container,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: theme.colors['primary-container'] },
          ]}
        >
          <Text
            style={[
              styles.iconText,
              { color: theme.colors['on-primary-container'] },
            ]}
          >
            404
          </Text>
        </View>

        <Text
          style={[
            styles.title,
            { color: theme.colors['on-background'] },
          ]}
        >
          Página não encontrada
        </Text>

        <Text
          style={[
            styles.description,
            { color: theme.colors['on-surface-variant'] },
          ]}
        >
          A tela que você está tentando acessar não existe ou não está
          mais disponível.
        </Text>

        <Button
          label="Voltar ao início"
          icon="home-outline"
          variant="with-icon"
          onPress={() => router.replace('/')}
          style={styles.button}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
  iconContainer: {
    width: 104,
    height: 104,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  iconText: {
    fontFamily: resolveFontFamily('Spline Sans Mono', 600),
    fontSize: 27,
  },
  title: {
    fontFamily: resolveFontFamily('Outfit', 600),
    fontSize: 22,
    lineHeight: 29,
    textAlign: 'center',
  },
  description: {
    fontFamily: resolveFontFamily('Commissioner', 400),
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    maxWidth: 300,
  },
  button: {
    marginTop: 12,
    minWidth: 190,
  },
});
