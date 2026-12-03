import type { ReactNode } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { BrandMark } from '@/ui/components/brand-mark';
import { Text } from '@/ui/components/text';
import { color, layout, rule, spacing } from '@/ui/tokens';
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
  return (
    <View style={[styles.header, { marginHorizontal: -edge, paddingHorizontal: edge }, narrow && styles.narrow]} testID="app-header">
      <View style={styles.lead}>
        {variant === 'brand' ? (
          <View style={styles.brand}>
            <BrandMark size={36} />
            <View>
              <Text accessibilityLabel={title} accessibilityRole="header" style={styles.brandName}>MAÑAY</Text>
              <Text style={styles.brandTagline}>Gestión comercial de papa</Text>
            </View>
          </View>
        ) : (
          <Text accessibilityRole="header" numberOfLines={2} style={styles.title}>{title}</Text>
        )}
      </View>

      <View style={[styles.trail, narrow && styles.trailNarrow]}>
        <View style={styles.status}>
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

// Spec 030 (H03): the connection is shown once. Spec 031: as text with a dot,
// not as a chip; it only takes colour when something is pending or failed.
function SyncState({ connection }: { connection: ChromeConnection }) {
  const ink = connection.tone === 'warning' ? color.danger : connection.tone === 'pending' ? color.warning : color.textSecondary;
  const dot = connection.tone === 'warning' ? color.danger : connection.tone === 'pending' ? '#C98A1B' : color.successAccent;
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
    borderBottomColor: rule.color,
    borderBottomWidth: rule.width,
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
    paddingBottom: 12,
  },
  narrow: { alignItems: 'flex-start', flexWrap: 'wrap' },
  lead: { flexShrink: 1, minWidth: 0 },
  title: { color: color.textPrimary, fontSize: 26, fontWeight: '700', lineHeight: 32 },
  brand: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  brandName: { color: color.brand, fontSize: 20, fontWeight: '700', lineHeight: 24 },
  brandTagline: { color: color.textSecondary, fontSize: 12, lineHeight: 16 },
  trail: { alignItems: 'center', flexDirection: 'row', flexShrink: 0, gap: spacing.md },
  trailNarrow: { flexBasis: '100%', justifyContent: 'space-between' },
  status: { alignItems: 'flex-end', gap: 2 },
  who: { color: color.textSecondary, fontSize: 13, lineHeight: 18 },
  username: { color: color.textPrimary, fontSize: 13, fontWeight: '700' },
  role: { color: color.textSecondary, fontSize: 13 },
  // 40 px plus the 8 px hitSlop on each side keeps the 48 px touch area (CL-FM07).
  sync: { alignItems: 'center', flexDirection: 'row', gap: 6, minHeight: 40 },
  dot: { borderRadius: 999, height: 8, width: 8 },
  syncText: { fontSize: 13, fontWeight: '600' },
  pressed: { opacity: 0.6 },
});
