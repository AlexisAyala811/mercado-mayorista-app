import { useRouter, type Href } from 'expo-router';
import { SymbolView } from '@/ui/components/symbol';
import type { AndroidSymbol } from 'expo-symbols';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text } from '@/ui/components/text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { backOrHome } from '@/navigation/back-or-home';
import { color, figureFontFamily } from '@/ui/tokens';
import { useAppChrome } from './app-chrome';

// Spec 031 (CL-31-16): the height a screen leaves at its end so its last
// content can scroll above the floating capsule (60 px capsule + 12 px gap).
export const floatingBarClearance = 84;

// Spec 011 (RQ-ST02, CL-ST07): the dock fixed at the bottom of every screen
// after sign-in. Spec 031 (CL-31-07, 5 December 2026) draws it as the user's
// image: a capsule in the middle with «←», «MENÚ» in dark green and «→». «→» is
// the step action of the screen («Guardar compra»), in the colour of the mode
// (CL-31-09: green for a purchase, blue for a sale) with its
// name; where the screen has no step it stays dimmed. The summary of the step
// sits to the right of the capsule.
export function BottomNav({ onMenu = false }: { onMenu?: boolean }) {
  const chrome = useAppChrome();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const slots = chrome?.slots ?? {};
  const back = () => {
    if (!chrome?.press('back')) backOrHome(router);
  };
  const home = () => {
    if (!chrome?.press('home')) router.replace('/home' as Href);
  };
  const next = onMenu ? undefined : slots.next;
  const narrow = width < 600;
  return (
    // Spec 031 (CL-31-16): no white band; the capsule floats over the content,
    // which still takes the touches around it.
    <View accessibilityRole="toolbar" pointerEvents="box-none" style={[styles.bar, narrow && styles.barNarrow, { paddingBottom: 12 + insets.bottom }]} testID="bottom-nav">
      {narrow ? null : <View pointerEvents="none" style={styles.side} />}
      <View style={styles.capsule}>
        <DockButton
          accessibilityLabel={slots.back?.accessibilityLabel ?? 'Atrás'}
          disabled={onMenu || slots.back?.disabled}
          icon="arrow_back"
          onPress={back}
        />
        <DockButton
          accessibilityLabel={slots.home?.accessibilityLabel ?? 'Menú principal'}
          disabled={slots.home?.disabled}
          icon="grid_view"
          label="MENÚ"
          onPress={home}
          primary
        />
        {next ? (
          <DockButton
            accessibilityLabel={next.accessibilityLabel ?? next.label}
            disabled={next.disabled}
            icon="arrow_forward"
            label={narrow ? undefined : next.label}
            onPress={() => chrome?.press('next')}
            step
            tone={next.tone}
            trailingIcon
          />
        ) : (
          <DockButton accessibilityLabel="Sin paso siguiente" disabled icon="arrow_forward" onPress={() => undefined} />
        )}
      </View>
      {narrow && !next?.summary ? null : <View pointerEvents="box-none" style={[styles.side, styles.sideEnd]}>
        {next?.summary ? <Text accessibilityLabel={`Resumen: ${next.summary}`} numberOfLines={1} style={[styles.summary, narrow && styles.summaryNarrow]} testID="bottom-nav-summary">{next.summary}</Text> : null}
      </View>}
    </View>
  );
}

function DockButton({ accessibilityLabel, disabled, icon, label, onPress, primary = false, step = false, tone, trailingIcon = false }: {
  accessibilityLabel: string; disabled?: boolean; icon: AndroidSymbol; label?: string; onPress: () => void; primary?: boolean; step?: boolean; tone?: 'purchase' | 'sale'; trailingIcon?: boolean;
}) {
  const ink = primary || step ? color.textOnBrand : color.textPrimary;
  const symbol = <SymbolView fallback={null} name={{ android: icon, ios: 'chevron.left', web: icon }} size={primary ? 18 : 22} tintColor={ink} />;
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, primary ? styles.primary : step ? [styles.step, tone === 'sale' && styles.stepSale] : styles.secondary, pressed && styles.pressed, disabled && styles.disabled]}>
      {trailingIcon ? null : symbol}
      {label ? <Text numberOfLines={1} style={[styles.label, { color: ink }]}>{label}</Text> : null}
      {trailingIcon ? symbol : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    alignItems: 'center',
    bottom: 0,
    flexDirection: 'row',
    gap: 12,
    left: 0,
    paddingHorizontal: 24,
    position: 'absolute',
    right: 0,
  },
  barNarrow: { justifyContent: 'center', paddingHorizontal: 12 },
  side: { flex: 1, minWidth: 0 },
  sideEnd: { alignItems: 'flex-end' },
  // The capsule of the image: a light tray with three buttons.
  capsule: { alignItems: 'center', backgroundColor: '#EEF2FF', borderColor: '#C7D2FE', borderRadius: 18, borderWidth: 1, boxShadow: '0px 8px 24px rgba(15,23,42,0.18)', flexDirection: 'row', flexShrink: 0, gap: 12, padding: 6 },
  button: { alignItems: 'center', borderRadius: 12, flexDirection: 'row', gap: 8, justifyContent: 'center', minHeight: 48, minWidth: 64, paddingHorizontal: 16 },
  secondary: { backgroundColor: color.surfaceRaised, borderColor: '#E2E8F0', borderWidth: 1, boxShadow: '0px 1px 2px rgba(15,23,42,0.06)' },
  primary: { backgroundColor: color.brand, paddingHorizontal: 24 },
  step: { backgroundColor: color.brand, paddingHorizontal: 18 },
  stepSale: { backgroundColor: color.sale },
  label: { fontSize: 15, fontWeight: '700', letterSpacing: 0.3 },
  summary: { backgroundColor: color.surfaceRaised, borderColor: '#C7D2FE', borderRadius: 14, borderWidth: 1, boxShadow: '0px 6px 18px rgba(15,23,42,0.14)', color: color.textPrimary, fontFamily: figureFontFamily, fontSize: 18, overflow: 'hidden', paddingHorizontal: 14, paddingVertical: 10, fontVariant: ['tabular-nums'], fontWeight: '700', textAlign: 'right' },
  summaryNarrow: { fontSize: 14 },
  pressed: { opacity: 0.6 },
  disabled: { opacity: 0.4 },
});
