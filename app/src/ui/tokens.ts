// MAÑAY: light theme only, chosen for high contrast under direct sunlight.
// Spec 030 (CL-30-01): the «Chacra» palette of the potato trade (leaf green,
// jute of the sack, paper cream) replaces the Tailwind colours of the Stitch
// mockups. Text pairs are checked against WCAG in tests/ui/contrast.test.ts.
export const color = {
  brand: '#1F3A2F',
  brandMuted: '#E7EDE2',
  surface: '#F6F2E9',
  surfaceRaised: '#FFFDF8',
  textPrimary: '#1C1A17',
  textSecondary: '#5B544A',
  textOnBrand: '#FFFFFF',
  border: '#D6CCBA',
  danger: '#8E2117',
  dangerMuted: '#FBEDEA',
  dangerAccent: '#C0392B',
  success: '#24553A',
  successMuted: '#EEF4EC',
  successAccent: '#3F8A52',
  warning: '#7A4F00',
  warningMuted: '#FBF3E2',
  jute: '#8A5426',
} as const;

// Families used by screens for states and highlights. Spec 030 (CL-30-01):
// each colour means one thing. emerald is «paid», amber «pending», rose
// «overdue or void», indigo and purple the jute accent, and sky, teal and
// slate the neutral brand. ink on tint and pillInk on pill meet WCAG AA.
const leaf = { tint: '#F1F0EA', line: '#D6CCBA', ink: '#1F3A2F', pill: '#E7EDE2', pillInk: '#1F3A2F' };
const jute = { tint: '#F7EEE4', line: '#E3C9A8', ink: '#8A5426', pill: '#F0E0CC', pillInk: '#6E421C' };
export const accent = {
  emerald: { tint: '#EEF4EC', line: '#C9DCC8', ink: '#2F6B3F', pill: '#DDEBDB', pillInk: '#24553A' },
  amber: { tint: '#FBF3E2', line: '#EBD3A6', ink: '#7A4F00', pill: '#F4E4C1', pillInk: '#6E4700' },
  sky: leaf,
  indigo: jute,
  rose: { tint: '#FBEDEA', line: '#EFC4BD', ink: '#A1261B', pill: '#F6DAD5', pillInk: '#86200F' },
  teal: leaf,
  purple: jute,
  slate: { tint: '#FAF7F0', line: '#E4DCCD', ink: '#3D372F', pill: '#ECE5D8', pillInk: '#2E2A24' },
} as const;
export type AccentName = keyof typeof accent;

// Spec 030 (CL-30-01): one thin warm border and a barely visible shadow.
export const card = {
  borderColor: '#E4DCCD',
  borderWidth: 1,
  boxShadow: '0px 1px 2px rgba(28,26,23,0.06)',
} as const;

// Spec 031 (CL-31-01): information is grouped with thin rules, alternate
// bands and aligned columns, never with boxes. A border is kept only for what
// is touched or typed (buttons, fields, sack cells, floating sheets).
export const rule = { color: '#DDD3C2', width: 1, strong: '#1C1A17' } as const;
export const band = '#EFE9DE';
// Spec 031 (CL-31-03): figures (soles, kilos, dates) use their own family with
// a plain zero and fixed-width digits. Until the user picks one on the tablet
// they keep Atkinson Hyperlegible with tabular digits.
export const figureFontFamily = 'Atkinson Hyperlegible';

// Spec 030 (H01): colours of chart series (varieties, providers). Each one
// reaches 3:1 against white as a graphic and stays apart from the others, so
// two varieties never share a shade. Checked in tests/ui/contrast.test.ts.
export const seriesColors = ['#1F3A2F', '#C2410C', '#0E7490', '#9A7B00', '#8B3A62', '#5B7F1A'] as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 8,
  lg: 8,
  xl: 24,
} as const;

export const layout = {
  tabletMinWidth: 768,
  contentMaxWidth: 1280,
  formMaxWidth: 480,
} as const;

export const typography = {
  eyebrow: { fontSize: 15, lineHeight: 20, fontWeight: '600' as const },
  title: { fontSize: 34, lineHeight: 42, fontWeight: '700' as const },
  body: { fontSize: 18, lineHeight: 27, fontWeight: '400' as const },
  bodySmall: { fontSize: 16, lineHeight: 24, fontWeight: '400' as const },
} as const;
