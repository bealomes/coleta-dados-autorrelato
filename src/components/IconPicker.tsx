import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { STATE_ICONS, useStore } from '../store';
import { MIN_TOUCH, type } from '../theme';

/** Escolha do ícone de um estado. O nome do estado continua sempre escrito ao lado; o ícone só ajuda. */
export function IconPicker({ label, value, onChange }: { label: string; value?: string; onChange: (icon: string | undefined) => void }) {
  const { colors } = useStore();
  const [focus, setFocus] = useState<string | null>(null);
  const options = [undefined, ...STATE_ICONS];
  return (
    <View style={styles.wrap}>
      <Text style={[type.bodyBold, { color: colors.text }]}>{label}</Text>
      <View style={styles.row}>
        {options.map((icon) => {
          const selected = value === icon;
          const key = icon ?? 'nenhum';
          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={icon ? `Ícone ${icon} para ${label}` : `Sem ícone para ${label}`}
              accessibilityState={{ selected }}
              onPress={() => onChange(icon)}
              onFocus={() => setFocus(key)}
              onBlur={() => setFocus(null)}
              style={[
                styles.cell,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.borderInput,
                  borderWidth: selected ? 3 : 1.5,
                  outlineColor: colors.focus,
                  outlineStyle: 'solid',
                  outlineWidth: focus === key ? 2 : 0,
                  outlineOffset: 2,
                },
              ]}
            >
              <Text style={[type.bodyBold, { color: colors.text }]}>{icon ?? 'Sem'}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cell: { minHeight: MIN_TOUCH, minWidth: MIN_TOUCH, borderRadius: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
});
