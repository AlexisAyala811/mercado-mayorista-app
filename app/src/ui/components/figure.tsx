import { StyleSheet, type TextProps } from 'react-native';

import { Text } from '@/ui/components/text';
import { figureFontFamily } from '@/ui/tokens';

// Spec 031 (RQ-31-03, CL-31-03): every amount, weight or date drawn as a
// figure uses fixed-width digits, so columns of soles and kilos line up.
export function Figure({ style, ...props }: TextProps) {
  return <Text {...props} style={[styles.figure, style]} />;
}

const styles = StyleSheet.create({
  figure: { fontFamily: figureFontFamily, fontVariant: ['tabular-nums'] },
});
