import type { ReactNode } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { BrandMark } from '@/ui/components/brand-mark';
import { SymbolView } from '@/ui/components/symbol';
import { Text } from '@/ui/components/text';
import { color, layout, spacing, touchTarget } from '@/ui/tokens';
import { useAppChrome, type ChromeConnection } from './app-chrome';

type AppHeaderProps = {
  // Kept so existing screens compile; spec 030 (H10) stopped drawing it.
  eyebrow?: string;
  title: string;
  // Kept so existing screens compile; spec 031 (RQ-31-04) stopped drawing it.
  subtitle?: string;
  // 'brand' is the menu: the MAÑAY mark instead of a title.
  variant?: 'screen' | 'brand';
  // Extra controls on the right, e.g. the menu's «Cerrar sesión».
  trailing?: ReactNode;
};

// Spec 031 (CL-31-14): on the dark green of the user's image, edge to edge,
// with «En línea» in mint.
// Spec 031 (RQ-31-04): one frame for every screen. The title on the left, no
// avatar or slogan; on the right, in small text, who is signed in and the
// state of the queue, which opens «Pendientes de envío». A thin rule closes it.
export function AppHeader({ title, trailing, variant = 'screen' }: AppHeaderProps) {
  const chrome = useAppChrome();
  const { width } = useWindowDimensions();
  const narrow = width < 760;
  // The rule runs from edge to edge: it cancels the screen's side padding
  // (the one AppScreen uses for this width).
  const edge = width >= layout.tabletMinWidth ? spacing.xl : spacing.lg;
  const username = chrome?.username ?? null;
  const connection = chrome?.connection ?? null;
  if (variant === 'brand') return <MenuHeader connection={connection} edge={edge} narrow={narrow} role={chrome?.role ?? null} title={title} trailing={trailing} username={username} />;
  return (
    <View style={[styles.header, { marginHorizontal: -edge, paddingHorizontal: edge }, narrow && styles.narrow]} testID="app-header">
      {/* Spec 031 (CL-31-14): the dark band also covers the screen's padding above it. */}
      <View pointerEvents="none" style={styles.bleed} />
      <View style={styles.lead}>
        <Text accessibilityRole="header" numberOfLines={2} style={styles.title}>{title}</Text>
      </View>

      <View style={[styles.trail, narrow && styles.trailNarrow]}>
        <View style={[styles.status, narrow && styles.statusNarrow]}>
          {username ? (
            <Text numberOfLines={1} style={styles.who}>
              <Text accessibilityLabel={`Usuario: ${username}`} style={styles.username}>{username}</Text>
              {chrome?.role ? <Text style={styles.role}>{' · '}</Text> : null}
              {chrome?.role ? <Text style={styles.role}>{chrome.role}</Text> : null}
            </Text>
          ) : null}
          {connection ? <SyncState connection={connection} /> : null}
        </View>
        {trailing}
      </View>
    </View>
  );
}

// Spec 031 (CL-31-06): the menu header of the user's image. On the left the
// avatar, the user, the connection as a small green pill and the role; the
// MAÑAY mark in the middle; the menu's own buttons on the right. White, edge
// to edge, over a thin rule. Spec 031 (CL-31-07): dark green with the mint of
// the user's image, like the login panel.
function MenuHeader({ connection, edge, narrow, role, title, trailing, username }: {
  connection: ChromeConnection | null;
  edge: number;
  narrow: boolean;
  role: string | null;
  title: string;
  trailing?: ReactNode;
  username: string | null;
}) {
  const tone = connection?.tone === 'warning' ? pill.warning : connection?.tone === 'pending' ? pill.pending : pill.live;
  const user = (
  <View style={styles.menuSide}>
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.avatar}>
      <SymbolView fallback={null} name={{ android: 'person', ios: 'person', web: 'person' }} size={26} tintColor={color.textOnBrand} />
    </View>
    <View style={styles.menuWho}>
      <View style={styles.menuNameRow}>
        {username ? <Text accessibilityLabel={`Usuario: ${username}`} numberOfLines={1} style={styles.menuName}>{username}</Text> : null}
        {connection ? (
          <Pressable
            accessibilityHint="Abre los pendientes de envío"
            accessibilityLabel={connection.accessibilityLabel}
            accessibilityRole="button"
            disabled={!connection.onPress}
            hitSlop={8}
            onPress={connection.onPress}
            style={({ pressed }) => [styles.pill, { backgroundColor: tone.background }, pressed && styles.pressed]}
            testID="sync-chip">
            <View style={[styles.dot, { backgroundColor: tone.dot }]} />
            <Text numberOfLines={1} style={[styles.pillText, { color: tone.ink }]}>{connection.title}</Text>
          </Pressable>
        ) : null}
      </View>
      {role || connection ? <Text numberOfLines={1} style={styles.menuRole}>{[role, connection?.detail].filter(Boolean).join(' · ')}</Text> : null}
    </View>
  </View>
  );
  const brand = (
  <View style={styles.menuBrand}>
    <View style={styles.markTile}><BrandMark size={32} /></View>
    <View>
      <Text accessibilityLabel={title} accessibilityRole="header" style={[styles.brandName, styles.menuBrandName]}>MAÑAY</Text>
      <Text style={[styles.brandTagline, styles.brandCaps, styles.menuBrandTagline]}>Gestión comercial de papa</Text>
    </View>
  </View>
  );
  const edges = { marginHorizontal: -edge, paddingHorizontal: edge };
  // On a phone the mark and the buttons go on top and the user below, so the
  // name and the connection are never squeezed out.
  if (narrow) {
    return (
      <View style={[styles.menuHeader, styles.menuHeaderNarrow, edges]} testID="app-header">
        <View style={styles.menuTop}>
          {brand}
          <View style={styles.menuEnd}>{trailing}</View>
        </View>
        {user}
      </View>
    );
  }
  return (
    <View style={[styles.menuHeader, edges]} testID="app-header">
      {user}
      {brand}
      <View style={[styles.menuSide, styles.menuEnd]}>{trailing}</View>
    </View>
  );
}

