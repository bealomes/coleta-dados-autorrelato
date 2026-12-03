import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text } from 'react-native';
import { useStore } from '../store';
import { MIN_TOUCH, type } from '../theme';

/** Botão fixo do cabeçalho, no mesmo lugar em todas as telas. */
export function SettingsButton() {
  const { colors } = useStore();
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Ajustes"
      onPress={() => router.push('/setup')}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        minHeight: MIN_TOUCH,
        minWidth: MIN_TOUCH,
        paddingHorizontal: 12,
        justifyContent: 'center',
        borderRadius: 8,
        borderWidth: 1.5,
        borderColor: colors.borderInput,
        backgroundColor: colors.surface,
        outlineColor: colors.focus,
        outlineStyle: 'solid',
        outlineWidth: focused ? 2 : 0,
        outlineOffset: 2,
      }}
    >
      <Text style={[type.bodyBold, { color: colors.text }]}>Ajustes</Text>
    </Pressable>
  );
}
