import Ionicons from '@expo/vector-icons/Ionicons';
import { useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useStore } from '../store';
import { MAX_TEXT_WIDTH, MIN_TOUCH } from '../theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

type Props = {
  icon?: IconName;
  /** Ícone em texto escolhido pela pessoa (ver `stateIcons`); vale no lugar de `icon`. */
  glyph?: string;
  label: string;
  onPress: () => void;
  /** Linha pequena abaixo do nome, por exemplo "2 pendentes". */
  note?: string;
  /** `primary` destaca a ação principal. `wide` ocupa a linha inteira em vez de ser quadrado. */
  tone?: 'default' | 'primary';
  wide?: boolean;
};

/** Botão em bloco com ícone e nome sempre escritos; o ícone ajuda, nunca substitui o texto. */
export function Tile({ icon, glyph, label, note, onPress, tone = 'default', wide }: Props) {
  const { type, colors, config } = useStore();
  const { width } = useWindowDimensions();
  const [focused, setFocused] = useState(false);
  const primary = tone === 'primary';
  const fg = primary ? colors.onPrimary : colors.text;
  // Duas colunas no celular, três quando há espaço.
  const columns = Math.min(width, MAX_TEXT_WIDTH + 32) >= 480 ? 3 : 2;
  const size = wide ? undefined : ({ width: columns === 3 ? '31%' : '48%', aspectRatio: 1 } as const);
  // Sem ícone nem símbolo (ou no modo leitura), o bloco é só o nome, centralizado.
  const hasIcon = !config.readingMode && (!!glyph || !!icon);

  return (
    <Pressable
      accessibilityRole="button"
      // Sem rótulo fixo: o nome sai do texto (nome e nota), e o ícone escondido fica de fora.
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.tile,
        wide ? styles.wide : hasIcon ? styles.square : styles.squareText,
        size,
        {
          backgroundColor: primary ? colors.primary : colors.surface,
          borderColor: primary ? colors.primary : colors.borderInput,
          opacity: pressed ? 0.85 : 1,
          // Enquanto pressionado, o contorno engrossa: a pessoa vê na hora que o toque pegou (GAIA G24).
          outlineColor: pressed ? colors.primary : colors.focus,
          outlineStyle: 'solid',
          outlineWidth: pressed ? 3 : focused ? 2 : 0,
          outlineOffset: 2,
        },
      ]}
    >
      {hasIcon && (
        // O ícone é decorativo: o nome do bloco já está escrito. Escondido para o leitor de tela não ler o glifo.
        <View
          aria-hidden
          style={[styles.iconBox, { backgroundColor: primary ? colors.onPrimary : colors.bg, borderColor: primary ? colors.onPrimary : colors.borderInput }]}
        >
          {glyph ? (
            <Text style={[type.h2, { color: colors.primary }]}>{glyph}</Text>
          ) : (
            <Ionicons name={icon ?? 'ellipse-outline'} size={28} color={colors.primary} />
          )}
        </View>
      )}
      <View style={wide ? styles.wideText : undefined}>
        <Text style={[type.bodyBold, { color: fg }, !wide && styles.center]}>{label}</Text>
        {note && <Text style={[type.caption, { color: primary ? colors.onPrimary : colors.textMuted }, !wide && styles.center]}>{note}</Text>}
      </View>
    </Pressable>
  );
}

/** Linha que reúne blocos quadrados. */
export function TileGrid({ children }: { children: React.ReactNode }) {
  return <View style={styles.grid}>{children}</View>;
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { borderRadius: 16, borderWidth: 1.5, minHeight: MIN_TOUCH, padding: 12 },
  square: { alignItems: 'center', justifyContent: 'flex-start', paddingTop: 24, gap: 10 },
  squareText: { alignItems: 'center', justifyContent: 'center', padding: 12 },
  wide: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 16 },
  wideText: { flex: 1 },
  iconBox: { width: 52, height: 52, borderRadius: 14, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
});
