import { AtkinsonHyperlegible_400Regular, AtkinsonHyperlegible_700Bold } from '@expo-google-fonts/atkinson-hyperlegible';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { HeaderActions } from '../components/SettingsButton';
import { useScheduler } from '../scheduler';
import { StoreProvider, useStore } from '../store';

function Navigator() {
  const { type, colors, themeName, config } = useStore();
  useScheduler();
  return (
    <>
      <StatusBar style={themeName === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          animation: 'none',
          // Episódio e Ajustes sempre à mão, menos na própria tela de ajustes.
          headerRight: config.setupDone ? () => <HeaderActions /> : undefined,
          // Com texto maior os três botões ocupam o cabeçalho todo; o título sai (cada tela tem o seu).
          headerTitle: config.textSize === 'normal' ? undefined : () => null,
          headerStyle: { backgroundColor: colors.bg },
          headerTintColor: colors.text,
          headerTitleStyle: { fontFamily: type.h3.fontFamily, fontSize: type.h3.fontSize },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Início' }} />
        <Stack.Screen name="setup" options={{ title: config.setupDone ? 'Ajustes' : 'Configuração', headerRight: () => null }} />
        <Stack.Screen name="checkin" options={{ title: 'Pergunta' }} />
        <Stack.Screen name="diary" options={{ title: 'Diário' }} />
        <Stack.Screen name="episode" options={{ title: 'Registrar episódio' }} />
        <Stack.Screen name="retro" options={{ title: 'Retrospectiva' }} />
        <Stack.Screen name="history" options={{ title: 'Histórico' }} />
        <Stack.Screen name="consent" options={{ title: 'Consentimento' }} />
        <Stack.Screen name="privacy" options={{ title: 'Privacidade' }} />
        <Stack.Screen name="demo" options={{ title: 'Demonstração' }} />
        <Stack.Screen name="help" options={{ title: 'Ajuda' }} />
        <Stack.Screen name="watch" options={{ title: 'Relógio (simulação)' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [loaded] = useFonts({ AtkinsonHyperlegible_400Regular, AtkinsonHyperlegible_700Bold, Nunito_600SemiBold });
  if (!loaded) return null;
  return (
    <StoreProvider>
      <Navigator />
    </StoreProvider>
  );
}
