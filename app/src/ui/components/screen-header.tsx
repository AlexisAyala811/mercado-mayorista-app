import { useVisualStyles, type VisualPalette } from '@/ui/visual-theme';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/components/text';

import { spacing, typography } from '@/ui/tokens';
import { reportVisual } from '@/ui/report-tokens';
import { AppHeader } from '@/ui/navigation/app-header';

type ScreenHeaderProps = {
  actions?: ReactNode;
  description?: string;
  eyebrow?: string;
  // Line under the title in the Stitch header.
  subtitle?: string;
  title: string;
  appearance?: 'default' | 'report';
  // 'section' titles a part of a screen that already shows the MAÑAY header.
  level?: 'screen' | 'section';
  reportFontsLoaded?: boolean;
};

export function ScreenHeader({ actions, description, eyebrow, subtitle, title, appearance = 'default', level = 'screen', reportFontsLoaded = false }: ScreenHeaderProps) {
  const styles = useVisualStyles(createStyles);
  // Spec 011 (RQ-ST03): every screen opens with the shared MAÑAY header.
  if (appearance === 'default' && level === 'screen') return (
    <View style={styles.container}>
      <AppHeader eyebrow={eyebrow} subtitle={subtitle} title={title} />
      {description ? <Text style={styles.description}>{description}</Text> : null}
      {actions ? <View style={styles.actions}>{actions}</View> : null}
    </View>
  );
  return (
    <View style={styles.container}>
      <View style={[styles.copy, appearance === 'report' && reportStyles.copy]}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text accessibilityRole="header" style={[styles.title, appearance === 'report' && reportStyles.title, appearance === 'report' && reportFontsLoaded && { fontFamily: 'ReportRalewayExtraBold' }]}>
          {title}
        </Text>
        {description ? <Text style={[styles.description, appearance === 'report' && reportStyles.description, appearance === 'report' && reportFontsLoaded && { fontFamily: 'ReportInterRegular' }]}>{description}</Text> : null}
      </View>
      {actions ? <View style={styles.actions}>{actions}</View> : null}
    </View>
  );
}

const reportStyles = StyleSheet.create({
  copy: { maxWidth: '100%', gap: 8 },
  title: { color: reportVisual.title, fontSize: 34, lineHeight: 42, fontWeight: '800' },
  description: { color: reportVisual.secondary, fontSize: 15, lineHeight: 22, fontWeight: '400' },
});

const createStyles = (color: VisualPalette) => StyleSheet.create({
  container: { gap: spacing.lg },
  copy: { gap: spacing.sm, maxWidth: 720 },
  eyebrow: { color: color.brand, ...typography.eyebrow },
  title: { color: color.textPrimary, ...typography.title },
  description: { color: color.textSecondary, ...typography.body },
  actions: { flexShrink: 1, maxWidth: '100%', alignItems: 'flex-start', flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
