import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useStore } from '../store';
import { MIN_TOUCH, PRESET_NAMES, presets, type PresetId } from '../theme';

/** Escolha de paleta. A amostra mostra as cores do tema atual; a seleção tem marca e borda grossa. */
export function PresetPicker() {
  const { type, colors, themeName, config, updateConfig } = useStore();
  const [focus, setFocus] = useState<PresetId | null>(null);
  return (
    <View accessibilityRole="radiogroup" style={styles.list}>
      {(Object.keys(PRESET_NAMES) as PresetId[]).map((id) => {
        const p = presets[id][themeName];
        const selected = config.palette === id;
        return (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => updateConfig({ palette: id })}
            onFocus={() => setFocus(id)}
            onBlur={() => setFocus(null)}
            style={[
              styles.option,
              {
                backgroundColor: colors.surface,
                borderColor: colors.borderInput,
                borderWidth: selected ? 3 : 1.5,
                outlineColor: colors.focus,
                outlineStyle: 'solid',
                outlineWidth: focus === id ? 2 : 0,
                outlineOffset: 2,
              },
            ]}
          >
            <View style={styles.swatches}>
              {[p.bg, p.surface, p.primary, p.text].map((c, i) => (
                <View key={i} style={[styles.dot, { backgroundColor: c, borderColor: colors.text }]} />
              ))}
            </View>
            <Text style={[type.bodyBold, { color: colors.text }]}>
              {selected ? '✓ ' : ''}{PRESET_NAMES[id]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 8 },
  option: {
    minHeight: MIN_TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  swatches: { flexDirection: 'row' },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 1, marginRight: -6 },
});
