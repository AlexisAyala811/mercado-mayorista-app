import { useRef, useState } from "react";
import { Image } from "expo-image";
import { SymbolView } from "@/ui/components/symbol";
import { Pressable, StyleSheet, useWindowDimensions, View, type TextInput } from "react-native";
import { appFontFamily, Text } from "@/ui/components/text";

import {
  operatorInitials,
  operatorRoleLabel,
  type RecentOperator,
} from "@/domain/auth/recent-operators";
import {
  hasLoginValidationErrors,
  validateLoginInput,
  validatePassword,
  validateUsername,
  type LoginValidationErrors,
} from "@/features/auth/validation/login-validation";
import { AppButton, AppScreen, BrandMark, FormField } from "@/ui/components";
import { accent, color, radius, spacing, typography, touchTarget } from "@/ui/tokens";

type LoginCredentials = {
  password: string;
  username: string;
};

type LoginScreenProps = {
  errorMessage?: string | null;
  isSubmitting?: boolean;
  hasPendingSessionRemoval?: boolean;
  isClearingLocalSession?: boolean;
  onRetrySessionRemoval?: () => void;
  onSubmit?: (credentials: LoginCredentials, options: { keepStation: boolean }) => void;
  // Spec 011 (RQ-ST12, CL-ST16): who already signed in on this tablet.
  operators?: RecentOperator[];
};

