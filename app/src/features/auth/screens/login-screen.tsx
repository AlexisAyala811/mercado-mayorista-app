import { useState } from "react";
import { Image } from "expo-image";
import { SymbolView } from "@/ui/components/symbol";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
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
import { accent, color, radius, spacing, typography } from "@/ui/tokens";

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

// Login of the Stitch mockup (spec 011, RQ-ST12): brand panel on the left and
// a floating card with the quick operator selection, the two fields and
// «Mantener estación activa». The scale and the terminal id of the mockup are
// left out (CL-ST12); the password is always typed.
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

  return (
    <AppScreen
      edgeToEdge
      contentContainerStyle={styles.screen}
      testID="login-screen"
    >
      <View
        style={[
          styles.shell,
          isWide ? styles.shellWide : styles.shellCompact,
          isWide ? { minHeight: height } : null,
        ]}
      >
        <View
          style={[
            styles.brandPanel,
            isWide ? styles.brandPanelWide : styles.brandPanelCompact,
          ]}
        >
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
            <View style={styles.brandRow}>
              <View style={styles.brandBadge}>
                <BrandMark size={isWide ? 64 : 48} />
              </View>
              <View>
                <Text style={styles.brandName}>MAÑAY</Text>
                <Text style={styles.brandKind}>Centro de acopio</Text>
              </View>
            </View>
            {isWide ? (
            <>
            <Text
              accessibilityLabel="MAÑAY. Gestión comercial de papa y tubérculos"
              accessibilityRole="header"
              style={[styles.brandTitle, !isWide && styles.brandTitleCompact]}
            >
              Gestión comercial{"\n"}
              <Text style={styles.brandTitleAccent}>de papa y tubérculos</Text>
            </Text>
            <Text
              style={[
                styles.brandDescription,
                !isWide && styles.brandDescriptionCompact,
              ]}
            >
              Registra el pesaje por saco, las compras, las ventas y los
              comprobantes del mercado desde un solo lugar.
            </Text>
            </>
            ) : null}
          </View>

        </View>

        <View
          style={[
            styles.formPanel,
            isWide ? styles.formPanelWide : styles.formPanelCompact,
          ]}
        >
          <View style={[styles.formCard, !isWide && styles.formCardCompact]}>
            <Text accessibilityRole="header" style={styles.formTitle}>
              Iniciar sesión
            </Text>
            <Text style={styles.formDescription}>
              Ingresa con tu usuario asignado para registrar compras y ventas.
            </Text>

            {operators.length ? (
              <View style={styles.operators}>
                <View style={styles.operatorsHeader}>
                  <Text accessibilityRole="header" style={styles.operatorsTitle}>
                    Selección rápida de operador:
                  </Text>
                  <Text style={styles.operatorsHint}>Tocar para autollenar</Text>
                </View>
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
                <View
                  accessibilityLiveRegion="assertive"
                  style={styles.loginError}
                >
                  <Text style={styles.loginErrorText}>{errorMessage}</Text>
                </View>
              ) : null}
              <FormField
                appearance="login"
                autoCapitalize="none"
                autoComplete="username"
                autoCorrect={false}
                error={errors.username}
                label="Usuario de terminal"
                leadingIcon="badge"
                onBlur={() => {
                  setErrors((current) => ({
                    ...current,
                    username: validateUsername(username),
                  }));
                }}
                onChangeText={(value) => {
                  setUsername(value);
                  if (errors.username)
                    setErrors((current) => ({
                      ...current,
                      username: undefined,
                    }));
                }}
                placeholder="Tu usuario asignado"
                returnKeyType="next"
                textContentType="username"
                value={username}
              />
              <FormField
                appearance="login"
                autoCapitalize="none"
                autoComplete="current-password"
                error={errors.password}
                label="Contraseña de acceso"
                labelAction={
                  <Pressable accessibilityRole="button" accessibilityState={{ expanded: forgotOpen }} hitSlop={8} onPress={() => setForgotOpen((current) => !current)}>
                    <Text style={styles.forgot}>¿Olvidó su clave?</Text>
                  </Pressable>
                }
                leadingIcon="key"
                onBlur={() => {
                  setErrors((current) => ({
                    ...current,
                    password: validatePassword(password),
                  }));
                }}
                onChangeText={(value) => {
                  setPassword(value);
                  if (errors.password)
                    setErrors((current) => ({
                      ...current,
                      password: undefined,
                    }));
                }}
                onSubmitEditing={handleSubmit}
                placeholder="Tu contraseña"
                returnKeyType="done"
                secureTextEntry={!showPassword}
                trailing={
                  <Pressable accessibilityLabel={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"} accessibilityRole="button" onPress={() => setShowPassword((current) => !current)} style={styles.eye}>
                    <SymbolView fallback={null} name={{ android: showPassword ? "visibility" : "visibility_off", ios: "eye", web: "visibility" }} size={22} tintColor="#6B6358" />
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
                accessibilityHint="Recuerda tu usuario en la selección rápida de esta tablet."
                accessibilityLabel="Mantener estación activa"
                accessibilityRole="checkbox"
                accessibilityState={{ checked: keepStation }}
                onPress={() => setKeepStation((current) => !current)}
                style={styles.keep}
                testID="keep-station"
              >
                <View style={[styles.checkbox, keepStation && styles.checkboxChecked]}>
                  {keepStation ? <Text style={styles.checkboxMark}>✓</Text> : null}
                </View>
                <Text style={styles.keepText}>Mantener estación activa</Text>
              </Pressable>
            </View>
            <View style={styles.formActions}>
              {hasPendingSessionRemoval ? (
                <AppButton
                  appearance="login"
                  disabled={isClearingLocalSession || !onRetrySessionRemoval}
                  label={
                    isClearingLocalSession
                      ? "Retirando sesión…"
                      : "Reintentar cierre"
                  }
                  onPress={onRetrySessionRemoval}
                  tone="secondary"
                />
              ) : null}
              <AppButton
                appearance="login"
                disabled={!canSubmit}
                displayLabel={isSubmitting ? "Ingresando…" : "Iniciar sesión en MAÑAY"}
                label={isSubmitting ? "Ingresando…" : "Iniciar sesión"}
                onPress={handleSubmit}
                trailingVisual={<SymbolView fallback={null} name={{ android: "login", ios: "arrow.right.square", web: "login" }} size={20} tintColor="#FFFFFF" />}
              />
              <View style={styles.securityRow}>
                <SymbolView fallback={null} name={{ android: "verified_user", ios: "checkmark.shield", web: "verified_user" }} size={15} tintColor={accent.emerald.ink} />
                <Text style={styles.securityMessage}>
                  Conexión segura • Sincronización con el servidor
                </Text>
              </View>
              <View style={styles.divider} />
              <Text style={styles.helpMessage}>
                ¿No puedes ingresar? Comunícate con el Mayorista.
              </Text>
            </View>
          </View>
        </View>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1 },
  facts: { flexDirection: "row", gap: 10, marginTop: 24 },
  fact: { alignItems: "center", backgroundColor: "rgba(27,59,44,0.7)", borderColor: "rgba(16,185,129,0.2)", borderRadius: 12, borderWidth: 1, flex: 1, flexDirection: "row", gap: 10, padding: 10 },
  factIcon: { alignItems: "center", backgroundColor: "rgba(16,185,129,0.15)", borderRadius: 8, height: 32, justifyContent: "center", width: 32 },
  factCopy: { flex: 1, minWidth: 0 },
  factLabel: { color: "#E0B07A", fontFamily: appFontFamily, fontWeight: "700", fontSize: 10, lineHeight: 14 },
  factValue: { color: "#FFFFFF", fontFamily: appFontFamily, fontWeight: "700", fontSize: 13, lineHeight: 18 },
  cardTop: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  stationId: { backgroundColor: "#EFE9DD", borderRadius: 6, color: "#6B6358", fontFamily: "monospace", fontSize: 11, paddingHorizontal: 8, paddingVertical: 3 },
  forgot: { color: accent.emerald.ink, fontFamily: appFontFamily, fontWeight: "700", fontSize: 13 },
  forgotHelp: { color: color.textSecondary, fontFamily: appFontFamily, fontSize: 13, lineHeight: 18 },
  eye: { alignItems: "center", height: 44, justifyContent: "center", width: 44 },
  securityRow: { alignItems: "center", flexDirection: "row", gap: 6, justifyContent: "center", marginTop: 10 },
  shell: { width: "100%", backgroundColor: color.surface },
  shellWide: { flexDirection: "row" },
  shellCompact: { flexDirection: "column" },
  brandPanel: {
    backgroundColor: color.brand,
    overflow: "hidden",
    position: "relative",
  },
  brandPanelWide: {
    width: "39%",
    paddingHorizontal: 52,
    paddingTop: 96,
    paddingBottom: 56,
  },
  brandPanelCompact: { padding: 24 },
  decorationTop: {
    position: "absolute",
    left: 255,
    top: -148,
    width: 450,
    height: 450,
  },
  decorationBottom: {
    position: "absolute",
    left: -185,
    bottom: -91,
    width: 350,
    height: 350,
  },
  brandContent: { maxWidth: 400 },
  brandRow: { alignItems: "center", flexDirection: "row", gap: spacing.md },
  // White tile so the greens of the MAÑAY logo read on the brand panel.
  brandBadge: {
    backgroundColor: color.surfaceRaised,
    borderRadius: radius.lg,
    padding: spacing.sm,
  },
  brandName: {
    color: "#E0B07A",
    fontFamily: appFontFamily, fontWeight: "700",
    fontSize: 15,
    lineHeight: 20,
  },
  brandKind: {
    color: "#C4DBCD",
    fontFamily: appFontFamily, fontWeight: "700",
    fontSize: 13,
    lineHeight: 18,
  },
  brandTitle: {
    color: color.textOnBrand,
    fontFamily: appFontFamily, fontWeight: "700",
    fontSize: 34,
    lineHeight: 40,
    marginTop: 24,
  },
  brandTitleCompact: { fontSize: 26, lineHeight: 32, marginTop: 16 },
  brandTitleAccent: { color: "#E0B07A" },
  brandDescription: {
    color: "#D1E4D9",
    fontFamily: appFontFamily,
    fontSize: 15,
    lineHeight: 23,
    maxWidth: 380,
    marginTop: 16,
  },
  brandDescriptionCompact: { fontSize: 16, lineHeight: 24, marginTop: 12 },
  roleNotice: {
    backgroundColor: "rgba(27,59,44,0.7)",
    borderColor: "rgba(16,185,129,0.2)",
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.md,
    marginTop: 24,
    maxWidth: 400,
    padding: spacing.md,
  },
  roleNoticeCompact: { marginTop: 20 },
  roleIcon: {
    alignItems: "center",
    backgroundColor: "rgba(16,185,129,0.15)",
    borderRadius: radius.sm,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  roleCopy: { flex: 1, gap: 4 },
  roleTitle: {
    color: color.textOnBrand,
    fontFamily: appFontFamily, fontWeight: "700",
    fontSize: 16,
    lineHeight: 20,
  },
  roleDescription: {
    color: "#C4DBCD",
    fontFamily: appFontFamily,
    fontSize: 14,
    lineHeight: 21,
  },
  formPanel: { alignItems: "center", justifyContent: "center" },
  formPanelWide: { flex: 1, paddingHorizontal: 40, paddingVertical: 16 },
  formPanelCompact: { padding: 24 },
  formCard: {
    width: 440,
    backgroundColor: color.surfaceRaised,
    borderColor: "#E4DCCD",
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 32,
    paddingVertical: 24,
    boxShadow: "0px 16px 50px rgba(10,35,24,0.12)",
  },
  formCardCompact: { width: "100%", maxWidth: 440, padding: 24 },
  securePill: {
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: accent.emerald.tint,
    borderColor: accent.emerald.line,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  securePillText: {
    color: accent.emerald.pillInk,
    fontFamily: appFontFamily, fontWeight: "700",
    fontSize: 13,
    lineHeight: 18,
  },
  formTitle: {
    color: "#0C2317",
    fontFamily: appFontFamily, fontWeight: "700",
    fontSize: 26,
    lineHeight: 32,
  },
  formDescription: {
    color: color.textSecondary,
    fontFamily: appFontFamily,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
  },
  operators: {
    backgroundColor: "#FAF7F0",
    borderColor: "#E4DCCD",
    borderRadius: radius.md,
    borderWidth: 1,
    gap: spacing.sm,
    marginTop: 12,
    padding: 10,
  },
  operatorsHeader: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
    justifyContent: "space-between",
  },
  operatorsTitle: {
    color: color.textSecondary,
    fontFamily: appFontFamily, fontWeight: "700",
    fontSize: 12,
    lineHeight: 16,
  },
  operatorsHint: {
    color: color.textSecondary,
    fontFamily: appFontFamily,
    fontSize: 12,
    lineHeight: 16,
  },
  operatorsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  operator: {
    alignItems: "center",
    backgroundColor: color.surfaceRaised,
    borderColor: "#E4DCCD",
    borderRadius: radius.sm,
    borderWidth: 1,
    flexBasis: "45%",
    flexDirection: "row",
    flexGrow: 1,
    maxWidth: "49%",
    gap: 10,
    minHeight: 52,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  operatorSelected: { backgroundColor: accent.emerald.tint, borderColor: color.successAccent },
  operatorAvatar: {
    alignItems: "center",
    backgroundColor: "#E4DCCD",
    borderRadius: 999,
    height: 32,
    justifyContent: "center",
    width: 32,
  },
  operatorAvatarOwner: { backgroundColor: accent.emerald.pill },
  operatorInitials: {
    color: accent.emerald.pillInk,
    fontFamily: appFontFamily, fontWeight: "700",
    fontSize: 13,
  },
  operatorCopy: { flex: 1 },
  operatorName: {
    color: "#2E2A24",
    fontFamily: appFontFamily, fontWeight: "700",
    fontSize: 15,
    lineHeight: 19,
  },
  operatorRole: {
    color: color.textSecondary,
    fontFamily: appFontFamily,
    fontSize: 13,
    lineHeight: 17,
  },
  fields: { marginTop: 12, gap: 10 },
  keep: { alignItems: "center", flexDirection: "row", gap: 10, minHeight: 40 },
  checkbox: {
    alignItems: "center",
    backgroundColor: color.surfaceRaised,
    borderColor: "#9A9184",
    borderRadius: 4,
    borderWidth: 2,
    height: 20,
    justifyContent: "center",
    width: 20,
  },
  checkboxChecked: { backgroundColor: accent.emerald.ink, borderColor: accent.emerald.ink },
  checkboxMark: { color: color.textOnBrand, fontSize: 13, fontWeight: "800", lineHeight: 16 },
  keepText: {
    color: color.textSecondary,
    fontFamily: appFontFamily, fontWeight: "700",
    fontSize: 15,
    lineHeight: 20,
  },
  formActions: { marginTop: 6 },
  loginError: {
    backgroundColor: color.dangerMuted,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  loginErrorText: {
    color: color.danger,
    ...typography.bodySmall,
    fontWeight: "600",
  },
  securityMessage: {
    color: color.textSecondary,
    fontFamily: appFontFamily,
    fontSize: 13,
    lineHeight: 17,
    textAlign: "center",
  },
  divider: { backgroundColor: "#EFE9DD", height: 1, marginTop: 12 },
  helpMessage: {
    color: color.textSecondary,
    fontFamily: appFontFamily,
    fontSize: 13,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 10,
  },
});
