import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useStore } from '../store';
import { MIN_TOUCH } from '../theme';

function HeaderButton({ label, a11yLabel, to }: { label: string; a11yLabel: string; to: Href }) {
  const { type, colors } = useStore();
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11yLabel}
      onPress={() => router.push(to)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        minHeight: MIN_TOUCH,
        minWidth: MIN_TOUCH,
        paddingHorizontal: 8,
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
      <Text style={[type.bodyBold, { color: colors.text }]}>{label}</Text>
    </Pressable>
  );
}

/** Botões fixos do cabeçalho, no mesmo lugar em todas as telas. */
export function HeaderActions() {
  return (
    <View style={styles.row}>
      <HeaderButton label="Estado" a11yLabel="Estado: como estou agora" to="/checkin" />
      <HeaderButton label="Episódio" a11yLabel="Registrar episódio" to="/episode" />
      <HeaderButton label="Ajustes" a11yLabel="Ajustes" to="/setup" />
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', gap: 6, paddingRight: 12 } });