// Login (spec 011, RQ-ST12), redrawn by spec 031 (T3116, RQ-31-01, RQ-31-08):
// the logo, the title and the two fields straight on the background, with no
// card and no filler lines. On a wide tablet the green brand panel stays on
// the left; on a phone and a narrow tablet there is no green strip. The quick
// selection of operators is a row of buttons. The password is always typed.
export function LoginScreen({
  errorMessage,
  isSubmitting = false,
  hasPendingSessionRemoval = false,
  isClearingLocalSession = false,
  onRetrySessionRemoval,
  onSubmit,
  operators = [],
}: LoginScreenProps) {
  const { height, width } = useWindowDimensions();
  const passwordRef = useRef<TextInput>(null);
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [keepStation, setKeepStation] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [errors, setErrors] = useState<LoginValidationErrors>({});
  const isWide = width >= 1000;
  const canSubmit = Boolean(
    onSubmit &&
    username.trim() &&
    password &&
    !isSubmitting &&
    !hasPendingSessionRemoval,
  );

  function handleSubmit() {
    const credentials = { password, username: username.trim() };
    const nextErrors = validateLoginInput(credentials);
    setErrors(nextErrors);

    if (
      hasLoginValidationErrors(nextErrors) ||
      !onSubmit ||
      isSubmitting ||
      hasPendingSessionRemoval
    )
      return;
    onSubmit(credentials, { keepStation });
  }

  const brand = (
    <View style={styles.brandRow}>
      <BrandMark size={isWide ? 64 : 48} />
      <View style={styles.brandCopy}>
        <Text style={[styles.brandName, isWide && styles.brandNameOnPanel]}>MAÑAY</Text>
        <Text style={[styles.brandKind, isWide && styles.brandKindOnPanel]}>Gestión comercial de papa</Text>
      </View>
    </View>
  );

  return (
    <AppScreen edgeToEdge contentContainerStyle={styles.screen} testID="login-screen">
      <View style={[styles.shell, isWide ? styles.shellWide : styles.shellCompact, isWide ? { minHeight: height } : null]}>
        {isWide ? (
          <View style={styles.brandPanel}>
            <Image
              source={require("../../../../assets/figma/original/login/decoracion-superior.svg")}
              contentFit="contain"
              accessibilityElementsHidden
              style={styles.decorationTop}
            />
            <Image
              source={require("../../../../assets/figma/original/login/decoracion-inferior.svg")}
              contentFit="contain"
              accessibilityElementsHidden
              style={styles.decorationBottom}
            />
            <View style={styles.brandContent}>
              <View style={styles.brandBadge}>{brand}</View>
              <Text accessibilityLabel="MAÑAY. Gestión comercial de papa y tubérculos" accessibilityRole="header" style={styles.brandTitle}>
                Gestión comercial{"\n"}
                <Text style={styles.brandTitleAccent}>de papa y tubérculos</Text>
              </Text>
              <Text style={styles.brandDescription}>
                Registra el pesaje por saco, las compras, las ventas y los comprobantes del mercado desde un solo lugar.
              </Text>
              {/* Spec 031 (CL-31-14): translucent facts with a mint label, as the
                  user's image; they only say what the app really does. */}
              <View style={styles.facts}>
                <View style={styles.fact}>
                  <SymbolView fallback={null} name={{ android: "scale", ios: "scalemass", web: "scale" }} size={20} tintColor={color.live} />
                  <View style={styles.factCopy}>
                    <Text style={styles.factLabel}>PESAJE</Text>
                    <Text style={styles.factValue}>Por saco, con tara</Text>
                  </View>
                </View>
                <View style={styles.fact}>
                  <SymbolView fallback={null} name={{ android: "cloud_off", ios: "icloud.slash", web: "cloud_off" }} size={20} tintColor={color.live} />
                  <View style={styles.factCopy}>
                    <Text style={styles.factLabel}>SIN CONEXIÓN</Text>
                    <Text style={styles.factValue}>Sigue anotando</Text>
                  </View>
                </View>
              </View>
              <View style={styles.access}>
                <View style={styles.accessIcon}>
                  <SymbolView fallback={null} name={{ android: "badge", ios: "person.badge.key", web: "badge" }} size={18} tintColor={color.live} />
                </View>
                <View style={styles.factCopy}>
                  <Text style={styles.accessTitle}>Acceso por perfil asignado</Text>
                  <Text style={styles.accessText}>Mayorista y Encargado ven solo lo que su perfil permite.</Text>
                </View>
              </View>
            </View>
          </View>
        ) : null}

        <View style={[styles.formPanel, isWide ? styles.formPanelWide : styles.formPanelCompact]}>
          <View style={styles.form}>
            {isWide ? null : brand}
            <Text accessibilityRole="header" style={[styles.formTitle, isWide && styles.formTitleFirst]}>Iniciar sesión</Text>
            <Text style={styles.formDescription}>Entra con el usuario que te dio el Mayorista.</Text>

            {operators.length ? (
              <View style={styles.operators}>
                <Text accessibilityRole="header" style={styles.operatorsTitle}>Usuarios de esta tablet</Text>
                <View style={styles.operatorsGrid}>
                  {operators.map((operator) => {
                    const selected = operator.username === username;
                    return (
                      <Pressable
                        accessibilityHint="Llena el usuario. La contraseña se escribe."
                        accessibilityLabel={`${operator.username}, ${operatorRoleLabel(operator.role)}`}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        key={operator.username}
                        onPress={() => {
                          setUsername(operator.username);
                          setErrors((current) => ({ ...current, username: undefined }));
                        }}
                        style={[styles.operator, selected && styles.operatorSelected]}
                        testID={`operator-${operator.username}`}
                      >
                        <View style={[styles.operatorAvatar, operator.role === "wholesaler" && styles.operatorAvatarOwner]}>
                          <Text style={styles.operatorInitials}>{operatorInitials(operator.username)}</Text>
                        </View>
                        <View style={styles.operatorCopy}>
                          <Text numberOfLines={1} style={styles.operatorName}>{operator.username}</Text>
                          <Text numberOfLines={1} style={styles.operatorRole}>{operatorRoleLabel(operator.role)}</Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}

            <View style={styles.fields}>
              {errorMessage ? (
                <Text accessibilityLiveRegion="assertive" style={styles.loginErrorText}>{errorMessage}</Text>
              ) : null}
              <FormField
                appearance="login"
                autoCapitalize="none"
                autoComplete="username"
                autoCorrect={false}
                error={errors.username}
                label="Usuario"
                leadingIcon="badge"
                onBlur={() => {
                  setErrors((current) => ({ ...current, username: validateUsername(username) }));
                }}
                onChangeText={(value) => {
                  setUsername(value);
                  if (errors.username) setErrors((current) => ({ ...current, username: undefined }));
                }}
                placeholder="Tu usuario"
                returnKeyType="next"
                // Spec 035: «Siguiente» of the keyboard goes to the password.
                onSubmitEditing={() => passwordRef.current?.focus()}
                submitBehavior="submit"
                textContentType="username"
                value={username}
              />
              <FormField
                appearance="login"
                autoCapitalize="none"
                autoComplete="current-password"
                error={errors.password}
                label="Contraseña"
                labelAction={
                  <Pressable accessibilityRole="button" accessibilityState={{ expanded: forgotOpen }} onPress={() => setForgotOpen((current) => !current)} style={styles.forgotLink}>
                    <Text style={styles.forgot}>¿Olvidaste tu contraseña?</Text>
                  </Pressable>
                }
                leadingIcon="key"
                ref={passwordRef}
                onBlur={() => {
                  setErrors((current) => ({ ...current, password: validatePassword(password) }));
                }}
                onChangeText={(value) => {
                  setPassword(value);
                  if (errors.password) setErrors((current) => ({ ...current, password: undefined }));
                }}
                onSubmitEditing={handleSubmit}
                placeholder="Tu contraseña"
                returnKeyType="done"
                secureTextEntry={!showPassword}
                trailing={
                  <Pressable accessibilityLabel={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"} accessibilityRole="button" onPress={() => setShowPassword((current) => !current)} style={styles.eye}>
                    <SymbolView fallback={null} name={{ android: showPassword ? "visibility" : "visibility_off", ios: "eye", web: "visibility" }} size={22} tintColor={color.textSecondary} />
                  </Pressable>
                }
                textContentType="password"
                value={password}
              />
              {forgotOpen ? (
                <Text accessibilityLiveRegion="polite" style={styles.forgotHelp}>
                  Si eres Encargado, pide al Mayorista que la restablezca en Usuarios y reemplazos. Si eres Mayorista, comunícate con el soporte de MAÑAY: te dará una clave temporal.
                </Text>
              ) : null}
              <Pressable
                accessibilityHint="Tu usuario aparecerá en «Usuarios de esta tablet» la próxima vez."
                accessibilityLabel="Recordar mi usuario en esta tablet"
                accessibilityRole="checkbox"
                accessibilityState={{ checked: keepStation }}
                onPress={() => setKeepStation((current) => !current)}
                style={styles.keep}
                testID="keep-station"
              >
                <View style={[styles.checkbox, keepStation && styles.checkboxChecked]}>
                  {keepStation ? <Text style={styles.checkboxMark}>✓</Text> : null}
                </View>
                <Text style={styles.keepText}>Recordar mi usuario en esta tablet</Text>
              </Pressable>
            </View>
            <View style={styles.formActions}>
              {hasPendingSessionRemoval ? (
                <AppButton
                  appearance="login"
                  disabled={isClearingLocalSession || !onRetrySessionRemoval}
                  label={isClearingLocalSession ? "Retirando sesión…" : "Reintentar cierre"}
                  onPress={onRetrySessionRemoval}
                  tone="secondary"
                />
              ) : null}
              <AppButton
                appearance="login"
                disabled={!canSubmit}
                label={isSubmitting ? "Ingresando…" : "Iniciar sesión"}
                onPress={handleSubmit}
                trailingVisual={<SymbolView fallback={null} name={{ android: "login", ios: "arrow.right.square", web: "login" }} size={20} tintColor="#FFFFFF" />}
              />
              <Text style={styles.helpMessage}>¿No puedes entrar? Pide ayuda al Mayorista.</Text>
            </View>
          </View>
        </View>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1 },
  shell: { backgroundColor: color.surface, width: "100%" },
  shellWide: { flexDirection: "row" },
  shellCompact: { flexDirection: "column", flexGrow: 1 },
  brandPanel: { backgroundColor: color.brandDeep, overflow: "hidden", paddingBottom: 56, paddingHorizontal: 52, paddingTop: 96, position: "relative", width: "39%" },
  decorationTop: { height: 450, left: 255, position: "absolute", top: -148, width: 450 },
  decorationBottom: { bottom: -91, height: 350, left: -185, position: "absolute", width: 350 },
  brandContent: { maxWidth: 400 },
  // White tile so the greens of the MAÑAY logo read on the brand panel.
  brandBadge: { alignSelf: "flex-start", backgroundColor: color.surfaceRaised, borderRadius: radius.lg, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  brandRow: { alignItems: "center", flexDirection: "row", gap: spacing.md },
  brandCopy: { flexShrink: 1 },
  brandName: { color: color.brand, fontFamily: appFontFamily, fontSize: 20, fontWeight: "700", lineHeight: 24 },
  brandNameOnPanel: { fontSize: 18 },
  brandKind: { color: color.textSecondary, fontFamily: appFontFamily, fontSize: 13, lineHeight: 18 },
  brandKindOnPanel: { color: color.textSecondary },
  brandTitle: { color: color.textOnBrand, fontFamily: appFontFamily, fontSize: 34, fontWeight: "700", lineHeight: 40, marginTop: 24 },
  brandTitleAccent: { color: color.live },
  facts: { flexDirection: "row", gap: 12, marginTop: 28 },
  fact: { alignItems: "center", backgroundColor: "rgba(255,255,255,0.06)", borderColor: "rgba(52,211,153,0.28)", borderRadius: 12, borderWidth: 1, flex: 1, flexDirection: "row", gap: 10, paddingHorizontal: 12, paddingVertical: 12 },
  factCopy: { flexShrink: 1, gap: 2 },
  factLabel: { color: color.live, fontFamily: appFontFamily, fontSize: 11, fontWeight: "800", letterSpacing: 0.8 },
  factValue: { color: color.textOnBrand, fontFamily: appFontFamily, fontSize: 14, fontWeight: "700" },
  access: { alignItems: "center", backgroundColor: "rgba(255,255,255,0.06)", borderColor: "rgba(52,211,153,0.28)", borderRadius: 12, borderWidth: 1, flexDirection: "row", gap: 12, marginTop: 12, padding: 14 },
  accessIcon: { alignItems: "center", backgroundColor: "rgba(52,211,153,0.16)", borderRadius: 8, height: 36, justifyContent: "center", width: 36 },
  accessTitle: { color: color.textOnBrand, fontFamily: appFontFamily, fontSize: 15, fontWeight: "700" },
  accessText: { color: color.onDeepMuted, fontFamily: appFontFamily, fontSize: 13, lineHeight: 18 },
  brandDescription: { color: "#D1E4D9", fontFamily: appFontFamily, fontSize: 15, lineHeight: 23, marginTop: 16, maxWidth: 380 },
  formPanel: { alignItems: "center", justifyContent: "center" },
  formPanelWide: { flex: 1, paddingHorizontal: 40, paddingVertical: 16 },
  formPanelCompact: { flexGrow: 1, paddingHorizontal: 24, paddingVertical: 32 },
  // Spec 031 (RQ-31-01): the fields sit on the background, no card around them.
  // Spec 031 (CL-31-14): the form on a white card, as the user's image.
  form: { backgroundColor: color.surfaceRaised, borderColor: color.tintStrong, borderRadius: 20, borderWidth: 1, boxShadow: "0px 8px 24px rgba(15,23,42,0.08)", gap: 4, maxWidth: 480, padding: 28, width: "100%" },
  formTitleFirst: { marginTop: 0 },
  formTitle: { color: color.textPrimary, fontFamily: appFontFamily, fontSize: 28, fontWeight: "700", lineHeight: 34, marginTop: spacing.lg },
  formDescription: { color: color.textSecondary, fontFamily: appFontFamily, fontSize: 15, lineHeight: 21 },
  operators: { backgroundColor: "#F5F7FF", borderColor: color.tintStrong, borderRadius: 14, borderWidth: 1, gap: spacing.sm, marginTop: spacing.md, padding: 12 },
  operatorsTitle: { color: color.textSecondary, fontFamily: appFontFamily, fontSize: 13, fontWeight: "700", lineHeight: 18 },
  operatorsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  operator: {
    alignItems: "center",
    backgroundColor: color.surfaceRaised,
    borderColor: color.border,
    borderRadius: radius.sm,
    borderWidth: 1,
    flexBasis: "45%",
    flexDirection: "row",
    flexGrow: 1,
    gap: 10,
    maxWidth: "49%",
    minHeight: 52,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  operatorSelected: { backgroundColor: color.brandMuted, borderColor: color.brand },
  operatorAvatar: { alignItems: "center", backgroundColor: color.tintStrong, borderRadius: 999, height: 32, justifyContent: "center", width: 32 },
  operatorAvatarOwner: { backgroundColor: accent.emerald.pill },
  operatorInitials: { color: accent.emerald.pillInk, fontFamily: appFontFamily, fontSize: 13, fontWeight: "700" },
  operatorCopy: { flex: 1 },
  operatorName: { color: color.textPrimary, fontFamily: appFontFamily, fontSize: 15, fontWeight: "700", lineHeight: 19 },
  operatorRole: { color: color.textSecondary, fontFamily: appFontFamily, fontSize: 13, lineHeight: 17 },
  fields: { gap: 10, marginTop: spacing.md },
  loginErrorText: { color: color.danger, ...typography.bodySmall, fontWeight: "600" },
  forgot: { color: color.mintInk, fontFamily: appFontFamily, fontSize: 13, fontWeight: "700" },
  forgotLink: { justifyContent: "center", minHeight: touchTarget },
  forgotHelp: { color: color.textSecondary, fontFamily: appFontFamily, fontSize: 13, lineHeight: 18 },
  eye: { alignItems: "center", height: touchTarget, justifyContent: "center", width: touchTarget },
  keep: { alignItems: "center", flexDirection: "row", gap: 10, minHeight: 48 },
  checkbox: { alignItems: "center", backgroundColor: color.surfaceRaised, borderColor: "#94A3B8", borderRadius: 4, borderWidth: 2, height: 22, justifyContent: "center", width: 22 },
  checkboxChecked: { backgroundColor: color.vividLine, borderColor: color.vividLine },
  checkboxMark: { color: color.textOnBrand, fontSize: 14, fontWeight: "800", lineHeight: 17 },
  keepText: { color: color.textPrimary, flexShrink: 1, fontFamily: appFontFamily, fontSize: 15, fontWeight: "600", lineHeight: 20 },
  formActions: { gap: spacing.md, marginTop: spacing.sm },
  helpMessage: { color: color.textSecondary, fontFamily: appFontFamily, fontSize: 13, lineHeight: 18, textAlign: "center" },
});
