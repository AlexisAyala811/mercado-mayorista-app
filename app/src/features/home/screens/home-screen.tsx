import { SymbolView } from '@/ui/components/symbol';
import { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text } from '@/ui/components/text';

import { ModuleCard } from '@/features/home/components/module-card';
import type { MenuFacts } from '@/features/home/menu-facts';
import { menuSides, type MenuModule, type MenuSide } from '@/features/home/menu-modules';
import { AppScreen, EmptyState } from '@/ui/components';
import { AppHeader } from '@/ui/navigation/app-header';
import { band, color, rule, spacing } from '@/ui/tokens';

export type HomeScreenProps = {
  badges?: MenuFacts;
  facts?: MenuFacts;
  initialSide?: MenuSide;
  modules: MenuModule[];
  onLogout?: () => void;
  onOpenModule?: (module: MenuModule) => void;
  onSideChange?: (side: MenuSide) => void;
  roleLabel: string;
  userDisplayName: string;
};

// MAÑAY menu (spec 011, RQ-ST11): the Compra / Venta switch of Stitch with up
// to six cards per side, and "Más opciones" for what Stitch does not draw
// (CL-ST15).
export function HomeScreen({ badges = {}, facts = {}, initialSide = 'purchase', modules, onLogout, onOpenModule, onSideChange, roleLabel, userDisplayName }: HomeScreenProps) {
  const { fontScale, height, width } = useWindowDimensions();
  const [side, setSide] = useState<MenuSide>(initialSide);
  const cards = modules.filter((module) => module.section === side);
  const more = modules.filter((module) => module.section === 'more');
  const columns = width >= 600 ? 2 : 1;
  const compact = width < 600;
  const dense = !compact && height < 900 && fontScale <= 1.3;

  return (
    <AppScreen contentContainerStyle={[styles.screen, dense && styles.screenDense]} testID="home-screen">
      <AppHeader
        title={`Menú principal de MAÑAY. Usuario ${userDisplayName}, ${roleLabel}`}
        trailing={onLogout ? (
          <Pressable accessibilityLabel="Cerrar sesión" accessibilityRole="button" onPress={onLogout} style={({ pressed }) => [styles.logout, pressed && styles.logoutPressed]} testID="logout">
            <SymbolView fallback={<Text style={styles.logoutText}>Salir</Text>} name={{ android: 'logout', ios: 'rectangle.portrait.and.arrow.right', web: 'logout' }} size={22} tintColor={color.textSecondary} />
          </Pressable>
        ) : null}
        variant="brand"
      />

      {modules.length ? (
        <>
          {/* Spec 031 (RQ-31-06): Compra / Venta are text tabs over one rule. */}
          <View accessibilityRole="tablist" style={styles.switch}>
            {menuSides.map((item) => {
              const selected = item.id === side;
              return (
                <Pressable
                  accessibilityLabel={item.title}
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
                  key={item.id}
                  onPress={() => {
                    setSide(item.id);
                    onSideChange?.(item.id);
                  }}
                  style={[styles.switchOption, selected && styles.switchSelected]}>
                  <SymbolView fallback={null} name={{ android: item.icon, ios: 'bag', web: item.icon }} size={22} tintColor={selected ? color.brand : color.textSecondary} />
                  <Text style={[styles.switchText, selected && styles.switchTextSelected]}>{item.title}</Text>
                </Pressable>
              );
            })}
          </View>

          {cards.length ? (
            <View style={styles.list}>
              {/* The first module of the side («Anote») is the main row. */}
              <ModuleCard
                badge={badges[cards[0]!.id]}
                compact={compact}
                dense={dense}
                disabled={!onOpenModule}
                fact={facts[cards[0]!.id]}
                main
                module={cards[0]!}
                onPress={() => onOpenModule?.(cards[0]!)}
              />
              <View style={styles.grid}>
                {cards.slice(1).map((module) => (
                  <View key={`${module.section}:${module.id}`} style={[styles.slot, { flexBasis: columns === 1 ? '100%' : '48%' }]}>
                    <ModuleCard
                      badge={badges[module.id]}
                      compact={compact}
                      dense={dense}
                      disabled={!onOpenModule}
                      fact={facts[module.id]}
                      module={module}
                      onPress={() => onOpenModule?.(module)}
                    />
                  </View>
                ))}
              </View>
            </View>
          ) : (
            <EmptyState title="Sin opciones en este lado" message="Tu perfil no tiene operaciones habilitadas aquí." />
          )}

          {more.length ? (
            <View style={styles.more}>
              <Text accessibilityRole="header" style={styles.moreTitle}>Más opciones</Text>
              <View style={styles.moreRow}>
                {more.map((module) => (
                  <Pressable
                    accessibilityHint={[module.description, facts[module.id]].filter(Boolean).join('. ')}
                    accessibilityLabel={module.title}
                    accessibilityRole="button"
                    disabled={!onOpenModule}
                    key={module.id}
                    onPress={() => onOpenModule?.(module)}
                    style={({ pressed }) => [styles.moreItem, { flexBasis: columns === 1 ? '100%' : '31%' }, pressed && styles.moreItemPressed]}
                    testID={`more-${module.id}`}>
                    <SymbolView fallback={null} name={{ android: module.icon, ios: 'square.grid.2x2', web: module.icon }} size={22} tintColor={color.brand} />
                    <View style={styles.moreCopy}>
                      <Text numberOfLines={1} style={styles.moreText}>{module.title}</Text>
                      {facts[module.id] ? <Text numberOfLines={1} style={styles.moreFact} testID={`fact-${module.id}`}>{facts[module.id]}</Text> : null}
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}
        </>
      ) : (
        <EmptyState title="Sin módulos disponibles" message="Tu perfil no tiene operaciones habilitadas en este momento." />
      )}
    </AppScreen>
  );
}

// Spec 031 (RQ-31-01): the menu is a list with rules, not a grid of cards.
const styles = StyleSheet.create({
  screen: { gap: spacing.lg, maxWidth: 1280, paddingBottom: spacing.xl, paddingTop: 0 },
  screenDense: { gap: spacing.md },
  logout: { alignItems: 'center', height: 48, justifyContent: 'center', width: 48 },
  logoutPressed: { backgroundColor: band },
  logoutText: { color: color.textSecondary, fontSize: 13, fontWeight: '700' },
  switch: { borderBottomColor: rule.color, borderBottomWidth: rule.width, flexDirection: 'row', gap: spacing.lg },
  switchOption: { alignItems: 'center', borderBottomColor: 'transparent', borderBottomWidth: 3, flexDirection: 'row', gap: spacing.sm, marginBottom: -1, minHeight: 52, paddingHorizontal: 4 },
  switchSelected: { borderBottomColor: color.brand },
  switchText: { color: color.textSecondary, fontSize: 20, fontWeight: '600' },
  switchTextSelected: { color: color.textPrimary, fontWeight: '700' },
  list: { gap: 0 },
  grid: { columnGap: spacing.lg, justifyContent: 'space-between', flexDirection: 'row', flexWrap: 'wrap' },
  slot: { flexGrow: 0 },
  more: { borderTopColor: rule.color, borderTopWidth: rule.width, gap: spacing.xs, paddingTop: spacing.md },
  moreTitle: { color: color.textSecondary, fontSize: 15, fontWeight: '700' },
  moreRow: { columnGap: spacing.lg, flexDirection: 'row', flexWrap: 'wrap' },
  moreItem: {
    alignItems: 'center',
    borderBottomColor: rule.color,
    borderBottomWidth: rule.width,
    flexDirection: 'row',
    flexGrow: 0,
    gap: spacing.sm,
    minHeight: 52,
    paddingHorizontal: 4,
    paddingVertical: spacing.sm,
  },
  moreItemPressed: { backgroundColor: band },
  moreCopy: { flexShrink: 1 },
  moreText: { color: color.textPrimary, fontSize: 16, fontWeight: '600' },
  moreFact: { color: color.textSecondary, fontSize: 13, fontWeight: '600' },
});
