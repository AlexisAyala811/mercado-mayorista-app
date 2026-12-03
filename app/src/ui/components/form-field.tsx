import {
  useVisualPalette,
  useVisualStyles,
  type VisualPalette,
} from "@/ui/visual-theme";
import { useContext, useRef, type ReactNode, type Ref } from "react";
import { StyleSheet, TextInput, View, type TextInputProps } from "react-native";
import { appFontFamily, Text } from "@/ui/components/text";

import { spacing, typography } from "@/ui/tokens";
import { KeyboardFocusContext } from "./keyboard-focus-context";
import type { AndroidSymbol } from "expo-symbols";
import { SymbolView } from "./symbol";
import { ReportAsset } from './report-asset';
import { reportVisual } from '@/ui/report-tokens';

type FormFieldProps = TextInputProps & {
  error?: string;
  label: string;
  supportingText?: string;
  appearance?: "default" | "login" | "report" | "stitch" | "search";
  // The label is read by TalkBack but not drawn (Stitch search boxes).
  hideLabel?: boolean;
  reportFontsLoaded?: boolean;
  // Material symbol drawn at the start of the control (Stitch fields).
  leadingIcon?: AndroidSymbol;
  // Control drawn at the end of the input (the eye of a password) and one
  // next to the label (a link such as «¿Olvidó su clave?»).
  trailing?: ReactNode;
  labelAction?: ReactNode;
  // Lets a form move the focus to this field (✓ of the keyboard, CL-ST25).
  ref?: Ref<TextInput>;
};

export function FormField({
  accessibilityLabel,
  error,
  label,
  supportingText,
  onFocus,
  onBlur,
  appearance = "default",
  reportFontsLoaded = false,
  leadingIcon,
  trailing,
  labelAction,
  hideLabel = false,
  ref: outerRef,
  ...props
}: FormFieldProps) {
  const styles = useVisualStyles(createStyles);
  const color = useVisualPalette();
  const message = error ?? supportingText;
  const inputRef = useRef<TextInput>(null);
  const keyboardFocus = useContext(KeyboardFocusContext);

  return (
    <View
      style={[
        styles.container,
        appearance === "login" && loginStyles.container,
      ]}
    >
      {hideLabel ? null : <View style={labelAction ? loginStyles.labelRow : null}>
      <Text style={[styles.label, appearance === "login" && loginStyles.label, appearance === 'report' && reportStyles.label, appearance === 'report' && reportFontsLoaded && {fontFamily:'ReportInterSemiBold'}, appearance === 'stitch' && stitchStyles.label]}>
        {label}
      </Text>
      {labelAction}
      </View>}
      <View>
      <TextInput
        ref={(node) => {
          inputRef.current = node;
          if (typeof outerRef === "function") outerRef(node);
          else if (outerRef) outerRef.current = node;
        }}
        onFocus={(event) => {
          keyboardFocus?.focus(inputRef.current);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          keyboardFocus?.blur(inputRef.current);
          onBlur?.(event);
        }}
        accessibilityHint={error ?? supportingText}
        accessibilityLabel={accessibilityLabel ?? label}
        placeholderTextColor={
          color.textSecondary
        }
        style={[
          { fontFamily: appFontFamily },
          styles.input,
          appearance === "login" && loginStyles.input,
          appearance === 'report' && reportStyles.input,
          appearance === 'report' && reportFontsLoaded && {fontFamily:'ReportInterRegular'},
          appearance === 'stitch' && [stitchStyles.control, stitchStyles.value],
          appearance === 'stitch' && props.editable === false && { color: '#5B544A' },
          appearance === 'search' && loginStyles.search,
          leadingIcon && { paddingLeft: 42 },
          trailing ? { paddingRight: 52 } : null,
          error && styles.inputError,
        ]}
        {...props}
      />
      {appearance === 'report' ? <View pointerEvents="none" style={reportStyles.icon}><ReportAsset kind="calendar" /></View> : null}
      {leadingIcon ? <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none" style={leadingStyles.icon}><SymbolView fallback={null} name={{ android: leadingIcon, ios: 'circle', web: leadingIcon }} size={20} tintColor="#74777F" /></View> : null}
      {trailing ? <View style={loginStyles.trailing}>{trailing}</View> : null}
      </View>
      {message ? (
        <Text style={error ? styles.error : styles.supporting}>{message}</Text>
      ) : null}
    </View>
  );
}

const leadingStyles = StyleSheet.create({
  icon: { bottom: 0, justifyContent: 'center', left: 13, position: 'absolute', top: 0 },
});
const stitchStyles = StyleSheet.create({
  label: { color: '#6B6358', fontSize: 12, fontWeight: '600', lineHeight: 16 },
  // Spec 031 (CL-31-01): a field is something you type in, so it keeps a thin
  // border, on a light ground instead of a beige fill inside a white card.
  control: { backgroundColor: '#FFFDF8', borderColor: '#CFC6B5', borderRadius: 8, borderWidth: 1, minHeight: 48, paddingHorizontal: 14 },
  value: { color: '#1C1A17', fontSize: 14, fontWeight: '500', lineHeight: 20 },
});
const reportStyles = StyleSheet.create({
  label: {color:reportVisual.secondary,fontSize:12,lineHeight:18,fontWeight:'600'},
  input: {minHeight:48,paddingHorizontal:14,paddingRight:42,paddingVertical:8,borderRadius:10,borderWidth:1,borderColor:reportVisual.border,backgroundColor:reportVisual.surface,color:reportVisual.value,fontSize:14,lineHeight:20},
  icon: {position:'absolute',right:14,top:0,bottom:0,justifyContent:'center'},
});
const createStyles = (color: VisualPalette) =>
  StyleSheet.create({
    container: { gap: spacing.sm },
    label: { color: '#6B6358', fontSize: 12, fontWeight: '600', lineHeight: 16 },
    input: {
      backgroundColor: '#FFFDF8',
      borderColor: '#CFC6B5',
      borderRadius: 8,
      borderWidth: 1,
      color: color.textPrimary,
      fontSize: 15,
      fontWeight: '500',
      minHeight: 48,
      paddingHorizontal: 14,
    },
    inputError: { borderColor: color.danger, borderWidth: 2 },
    supporting: { color: color.textSecondary, ...typography.bodySmall },
    error: { color: color.danger, ...typography.bodySmall },
  });

// Login fields of the Stitch mockup: label in sentence case, white input
// with a thin border, icon at the start (CL-ST18).
const loginStyles = StyleSheet.create({
  container: { gap: 8 },
  labelRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  label: {
    color: '#2E2A24',
    fontFamily: "LoginInterSemiBold",
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 0,
    lineHeight: 18,
    textTransform: 'none',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E4DCCD',
    borderRadius: 12,
    borderWidth: 1,
    color: '#1C1A17',
    fontFamily: "LoginInterSemiBold",
    fontSize: 16,
    lineHeight: 20,
    minHeight: 52,
  },
  search: { backgroundColor: '#FFFFFF', borderColor: '#D6CCBA', borderRadius: 12, borderWidth: 1, fontSize: 15, minHeight: 50 },
  trailing: { bottom: 0, justifyContent: 'center', position: 'absolute', right: 4, top: 0 },
});
