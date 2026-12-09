import { useVisualStyles, type VisualPalette } from '@/ui/visual-theme';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from '@/ui/components/text';

import { rule, spacing } from '@/ui/tokens';

type AppCardProps = {
  children: ReactNode;
  description?: string;
  style?: StyleProp<ViewStyle>;
  title?: string;
};

export function AppCard({ children, description, style, title }: AppCardProps) {
  const styles = useVisualStyles(createStyles);
  return (
    <View style={[styles.container, style]}>
      {title || description ? (
        <View style={styles.header}>
          {title ? (
            <Text accessibilityRole="header" style={styles.title}>
              {title}
            </Text>
          ) : null}
          {description ? <Text style={styles.description}>{description}</Text> : null}
        </View>
      ) : null}
      {children}
    </View>
  );
}

// Spec 031 (RQ-31-01, CL-31-01): a section is a title and its content on the
// screen's own background, set apart by a thin rule above and space; no fill,
// border, radius or shadow.
const createStyles = (color: VisualPalette) => StyleSheet.create({
  container: {
    borderTopColor: rule.color,
    borderTopWidth: rule.width,
    gap: spacing.md,
    paddingBottom: spacing.sm,
    paddingTop: spacing.md,
  },
  header: { gap: 2 },
  title: { color: color.textPrimary, fontSize: 18, fontWeight: '700', lineHeight: 24 },
  description: { color: color.textSecondary, fontSize: 14, lineHeight: 20 },
});
