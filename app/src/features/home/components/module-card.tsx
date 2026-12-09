import type { AndroidSymbol } from 'expo-symbols';
import { SymbolView } from '@/ui/components/symbol';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/components/text';

import type { ModuleId } from '@/features/auth/authorization/permissions';
import { accent, card, color, figureFontFamily, spacing, type AccentName, touchTarget } from '@/ui/tokens';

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

// Spec 031 (CL-31-06, 5 December 2026): the menu goes back to cards, drawn as
// in the user's image. A white card with a thin border: the pill at the top
// left (the live count, or the module's own label) and an arrow; the icon in a
// light tile (dark green for «Anote»); the title in capitals and what it is
// for; at the foot the live figure («Por pagar: S/ …», red when it is owed) or
// the module's own line. «Anote» is the highlighted card.
export function ModuleCard({ badge, compact = false, dense = false, disabled = false, fact, main = false, module, onPress }: ModuleCardProps & { main?: boolean }) {
  const pill = badge ?? module.badge;
  const owed = module.id === 'debts' || module.id === 'collections';
  const pillTone = owed && badge ? accent.rose : accent.slate;
  const figure = splitFigure(fact);
  const small = dense || compact;
  return (
    <Pressable
      accessibilityHint={[module.description, badge, fact].filter(Boolean).join('. ')}
      accessibilityLabel={module.title}
      accessibilityRole="button"
      disabled={disabled}
      onPress={() => onPress?.(module)}
      style={({ pressed }) => [styles.card, small && styles.cardSmall, main && styles.cardMain, pressed && !disabled && styles.pressed, disabled && styles.disabled]}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.top}>
        {pill ? <Text numberOfLines={1} style={[styles.pill, { backgroundColor: pillTone.pill, color: pillTone.pillInk }]}>{pill}</Text> : <View />}
        <SymbolView fallback={null} name={{ android: 'chevron_right', ios: 'chevron.right', web: 'chevron_right' }} size={20} tintColor={color.textSecondary} />
      </View>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.tile, small && styles.tileSmall, main && styles.tileMain]}>
        <SymbolView
          fallback={<Text style={[styles.iconText, main && styles.iconTextMain]}>{module.shortLabel}</Text>}
          name={{ android: module.icon, ios: 'square.grid.2x2', web: module.icon }}
          size={small ? 24 : 30}
          tintColor={main ? color.textOnBrand : color.textPrimary}
        />
      </View>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.copy}>
        <Text adjustsFontSizeToFit numberOfLines={1} style={[styles.title, compact && styles.titleCompact]}>{module.title}</Text>
        <Text numberOfLines={compact ? 2 : 1} style={styles.description}>{module.description}</Text>
      </View>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.foot, small && styles.footInline]}>
        {figure ? (
          <>
            <Text style={[styles.footLabel, owed && styles.owedLabel]}>{figure.label}</Text>
            <Text numberOfLines={1} style={[styles.figure, owed && styles.owed]} testID={`fact-${module.id}`}>{figure.value}</Text>
          </>
        ) : fact ? (
          <Text numberOfLines={1} style={styles.footText} testID={`fact-${module.id}`}>{fact}</Text>
        ) : module.foot ? (
          <View style={styles.footRow}>
            {module.footIcon === 'dot' ? <View style={styles.dot} /> : module.footIcon ? <SymbolView fallback={null} name={{ android: module.footIcon, ios: 'circle', web: module.footIcon }} size={14} tintColor={color.textSecondary} /> : null}
            <Text numberOfLines={1} style={styles.footText}>{module.foot}</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

// «Por pagar S/ 8,420.00» → «Por pagar:» over «S/ 8,420.00», as in the image.
export function splitFigure(fact?: string): { label: string; value: string } | null {
  const at = fact?.indexOf('S/ ') ?? -1;
  if (!fact || at <= 0) return null;
  return { label: `${fact.slice(0, at).trim()}:`, value: fact.slice(at) };
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: color.surfaceRaised,
    borderColor: card.borderColor,
    borderRadius: 12,
    borderWidth: 1,
    boxShadow: '0px 1px 3px rgba(15,23,42,0.08)',
    flex: 1,
    gap: 6,
    minHeight: 196,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.md,
    paddingTop: 12,
  },
  // Short screens (tablet lying down): the six cards and «Más opciones» fit at once.
  cardSmall: { gap: 2, minHeight: touchTarget, paddingBottom: 10, paddingTop: 8 },
  // «Anote»: light green, a green border and a thicker one at the foot.
  cardMain: { backgroundColor: color.brandMuted, borderBottomWidth: 3, borderColor: color.brand },
  pressed: { backgroundColor: color.brandMuted, borderColor: color.brand },
  disabled: { opacity: 0.45 },
  top: { alignItems: 'center', alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-between', minHeight: 24 },
  pill: { borderRadius: 999, fontSize: 12, fontWeight: '700', overflow: 'hidden', paddingHorizontal: 10, paddingVertical: 3 },
  // Spec 031 (CL-31-18): a taller card keeps the icon and the text in the middle.
  tile: { alignItems: 'center', backgroundColor: color.mint, borderRadius: 12, height: 64, justifyContent: 'center', marginTop: 'auto', width: 64 },
  tileSmall: { height: 48, width: 48 },
  tileMain: { backgroundColor: color.brand },
  iconText: { color: color.textPrimary, fontSize: 14, fontWeight: '700' },
  iconTextMain: { color: color.textOnBrand },
  copy: { alignItems: 'center', alignSelf: 'stretch', gap: 2, marginTop: 4 },
  title: { color: color.textPrimary, fontSize: 18, fontWeight: '800', letterSpacing: 0.3, lineHeight: 22, textTransform: 'uppercase' },
  titleCompact: { fontSize: 15, letterSpacing: 0, lineHeight: 20 },
  description: { color: color.textSecondary, fontSize: 14, lineHeight: 19, textAlign: 'center' },
  foot: { alignItems: 'center', marginTop: 'auto', minHeight: 20, paddingTop: 4 },
  footInline: { alignItems: 'baseline', columnGap: 6, flexDirection: 'row', paddingTop: 2 },
  footRow: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  footText: { color: color.textPrimary, fontSize: 13, fontWeight: '600' },
  footLabel: { color: color.textSecondary, fontSize: 12, fontWeight: '600' },
  owedLabel: { color: color.danger },
  figure: { color: color.textPrimary, fontFamily: figureFontFamily, fontSize: 16, fontVariant: ['tabular-nums'], fontWeight: '700' },
  owed: { color: color.danger },
  dot: { backgroundColor: color.brand, borderRadius: 999, height: 8, width: 8 },
});
