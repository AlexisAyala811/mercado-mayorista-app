import type { AndroidSymbol } from 'expo-symbols';
import { SymbolView } from '@/ui/components/symbol';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/components/text';

import type { ModuleId } from '@/features/auth/authorization/permissions';
import { card, color, radius, spacing, type AccentName } from '@/ui/tokens';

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

// Spec 030 (CL-30-03, H08): a sober card instead of the Stitch one. No order
// number, no filler pill and no coloured tile: the icon in the brand colour,
// the title in normal case, what the module is for and, when the server
// answered, one line of real data (counts and balances).
export function ModuleCard({ badge, compact = false, dense = false, disabled = false, fact, module, onPress }: ModuleCardProps) {
  const live = liveLine(badge, fact);
  return (
    <Pressable
      accessibilityHint={[module.description, badge, fact].filter(Boolean).join('. ')}
      accessibilityLabel={module.title}
      accessibilityRole="button"
      disabled={disabled}
      onPress={() => onPress?.(module)}
      style={({ pressed }) => [styles.card, (dense || compact) && styles.cardTight, pressed && !disabled && styles.pressed, disabled && styles.disabled]}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.head}>
        <SymbolView
          fallback={<Text style={styles.iconText}>{module.shortLabel}</Text>}
          name={{ android: module.icon, ios: 'square.grid.2x2', web: module.icon }}
          size={26}
          tintColor={color.brand}
        />
        <Text numberOfLines={1} style={styles.title}>{module.title}</Text>
      </View>
      <Text numberOfLines={2} style={styles.description}>{module.description}</Text>
      {live ? (
        <Text accessibilityElementsHidden importantForAccessibility="no-hide-descendants" numberOfLines={1} style={styles.live} testID={`fact-${module.id}`}>{live}</Text>
      ) : null}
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
  card: {
    backgroundColor: color.surfaceRaised,
    borderColor: card.borderColor,
    borderRadius: radius.md,
    borderWidth: card.borderWidth,
    boxShadow: card.boxShadow,
    flex: 1,
    gap: 6,
    minHeight: 132,
    padding: 20,
  },
  // Spec 030 (H04): lower cards so «Más opciones» shows on an 800 px tablet.
  cardTight: { minHeight: 0, paddingHorizontal: spacing.md, paddingVertical: 14 },
  pressed: { backgroundColor: color.brandMuted, borderColor: color.brand },
  disabled: { opacity: 0.45 },
  head: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  iconText: { color: color.brand, fontSize: 14, fontWeight: '700' },
  title: { color: color.textPrimary, flexShrink: 1, fontSize: 19, fontWeight: '700', lineHeight: 24 },
  description: { color: color.textSecondary, fontSize: 14, lineHeight: 20 },
  live: { color: color.jute, fontSize: 15, fontWeight: '700', lineHeight: 20, marginTop: 'auto', paddingTop: 4 },
});
