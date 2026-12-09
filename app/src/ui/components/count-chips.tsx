import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/components/text';

import { color, rule } from '@/ui/tokens';

export type CountChip<T extends string> = { id: T; label: string; count: number | null; tone: 'neutral' | 'success' | 'danger' };

type Props<T extends string> = {
  chips: CountChip<T>[];
  selected: T;
  onSelect: (id: T) => void;
  disabled?: boolean;
};

const countInk = { neutral: color.textSecondary, success: color.success, danger: color.danger } as const;

// Spec 031 (RQ-31-06): filters are text tabs over one thin rule, the chosen
// one in bold with a bar under it. The count follows the label in the colour
// of its state («Falta pagar 4»); no pills, dots or bubbles.
export function CountChips<T extends string>({ chips, disabled = false, onSelect, selected }: Props<T>) {
  return (
    <View accessibilityRole="radiogroup" style={styles.tabs}>
      {chips.map((item) => {
        const checked = selected === item.id;
        return (
          <Pressable
            key={item.id}
            accessibilityLabel={item.count === null ? item.label : `${item.label}: ${item.count}`}
            accessibilityRole="radio"
            accessibilityState={{ checked, disabled }}
            disabled={disabled}
            onPress={() => onSelect(item.id)}
            style={({ pressed }) => [styles.tab, checked && styles.tabChecked, pressed && styles.pressed]}>
            <Text numberOfLines={1} style={[styles.text, checked && styles.textChecked]}>
              {item.label}
              {item.count === null ? null : <Text style={[styles.count, { color: countInk[item.tone] }]}>{` ${item.count}`}</Text>}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexShrink: 1, maxWidth: '100%', borderBottomColor: rule.color, borderBottomWidth: rule.width, flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  tab: { borderBottomColor: 'transparent', borderBottomWidth: 3, justifyContent: 'center', marginBottom: -1, minHeight: 48, paddingHorizontal: 12 },
  tabChecked: { borderBottomColor: color.vividLine },
  pressed: { opacity: 0.7 },
  text: { color: color.textSecondary, fontSize: 15, fontWeight: '600' },
  textChecked: { color: color.textPrimary, fontWeight: '700' },
  count: { fontVariant: ['tabular-nums'], fontWeight: '700' },
});
