import { StyleSheet, Text, View } from 'react-native';
import { withIcon } from '../logic';
import { useStore } from '../store';
import { type } from '../theme';

/** Último estado registrado, sempre visível abaixo do cabeçalho. */
export function StateChip() {
  const { config, entries, colors } = useStore();
  if (!config.setupDone) return null;
  const last = entries.filter((e) => e.kind === 'momentanea').at(-1);
  const state = last ? String(last.data.estado) : undefined;
  const time = last ? new Date(last.at).toLocaleTimeString('pt-BR', { timeStyle: 'short' }) : '';
  return (
    <View style={[styles.chip, { backgroundColor: colors.surface, borderColor: colors.borderInput }]}>
      <Text style={[type.caption, { color: colors.text }]}>
        {state ? `Último estado: ${withIcon(state, config.stateIcons)} (${time})` : 'Nenhum estado registrado ainda.'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { alignSelf: 'center', borderWidth: 1.5, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 4, marginTop: 8 },
});