const pill = {
  live: { background: 'rgba(52,211,153,0.18)', dot: color.live, ink: color.live },
  ok: { background: color.successMuted, dot: color.successAccent, ink: color.success },
  pending: { background: color.warningMuted, dot: '#C98A1B', ink: color.warning },
  warning: { background: color.dangerMuted, dot: color.dangerAccent, ink: color.danger },
} as const;

// Spec 030 (H03): the connection is shown once. Spec 031: as text with a dot,
// not as a chip; it only takes colour when something is pending or failed.
function SyncState({ connection }: { connection: ChromeConnection }) {
  const ink = connection.tone === 'warning' ? color.onDeepWarning : connection.tone === 'pending' ? color.onDeepPending : color.live;
  const dot = ink;
  return (
    <Pressable
      accessibilityHint="Abre los pendientes de envío"
      accessibilityLabel={connection.accessibilityLabel}
      accessibilityRole="button"
      disabled={!connection.onPress}
      hitSlop={8}
      onPress={connection.onPress}
      style={({ pressed }) => [styles.sync, pressed && styles.pressed]}
      testID="sync-chip">
      <View style={[styles.dot, { backgroundColor: dot }]} />
      <Text numberOfLines={1} style={[styles.syncText, { color: ink }]}>{connection.title} · {connection.detail}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    backgroundColor: color.brandDeep,
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  bleed: { backgroundColor: color.brandDeep, bottom: 0, left: 0, position: 'absolute', right: 0, top: -240 },
  narrow: { alignItems: 'flex-start', flexWrap: 'wrap' },
  lead: { flexShrink: 1, minWidth: 0 },
  title: { color: color.textOnBrand, fontSize: 26, fontWeight: '700', lineHeight: 32 },
  brandName: { color: color.brand, fontSize: 20, fontWeight: '700', lineHeight: 24 },
  brandTagline: { color: color.textSecondary, fontSize: 12, lineHeight: 16 },
  trail: { alignItems: 'center', flexDirection: 'row', flexShrink: 0, gap: spacing.md },
  trailNarrow: { flexBasis: '100%', justifyContent: 'space-between' },
  status: { alignItems: 'flex-end', gap: 2 },
  statusNarrow: { alignItems: 'flex-start' },
  who: { color: color.onDeepMuted, fontSize: 13, lineHeight: 18 },
  username: { color: color.textOnBrand, fontSize: 13, fontWeight: '700' },
  role: { color: color.onDeepMuted, fontSize: 13 },
  // 40 px plus the 8 px hitSlop on each side keeps the 48 px touch area (CL-FM07).
  sync: { alignItems: 'center', flexDirection: 'row', gap: 6, minHeight: touchTarget },
  dot: { borderRadius: 999, height: 8, width: 8 },
  syncText: { fontSize: 13, fontWeight: '600' },
  pressed: { opacity: 0.6 },
  menuHeader: {
    alignItems: 'center',
    backgroundColor: color.brandDeep,
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  menuSide: { alignItems: 'center', flex: 1, flexDirection: 'row', gap: 12, minWidth: 0 },
  menuEnd: { flexDirection: 'row', justifyContent: 'flex-end' },
  menuHeaderNarrow: { alignItems: 'stretch', flexDirection: 'column', gap: 12 },
  menuTop: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  avatar: { alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.24)', borderRadius: 999, borderWidth: 1, height: 44, justifyContent: 'center', width: 44 },
  menuWho: { flexShrink: 1, gap: 2, minWidth: 0 },
  menuNameRow: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm },
  menuName: { color: color.textOnBrand, flexShrink: 1, fontSize: 17, fontWeight: '700' },
  menuRole: { color: '#C7E6D8', fontSize: 13 },
  markTile: { alignItems: 'center', backgroundColor: color.surfaceRaised, borderRadius: 12, height: 44, justifyContent: 'center', width: 44 },
  menuBrandName: { color: color.textOnBrand },
  menuBrandTagline: { color: '#C7E6D8' },
  pill: { alignItems: 'center', borderRadius: 999, flexDirection: 'row', gap: 5, minHeight: touchTarget, paddingHorizontal: 10 },
  pillText: { fontSize: 12, fontWeight: '700' },
  menuBrand: { alignItems: 'center', flexDirection: 'row', flexShrink: 0, gap: 10 },
  brandCaps: { fontSize: 11, fontWeight: '600', letterSpacing: 0.6, textTransform: 'uppercase' },
});
