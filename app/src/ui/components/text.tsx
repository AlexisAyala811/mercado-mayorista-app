import { StyleSheet, Text as NativeText, type TextProps } from 'react-native';

// Spec 031 (CL-31-07, 5 December 2026): every text of the app uses Inter, the
// font of the user's image, in place of Atkinson Hyperlegible (CL-30-02). The
// expo-font config plugin (app.json) embeds its 400 to 800 faces under one
// family, so fontWeight picks the face. A style can still set its own family.
export const appFontFamily = 'Inter';

export function Text({ style, ...props }: TextProps) {
  return <NativeText {...props} style={[styles.base, style]} />;
}

const styles = StyleSheet.create({ base: { fontFamily: appFontFamily } });
