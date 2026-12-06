import { router, usePathname } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StateChip } from './StateChip';
import { useStore } from '../store';
import { MAX_TEXT_WIDTH, MIN_TOUCH, type TypeVariant } from '../theme';

export function T({
  variant = 'body',
  muted,
  color,
  children,
  style,
  level: levelOverride,
}: {
  variant?: TypeVariant;
  muted?: boolean;
  color?: string;
  children: ReactNode;
  style?: TextStyle;
  /** Nível do título para leitores de tela, quando diferente do visual (ex.: h3 visual dentro de h1 direto). */
  level?: 1 | 2 | 3;
}) {
  const { type, colors } = useStore();
  const derived = variant === 'h1' ? 1 : variant === 'h2' ? 2 : variant === 'h3' ? 3 : undefined;
  const level = levelOverride ?? derived;
  return (
    <Text role={level ? 'heading' : undefined} aria-level={level} style={[type[variant], { color: color ?? (muted ? colors.textMuted : colors.text) }, style]}>
      {children}
    </Text>
  );
}

/** Botão com alvo mínimo de 44 px e contorno de foco de 2 px. */
export function Button({
  label,
  onPress,
  variant = 'primary',
  selected,
  hint,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  selected?: boolean;
  hint?: string;
}) {
  const { type, colors } = useStore();
  const [focused, setFocused] = useState(false);
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={selected === undefined ? undefined : { selected }}
      accessibilityHint={hint}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: primary ? colors.primary : colors.surface,
          borderColor: primary ? colors.primary : colors.borderInput,
          borderWidth: selected ? 3 : 1.5,
          opacity: pressed ? 0.85 : 1,
          // Enquanto pressionado, o contorno engrossa: a pessoa vê na hora que o toque pegou (GAIA G24).
          outlineColor: pressed ? colors.primary : colors.focus,
          outlineStyle: 'solid',
          outlineWidth: pressed ? 3 : focused ? 2 : 0,
          outlineOffset: 2,
        },
      ]}
    >
      <Text style={[type.bodyBold, { color: primary ? colors.onPrimary : colors.text }]}>
        {selected ? `✓ ${label}` : label}
      </Text>
    </Pressable>
  );
}

/** Interruptor: estado dito em texto e mostrado pela posição do botão, nunca só pela cor. */
export function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  const { colors } = useStore();
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      aria-checked={value}
      onPress={() => onChange(!value)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[
        styles.toggle,
        {
          outlineColor: colors.focus,
          outlineStyle: 'solid',
          outlineWidth: focused ? 2 : 0,
          outlineOffset: 2,
        },
      ]}
    >
      <View style={styles.toggleText}>
        <T variant="bodyBold">{label}</T>
        <T variant="caption" muted>{value ? 'Ligado' : 'Desligado'}</T>
      </View>
      <View
        style={[
          styles.track,
          { borderColor: colors.borderInput, backgroundColor: value ? colors.primary : colors.bg, alignItems: value ? 'flex-end' : 'flex-start' },
        ]}
      >
        <View style={[styles.thumb, { backgroundColor: value ? colors.onPrimary : colors.textMuted }]} />
      </View>
    </Pressable>
  );
}

/** Lista de opções de um toque. A seleção aparece com marca e borda, não só com cor. */
export function ChoiceList({
  options,
  value,
  onChange,
}: {
  options: readonly string[];
  value?: string;
  onChange: (v: string) => void;
}) {
  return (
    <View accessibilityRole="radiogroup" style={styles.choices}>
      {options.map((o) => (
        <Button key={o} label={o} variant="secondary" selected={value === o} onPress={() => onChange(o)} />
      ))}
    </View>
  );
}

/** Escala visual de 0 a 3, respondida com um toque. */
export function Scale({
  label,
  value,
  onChange,
  names = ['Nada', 'Pouco', 'Médio', 'Muito'],
}: {
  label: string;
  value?: number;
  onChange: (v: number) => void;
  names?: readonly string[];
}) {
  return (
    <View style={styles.field}>
      <T variant="bodyBold">{label}</T>
      <View style={styles.row}>
        {names.map((n, i) => (
          <Button key={n} label={n} variant="secondary" selected={value === i} onPress={() => onChange(i)} />
        ))}
      </View>
    </View>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  hint,
  error,
  multiline,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  hint?: string;
  error?: string;
  multiline?: boolean;
}) {
  const { type, colors } = useStore();
  const [focused, setFocused] = useState(false);
  const err = colors.alert[3];
  return (
    <View style={styles.field}>
      <T variant="bodyBold">{label}</T>
      {hint && <T variant="caption" muted>{hint}</T>}
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholderTextColor={colors.textMuted}
        style={[
          type.body,
          styles.input,
          {
            color: colors.text,
            backgroundColor: colors.bg,
            borderColor: error ? err.text : colors.borderInput,
            outlineColor: colors.focus,
            outlineStyle: 'solid',
            outlineWidth: focused ? 2 : 0,
          },
          multiline && { minHeight: 96, textAlignVertical: 'top' },
        ]}
      />
      {error && (
        <View style={[styles.error, { backgroundColor: err.bg, borderColor: err.text }]}>
          <T variant="caption" color={err.text}>■ {error}</T>
        </View>
      )}
    </View>
  );
}

export function Card({ children }: { children: ReactNode }) {
  const { colors } = useStore();
  return <View style={[styles.card, { backgroundColor: colors.surface }]}>{children}</View>;
}

/** Tela padrão: área de alerta fixa no topo, conteúdo rolável, largura de leitura limitada. */
export function Screen({ children, alert }: { children: ReactNode; alert?: ReactNode }) {
  const { colors, config } = useStore();
  const path = usePathname();
  // Botões globais nas telas internas (GAIA G25). Início, Ajuda, consentimento e a primeira configuração ficam sem.
  const showNav = config.setupDone && !['/', '/help', '/consent', '/setup'].includes(path);
  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={[styles.flex, { backgroundColor: colors.bg }]}>
      {/* Tudo que é conteúdo da tela fica dentro do <main>; só o cabeçalho do sistema fica de fora. */}
      <View role="main" style={styles.flex}>
        {alert && <View style={styles.alertSlot}>{alert}</View>}
        <StateChip />
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.inner}>
            {children}
            {showNav && (
              <View style={styles.navRow}>
                <View style={styles.navItem}>
                  <Button label="Início" variant="secondary" onPress={() => router.replace('/')} />
                </View>
                <View style={styles.navItem}>
                  <Button label="Ajuda" variant="secondary" onPress={() => router.push('/help')} />
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  alertSlot: { paddingHorizontal: 16, paddingTop: 12, width: '100%', maxWidth: MAX_TEXT_WIDTH + 32, alignSelf: 'center' },
  content: { padding: 16, paddingBottom: 48 },
  navRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
  navItem: { flex: 1 },
  inner: { width: '100%', maxWidth: MAX_TEXT_WIDTH, alignSelf: 'center', gap: 16 },
  button: {
    minHeight: MIN_TOUCH,
    minWidth: MIN_TOUCH,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    justifyContent: 'center',
  },
  choices: { gap: 8 },
  toggle: { minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  toggleText: { flex: 1 },
  track: { width: 56, height: 32, borderRadius: 16, borderWidth: 2, padding: 3, justifyContent: 'center' },
  thumb: { width: 22, height: 22, borderRadius: 11 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  field: { gap: 6 },
  input: { minHeight: MIN_TOUCH, borderWidth: 1.5, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 },
  error: { borderWidth: 1.5, borderRadius: 6, padding: 8 },
  card: { borderRadius: 12, padding: 16, gap: 12 },
});
