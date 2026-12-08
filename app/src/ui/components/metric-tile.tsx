import { StyleSheet, useWindowDimensions, View } from 'react-native';
import type { AndroidSymbol } from 'expo-symbols';

import { Figure } from '@/ui/components/figure';
import { Text } from '@/ui/components/text';
import { color } from '@/ui/tokens';

type MetricTileProps = {
  label: string;
  value: string;
  description?: string;
  // Kept so existing screens compile; spec 031 draws every figure the same way.
  appearance?: 'default' | 'report' | 'stitch';
  reportFontsLoaded?: boolean;
  // neutral, paid (green) or owed (red): only the number takes the colour.
  tone?: 'neutral' | 'success' | 'danger';
  icon?: AndroidSymbol;
};

const toneInk = { neutral: color.textPrimary, success: color.success, danger: color.danger } as const;

// Spec 031 (RQ-31-05): a figure is a grey label over a large number on the
// screen's background. No tinted card, border or icon tile (the empty tile of
// Deudas and Cobranzas disappears with it).
export function MetricTile({ label, value, description, tone = 'neutral' }: MetricTileProps) {
  // Wider figures with large text so labels never break mid-word (T1190).
  const grow = Math.min(Math.max(useWindowDimensions().fontScale, 1), 2);
  return (
    <View style={[styles.container, { flexBasis: 180 * grow }]}>
      <Text style={styles.label}>{label}</Text>
      <Figure accessibilityLabel={`${label}: ${value}`} style={[styles.value, { color: toneInk[tone] }]}>{value}</Figure>
      {description ? <Text style={styles.detail}>{description}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, flexShrink: 1, gap: 2, minWidth: 0, paddingVertical: 4 },
  label: { color: color.textSecondary, fontSize: 13, fontWeight: '600', lineHeight: 18 },
  value: { fontSize: 26, fontWeight: '700', lineHeight: 32 },
  detail: { color: color.textSecondary, fontSize: 13, lineHeight: 18 },
});
