import { useRouter, type Href } from 'expo-router';
import { SymbolView } from '@/ui/components/symbol';
import type { AndroidSymbol } from 'expo-symbols';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text } from '@/ui/components/text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { backOrHome } from '@/navigation/back-or-home';
import { color } from '@/ui/tokens';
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
    <View accessibilityRole="toolbar" style={[styles.bar, narrow && styles.barNarrow, { paddingBottom: 12 + insets.bottom }]} testID="bottom-nav">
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
          label={onMenu ? 'Menú' : narrow ? 'Menú' : slots.home?.label ?? 'Menú principal'}
          onPress={home}
          primary
        />
        {next && !onMenu ? (
          <DockButton
            accessibilityLabel={next.accessibilityLabel ?? next.label}
            disabled={next.disabled}
            icon="arrow_forward"
            label={next.label}
            onPress={() => chrome?.press('next')}
            trailingIcon
          />
        ) : null}
      </View>
    </View>
  );
}

function DockButton({ accessibilityLabel, disabled, icon, label, onPress, primary = false, trailingIcon = false }: {
  accessibilityLabel: string; disabled?: boolean; icon: AndroidSymbol; label?: string; onPress: () => void; primary?: boolean; trailingIcon?: boolean;
}) {
  const symbol = <SymbolView fallback={null} name={{ android: icon, ios: 'chevron.left', web: icon }} size={primary ? 20 : 18} tintColor={primary ? '#E0B07A' : '#3D372F'} />;
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, primary ? styles.primary : styles.secondary, !label && styles.iconOnly, pressed && styles.pressed, disabled && styles.disabled]}>
      {trailingIcon ? null : symbol}
      {label ? <Text numberOfLines={1} style={[styles.label, primary && styles.primaryLabel]}>{label}</Text> : null}
      {trailingIcon ? symbol : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderColor: '#E4DCCD',
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  barNarrow: { paddingHorizontal: 12 },
  dockNarrow: { flexShrink: 1, gap: 8, maxWidth: '100%' },
  dock: { alignItems: 'center', backgroundColor: '#EFE9DD', borderColor: '#E4DCCD', borderRadius: 16, borderWidth: 1, flexDirection: 'row', gap: 16, padding: 6 },
  button: { flexShrink: 1, alignItems: 'center', borderRadius: 12, flexDirection: 'row', gap: 8, justifyContent: 'center', minHeight: 44, paddingHorizontal: 16 },
  iconOnly: { minWidth: 60 },
  secondary: { backgroundColor: color.surfaceRaised, borderColor: '#E4DCCD', borderWidth: 1, boxShadow: '0px 1px 2px rgba(28,26,23,0.06)' },
  primary: { backgroundColor: color.brand, boxShadow: '0px 4px 6px rgba(28,26,23,0.18)', paddingHorizontal: 20 },
  label: { color: '#3D372F', fontSize: 14, fontWeight: '500' },
  primaryLabel: { color: color.textOnBrand, fontWeight: '600' },
  pressed: { transform: [{ scale: 0.95 }] },
  disabled: { opacity: 0.45 },
});
