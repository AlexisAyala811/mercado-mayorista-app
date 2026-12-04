import type { AndroidSymbol } from 'expo-symbols';
import { SymbolView } from '@/ui/components/symbol';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/components/text';

import type { ModuleId } from '@/features/auth/authorization/permissions';
import { band, color, figureFontFamily, rule, spacing, type AccentName } from '@/ui/tokens';

export type HomeModule = {
  accent: AccentName;
  // Pill at the top right and line at the foot when there is no live data.
  badge: string;
  // Colour of the pill and of the foot when it is not the card's one, and the
  // mark drawn before the foot line ('dot' is a small green circle).
  badgeAccent?: AccentName;
  footAccent?: AccentName;
  footIcon?: AndroidSymbol | 'dot';
  description: string;
  foot: string;
  icon: AndroidSymbol;
  id: ModuleId;
  shortLabel: string;
  title: string;
};

type ModuleCardProps = {
  // Live count (for example "12 hoy").
  badge?: string;
  compact?: boolean;
  // Short screens (tablet in landscape): tighter card so the six fit at once.
  dense?: boolean;
  disabled?: boolean;
  // Live line of the card (spec 011, RQ-ST01); absent when it could not be read.
  fact?: string;
  module: HomeModule;
  onPress?: (module: HomeModule) => void;
};

// Spec 031 (RQ-31-01, RQ-31-07): a module is a row of a list, not a card: the
// icon, the title, what it is for, the live line of real data (counts and
// balances) and an arrow, over a thin rule. The first module of a side
// («Anote») is the main row, with a bigger title.
export function ModuleCard({ badge, compact = false, dense = false, disabled = false, fact, main = false, module, onPress }: ModuleCardProps & { main?: boolean }) {
  const live = liveLine(badge, fact);
  return (
    <Pressable
      accessibilityHint={[module.description, badge, fact].filter(Boolean).join('. ')}
      accessibilityLabel={module.title}
      accessibilityRole="button"
      disabled={disabled}
      onPress={() => onPress?.(module)}
      style={({ pressed }) => [styles.row, main && styles.rowMain, (dense || compact) && !main && styles.rowTight, pressed && !disabled && styles.pressed, disabled && styles.disabled]}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.icon}>
        <SymbolView
          fallback={<Text style={styles.iconText}>{module.shortLabel}</Text>}
          name={{ android: module.icon, ios: 'square.grid.2x2', web: module.icon }}
          size={main ? 30 : 24}
          tintColor={color.brand}
        />
      </View>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.copy}>
        <Text numberOfLines={1} style={[styles.title, main && styles.titleMain]}>{module.title}</Text>
        <Text numberOfLines={compact ? 2 : 1} style={styles.description}>{module.description}</Text>
        {live ? <Text numberOfLines={1} style={styles.live} testID={`fact-${module.id}`}>{live}</Text> : null}
      </View>
      <SymbolView fallback={null} name={{ android: 'chevron_right', ios: 'chevron.right', web: 'chevron_right' }} size={22} tintColor={color.textSecondary} />
    </Pressable>
  );
}

// «12 hoy» and «Hoy S/ 80.00» say «hoy» twice; they read as one line.
export function liveLine(badge?: string, fact?: string): string {
  const today = badge?.match(/^(\d+) hoy$/);
  if (today && fact?.startsWith('Hoy ')) return `${fact} · ${today[1]} ${today[1] === '1' ? 'operación' : 'operaciones'}`;
  return [badge, fact].filter(Boolean).join(' · ');
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    borderBottomColor: rule.color,
    borderBottomWidth: rule.width,
    flex: 1,
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: 76,
    paddingHorizontal: 4,
    paddingVertical: 12,
  },
  // The main row of the side: a strong rule and a bigger title.
  rowMain: { borderBottomColor: rule.strong, minHeight: 96 },
  // Spec 030 (H04): lower rows so «Más opciones» shows on an 800 px tablet.
  rowTight: { minHeight: 64, paddingVertical: 8 },
  pressed: { backgroundColor: band },
  disabled: { opacity: 0.45 },
  icon: { alignItems: 'center', width: 32 },
  copy: { flex: 1, gap: 2, minWidth: 0 },
  iconText: { color: color.brand, fontSize: 14, fontWeight: '700' },
  title: { color: color.textPrimary, fontSize: 19, fontWeight: '700', lineHeight: 24 },
  titleMain: { fontSize: 26, lineHeight: 32 },
  description: { color: color.textSecondary, fontSize: 14, lineHeight: 20 },
  live: { color: color.jute, fontFamily: figureFontFamily, fontSize: 15, fontVariant: ['tabular-nums'], fontWeight: '700', lineHeight: 20 },
});
