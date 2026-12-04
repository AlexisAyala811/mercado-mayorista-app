import { useRouter, type Href } from 'expo-router';
import { SymbolView } from '@/ui/components/symbol';
import type { AndroidSymbol } from 'expo-symbols';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text } from '@/ui/components/text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { backOrHome } from '@/navigation/back-or-home';
import { color, figureFontFamily, radius, rule } from '@/ui/tokens';
import { useAppChrome } from './app-chrome';

// Spec 011 (RQ-ST02, CL-ST07, CL-ST18): the dock of the Stitch mockups fixed
// at the bottom of every screen after sign-in: «Atrás», «Menú principal» and
// «Siguiente», with their icons. «Siguiente» is the step action of a purchase
// or a sale. Spec 030 (H02, H03) replaces CL-ST18: a disabled «Siguiente»
// looked broken, so it only appears when the screen declares a step, and the
// connection is shown once, in the header, not again at the sides of the dock.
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
  const next = slots.next;
  // On a phone «Atrás» is an arrow only and the home button says «Menú».
  const narrow = width < 600;
  return (
    <View accessibilityRole="toolbar" style={[styles.bar, narrow && styles.barNarrow, { paddingBottom: 6 + insets.bottom }]} testID="bottom-nav">
      <View style={[styles.dock, narrow && styles.dockNarrow]}>
        {onMenu ? null : (
          <DockButton
            accessibilityLabel={slots.back?.accessibilityLabel ?? 'Atrás'}
            disabled={slots.back?.disabled}
            icon="arrow_back"
            label={narrow ? undefined : slots.back?.label ?? 'Atrás'}
            onPress={back}
          />
        )}
        <DockButton
          accessibilityLabel={slots.home?.accessibilityLabel ?? 'Menú principal'}
          disabled={slots.home?.disabled}
          icon={onMenu ? 'grid_view' : 'home'}
          label={onMenu ? 'Menú' : slots.home?.label ?? 'Menú'}
          onPress={home}
          primary
        />
        {next && !onMenu ? (
          <View style={styles.stepGroup}>
            {next.summary ? <Text accessibilityLabel={`Resumen: ${next.summary}`} numberOfLines={1} style={[styles.summary, narrow && styles.summaryNarrow]} testID="bottom-nav-summary">{next.summary}</Text> : null}
            <DockButton
              accessibilityLabel={next.accessibilityLabel ?? next.label}
              disabled={next.disabled}
              icon="arrow_forward"
              label={next.label}
              onPress={() => chrome?.press('next')}
              step
              trailingIcon
            />
          </View>
        ) : null}
      </View>
    </View>
  );
}

function DockButton({ accessibilityLabel, disabled, icon, label, onPress, primary = false, step = false, trailingIcon = false }: {
  accessibilityLabel: string; disabled?: boolean; icon: AndroidSymbol; label?: string; onPress: () => void; primary?: boolean; step?: boolean; trailingIcon?: boolean;
}) {
  const symbol = <SymbolView fallback={null} name={{ android: icon, ios: 'chevron.left', web: icon }} size={20} tintColor={step ? color.textOnBrand : color.brand} />;
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, primary ? styles.primary : styles.secondary, step && styles.step, !label && styles.iconOnly, pressed && styles.pressed, disabled && styles.disabled]}>
      {trailingIcon ? null : symbol}
      {label ? <Text numberOfLines={1} style={[styles.label, primary && styles.primaryLabel, step && styles.stepLabel]}>{label}</Text> : null}
      {trailingIcon ? symbol : null}
    </Pressable>
  );
}

// Spec 031 (CL-31-02): a thin strip on the bottom edge, on the screen's own
// background with a rule above; no floating capsule or shadow. «Atrás» and
// «Menú» are text buttons; the step action («Guardar compra») is the only
// filled button, on the right.
const styles = StyleSheet.create({
  bar: {
    alignItems: 'center',
    backgroundColor: color.surface,
    borderColor: rule.color,
    borderTopWidth: rule.width,
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingTop: 6,
  },
  barNarrow: { paddingHorizontal: 12 },
  dockNarrow: { gap: 4 },
  dock: { alignItems: 'center', flex: 1, flexDirection: 'row', gap: 8 },
  button: { alignItems: 'center', borderRadius: radius.sm, flexDirection: 'row', flexShrink: 1, gap: 8, justifyContent: 'center', minHeight: 48, paddingHorizontal: 14 },
  iconOnly: { minWidth: 48 },
  secondary: {},
  primary: {},
  stepGroup: { alignItems: 'center', flexDirection: 'row', flexShrink: 1, gap: 8, marginLeft: 'auto', minWidth: 0 },
  step: { backgroundColor: color.brand, paddingHorizontal: 22 },
  label: { color: color.textPrimary, fontSize: 15, fontWeight: '600' },
  primaryLabel: { color: color.textPrimary, fontWeight: '700' },
  stepLabel: { color: color.textOnBrand, fontWeight: '700' },
  // The summary pushes the step action to the right edge.
  summary: { color: color.textPrimary, flexShrink: 1, fontFamily: figureFontFamily, fontSize: 17, fontVariant: ['tabular-nums'], fontWeight: '700', paddingHorizontal: 12 },
  summaryNarrow: { fontSize: 14, paddingHorizontal: 4 },
  pressed: { opacity: 0.6 },
  disabled: { opacity: 0.4 },
});
