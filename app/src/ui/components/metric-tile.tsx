import { useVisualStyles, type VisualPalette } from '@/ui/visual-theme';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text } from '@/ui/components/text';
import type { AndroidSymbol } from 'expo-symbols';
import { SymbolView } from './symbol';


import { reportVisual } from '@/ui/report-tokens';

type MetricTileProps = {
  label: string;
  value: string;
  description?: string;
  appearance?: 'default' | 'report' | 'stitch';
  reportFontsLoaded?: boolean;
  // Stitch tiles (spec 011, CL-ST18): neutral, paid (green) or owed (red).
  tone?: 'neutral' | 'success' | 'danger';
  // Material symbol of the Stitch tile (scale, check_circle, pending_actions).
  icon?: AndroidSymbol;
};

export function MetricTile({ label, value, description, appearance = 'default', reportFontsLoaded = false, tone = 'neutral', icon }: MetricTileProps) {
  const styles = useVisualStyles(createStyles);
  const report = appearance === 'report';
  // Wider tiles with large text so labels never break mid-word (T1190).
  const grow = Math.min(Math.max(useWindowDimensions().fontScale, 1), 2);
  if (appearance === 'stitch') {
    const palette = stitchTones[tone];
    return (
      <View style={[stitchStyles.container, { backgroundColor: palette.background, borderColor: palette.border, flexBasis: 220 * grow }]}>
        <View style={stitchStyles.copy}>
          <Text style={[stitchStyles.label, { color: palette.label }]}>{label}</Text>
          <Text accessibilityLabel={`${label}: ${value}`} style={[stitchStyles.value, { color: palette.value }]}>{value}</Text>
          {description ? <Text style={stitchStyles.detail}>{description}</Text> : null}
        </View>
        <View style={[stitchStyles.icon, { backgroundColor: palette.icon }]}>
          {icon ? <SymbolView fallback={null} name={{ android: icon, ios: 'circle', web: icon }} size={22} tintColor={palette.value} /> : tone === 'success' ? <Text style={[stitchStyles.iconText, { color: palette.label }]}>✓</Text> : tone === 'danger' ? <Text style={[stitchStyles.iconText, { color: palette.label }]}>!</Text> : null}
        </View>
      </View>
    );
  }
  return (
    <View style={[styles.container, report && reportStyles.container]}>
      <Text style={[styles.label, report && reportStyles.label, report && reportFontsLoaded && { fontFamily: 'ReportRalewayBold' }]}>{label}</Text>
      <Text accessibilityLabel={`${label}: ${value}`} style={[styles.value, report && reportStyles.value, report && reportFontsLoaded && { fontFamily: 'ReportInterSemiBold' }]}>
        {value}
      </Text>
      {description ? <Text style={[reportStyles.detail, report && reportFontsLoaded && { fontFamily: 'ReportInterRegular' }]}>{description}</Text> : null}
    </View>
  );
}

const stitchTones = {
  neutral: { background: '#FFFFFF', border: '#E4DCCD', label: '#5B544A', value: '#2E2A24', icon: '#EFE9DD' },
  success: { background: '#EEF4EC', border: '#C9DCC8', label: '#2F6B3F', value: '#24553A', icon: '#C9DCC8' },
  danger: { background: '#FBEDEA', border: '#EFC4BD', label: '#A1261B', value: '#A1261B', icon: '#EFC4BD' },
} as const;

const stitchStyles = StyleSheet.create({
  container: { alignItems: 'center', borderRadius: 16, borderWidth: 1, boxShadow: '0px 1px 2px rgba(28,26,23,0.05)', flexBasis: 220, flexDirection: 'row', flexGrow: 1, gap: 12, justifyContent: 'space-between', minWidth: 0, paddingHorizontal: 16, paddingVertical: 12 },
  copy: { flexShrink: 1, gap: 2 },
  label: { fontSize: 11, fontWeight: '700' },
  value: { fontSize: 22, fontWeight: '800', letterSpacing: -0.3 },
  detail: { color: '#6B6358', fontSize: 12 },
  icon: { alignItems: 'center', borderRadius: 10, height: 36, justifyContent: 'center', width: 36 },
  iconText: { fontSize: 18, fontWeight: '900' },
});

const reportStyles = StyleSheet.create({
  container: { backgroundColor: reportVisual.tile, borderRadius: reportVisual.radius,
    paddingHorizontal: reportVisual.horizontalPadding, paddingVertical: reportVisual.verticalPadding,
    gap: reportVisual.gap, flexBasis: 240, flexGrow: 1, flexShrink: 1, minWidth: 0 },
  label: { fontSize: reportVisual.labelSize, lineHeight: 20, fontWeight: '700', color: reportVisual.title },
  value: { fontSize: reportVisual.valueSize, lineHeight: 36, fontWeight: '600', color: reportVisual.value },
  detail: { fontSize: reportVisual.detailSize, lineHeight: 18, color: reportVisual.secondary },
});

const createStyles = (color: VisualPalette) => StyleSheet.create({
  container: {
    backgroundColor: color.surfaceRaised,
    borderColor: '#E4DCCD',
    borderRadius: 16,
    borderWidth: 1,
    boxShadow: '0px 1px 2px rgba(28,26,23,0.05)',
    flexGrow: 1,
    gap: 2,
    minWidth: 150,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  label: { color: '#5B544A', fontSize: 11, fontWeight: '700' },
  value: { color: '#2E2A24', fontSize: 22, fontWeight: '800', letterSpacing: -0.3, lineHeight: 28 },
});
