import { SymbolView } from '@/ui/components/symbol';
import { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text } from '@/ui/components/text';

import { ModuleCard } from '@/features/home/components/module-card';
import type { MenuFacts } from '@/features/home/menu-facts';
import { menuSides, type MenuModule, type MenuSide } from '@/features/home/menu-modules';
import { AppScreen, EmptyState } from '@/ui/components';
import { AppHeader } from '@/ui/navigation/app-header';
import { card, color, spacing } from '@/ui/tokens';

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

// MAÑAY menu (spec 011, RQ-ST11; drawn as the user's image by spec 031,
// CL-31-06): the Compra / Venta switch with up
// to six cards per side, and "Más opciones" for what Stitch does not draw
// (CL-ST15).
export function HomeScreen({ badges = {}, facts = {}, initialSide = 'purchase', modules, onLogout, onOpenModule, onSideChange, roleLabel, userDisplayName }: HomeScreenProps) {
  const { fontScale, height, width } = useWindowDimensions();
  const [side, setSide] = useState<MenuSide>(initialSide);
  const cards = modules.filter((module) => module.section === side);
  const more = modules.filter((module) => module.section === 'more');
  // Spec 031 (T3116): two columns also on a phone, so the six cards fit in little scrolling.
  const columns = width >= 900 ? 3 : width >= 340 && fontScale <= 1.3 ? 2 : 1;
  const compact = width < 600;
  const dense = !compact && height < 900 && fontScale <= 1.3;

  return (
    <AppScreen contentContainerStyle={[styles.screen, dense && styles.screenDense]} testID="home-screen">
      <AppHeader
        title={`Menú principal de MAÑAY. Usuario ${userDisplayName}, ${roleLabel}`}
        trailing={onLogout ? (
          <Pressable accessibilityLabel="Cerrar sesión" accessibilityRole="button" onPress={onLogout} style={({ pressed }) => [styles.logout, pressed && styles.logoutPressed]} testID="logout">
            <SymbolView fallback={<Text style={styles.logoutText}>Salir</Text>} name={{ android: 'logout', ios: 'rectangle.portrait.and.arrow.right', web: 'logout' }} size={22} tintColor={color.textOnBrand} />
          </Pressable>
        ) : null}
        variant="brand"
      />

      {modules.length ? (
        <>
          {/* Spec 031 (CL-31-06): Compra / Venta in a capsule, as in the user's image. */}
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
                  <SymbolView fallback={null} name={{ android: item.icon, ios: 'bag', web: item.icon }} size={22} tintColor={selected ? color.textOnBrand : color.textSecondary} />
                  <Text style={[styles.switchText, selected && styles.switchTextSelected]}>{item.title}</Text>
                </Pressable>
              );
            })}
          </View>

          {cards.length ? (
            <View style={styles.grid} testID="home-grid">
              {cards.map((module, index) => (
                <View key={`${module.section}:${module.id}`} style={[styles.slot, { flexBasis: slotBasis(columns) }]}>
                  <ModuleCard
                    badge={badges[module.id]}
                    compact={compact}
                    dense={dense}
                    disabled={!onOpenModule}
                    fact={facts[module.id]}
                    main={index === 0}
                    module={module}
                    onPress={() => onOpenModule?.(module)}
                  />
                </View>
              ))}
              {/* Fillers keep the last row aligned to the columns. */}
              {Array.from({ length: (columns - (cards.length % columns)) % columns }, (_, index) => (
                <View key={`filler-${index}`} style={[styles.slot, { flexBasis: slotBasis(columns) }]} />
              ))}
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
                    style={({ pressed }) => [styles.moreItem, pressed && styles.moreItemPressed]}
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

const slotBasis = (columns: number) => (columns === 1 ? '100%' : columns === 2 ? '48%' : '31.5%');

// Spec 031 (CL-31-06): the menu of the user's image, the only screen with cards.
const styles = StyleSheet.create({
  screen: { gap: spacing.lg, maxWidth: 1280, paddingBottom: spacing.xl, paddingTop: 0 },
  screenDense: { gap: 12 },
  logout: { alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.24)', borderRadius: 10, borderWidth: 1, height: 48, justifyContent: 'center', width: 48 },
  logoutPressed: { backgroundColor: 'rgba(255,255,255,0.24)' },
  logoutText: { color: color.textOnBrand, fontSize: 13, fontWeight: '700' },
  switch: {
    alignSelf: 'center',
    backgroundColor: color.tintStrong,
    borderRadius: 14,
    flexDirection: 'row',
    gap: spacing.xs,
    maxWidth: 420,
    padding: 5,
    width: '100%',
  },
  switchOption: { alignItems: 'center', borderRadius: 10, flex: 1, flexDirection: 'row', gap: spacing.sm, justifyContent: 'center', minHeight: 48, paddingHorizontal: spacing.lg },
  switchSelected: { backgroundColor: color.brand, boxShadow: '0px 2px 4px rgba(15,23,42,0.18)' },
  switchText: { color: color.textSecondary, fontSize: 18, fontWeight: '700' },
  switchTextSelected: { color: color.textOnBrand },
  // The columns split the spare width (space-between), so 2 × 48% never overflows a phone.
  // Spec 031 (CL-31-18): the rows grow to the free height, so no empty band stays under the menu.
  grid: { alignContent: 'stretch', flexDirection: 'row', flexGrow: 1, flexWrap: 'wrap', justifyContent: 'space-between', rowGap: spacing.md },
  slot: { flexGrow: 0 },
  more: { gap: spacing.sm },
  moreTitle: { color: color.textSecondary, fontSize: 14, fontWeight: '700' },
  moreRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  moreItem: {
    alignItems: 'center',
    backgroundColor: color.surfaceRaised,
    borderColor: card.borderColor,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    flexGrow: 1,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  moreItemPressed: { backgroundColor: color.brandMuted, borderColor: color.brand },
  moreCopy: { flexShrink: 1 },
  moreText: { color: color.textPrimary, fontSize: 15, fontWeight: '700' },
  moreFact: { color: color.textSecondary, fontSize: 12, fontWeight: '600' },
});
