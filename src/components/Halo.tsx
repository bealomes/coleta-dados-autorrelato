import Svg, { Circle, Path } from 'react-native-svg';
import { useStore } from '../store';
import { getColors } from '../theme';

const TREMOR =
  'M60.0 23.7 L64.6 28.2 L70.2 25.4 L73.2 31.2 L79.3 30.0 L80.9 35.9 L87.4 36.2 L87.1 42.6 L92.8 45.0 L90.4 51.1 L95.2 54.9 L91.9 60.0 L95.9 65.2 L90.9 69.1 L92.8 75.0 L86.7 77.1 L86.9 83.3 L80.9 84.1 L79.6 90.5 L73.4 89.3 L70.2 94.6 L64.5 91.4 L60.0 95.6 L55.5 91.6 L49.8 94.8 L46.6 89.3 L40.5 90.3 L39.2 84.0 L33.1 83.3 L33.1 77.3 L27.0 75.1 L29.1 69.1 L24.3 65.1 L28.3 60.0 L24.8 54.9 L29.4 51.0 L27.0 44.9 L32.9 42.6 L32.7 36.4 L39.2 36.0 L40.7 30.0 L46.7 31.0 L49.8 25.2 L55.4 28.2 Z';

/** Símbolo Halo estático (docs/design-spec.md, seção 3). Marca do app, nunca rótulo de estado. */
export function Halo({ size = 48, onDark }: { size?: number; onDark?: boolean }) {
  const { colors, config } = useStore();
  const { brand, ringInner: inner, accent } = onDark ? getColors('dark', config.reduceColor, config.palette) : colors;
  return (
    <Svg width={Math.max(size, 24)} height={Math.max(size, 24)} viewBox="10 10 100 100" accessibilityLabel="Símbolo Halo">
      <Circle cx={60} cy={60} r={46} fill="none" stroke={brand} strokeWidth={3.5} strokeDasharray="0.1 7.126" strokeLinecap="round" />
      <Path d={TREMOR} fill="none" stroke={brand} strokeWidth={3} strokeLinejoin="round" />
      <Circle cx={60} cy={60} r={22} fill="none" stroke={inner} strokeWidth={4.5} />
      <Circle cx={60} cy={60} r={8} fill={accent} />
    </Svg>
  );
}
