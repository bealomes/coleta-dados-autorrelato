import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { alertBorderWidth } from '../logic';
import { useStore } from '../store';
import type { Level } from '../theme';
import { T } from './ui';

/** Forma diferente por nível, para não depender só da cor: círculo, triângulo, quadrado. */
function LevelIcon({ level, color }: { level: Level; color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      {level === 1 && <Circle cx={12} cy={12} r={9} fill="none" stroke={color} strokeWidth={2.5} />}
      {level === 2 && <Path d="M12 3 L22 20 L2 20 Z" fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" />}
      {level === 3 && <Rect x={3} y={3} width={18} height={18} rx={2} fill={color} />}
    </Svg>
  );
}

/** Alerta em área fixa, sem cobrir a tela: borda, ícone e rótulo sempre presentes. */
export function AlertBanner({ level, message }: { level: Level; message: string }) {
  const { colors, config } = useStore();
  const c = colors.alert[level];
  const label = config.levelNames[level - 1];
  return (
    <View
      accessibilityRole="alert"
      accessibilityLabel={`${label}. ${message}`}
      style={[styles.box, { backgroundColor: c.bg, borderColor: c.text, borderWidth: alertBorderWidth(level, config.reduceColor) }]}
    >
      <LevelIcon level={level} color={c.text} />
      <View style={styles.texts}>
        <T variant="bodyBold" color={c.text}>{label}</T>
        <T color={c.text}>{message}</T>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', gap: 12, padding: 12, borderRadius: 8, alignItems: 'flex-start' },
  texts: { flex: 1 },
});
