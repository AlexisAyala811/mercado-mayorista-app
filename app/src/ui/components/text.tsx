import { StyleSheet, Text as NativeText, type TextProps } from 'react-native';

// Spec 030 (CL-30-02): every text of the app uses Atkinson Hyperlegible, embedded
// by the expo-font config plugin (app.json) with its regular and bold faces, so
// fontWeight picks the face. A style of the screen can still set its own family.
export const appFontFamily = 'Atkinson Hyperlegible';

export function Text({ style, ...props }: TextProps) {
  return <NativeText {...props} style={[styles.base, style]} />;
}

const styles = StyleSheet.create({ base: { fontFamily: appFontFamily } });
