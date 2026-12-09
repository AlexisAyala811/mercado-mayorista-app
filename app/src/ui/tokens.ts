// MAÑAY: light theme only, chosen for high contrast under direct sunlight.
// Spec 031 (CL-31-06, 5 December 2026): the colours come from the user's menu
// image (cool grey-blue canvas, white surfaces, slate text, dark leaf green and
// rose for what is owed), replacing the «Chacra» palette of spec 030. Text
// pairs are checked against WCAG in tests/ui/contrast.test.ts.
export const color = {
  brand: '#16302B',
  // Spec 031 (CL-31-13): what is chosen or highlighted is mint, alive.
  brandMuted: '#D1FAE5',
  surface: '#F8FAFC',
  surfaceRaised: '#FFFFFF',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textOnBrand: '#FFFFFF',
  border: '#CBD5E1',
  danger: '#9F1239',
  dangerMuted: '#FFF1F2',
  dangerAccent: '#E11D48',
  success: '#065F46',
  successMuted: '#F0FDF4',
  successAccent: '#10B981',
  warning: '#92400E',
  warningMuted: '#FFFBEB',
  jute: '#334155',
  // Spec 031 (CL-31-09): bright green means a live state only («En línea»),
  // never decoration. brandDeep is the dark green of the menu header and the
  // login panel. sale is the colour of the Venta mode in Anote, so a sale is
  // never mistaken for a purchase; saleMuted is its light band.
  live: '#34D399',
  brandDeep: '#0F2E22',
  sale: '#1E3A8A',
  saleMuted: '#EFF6FF',
  // Spec 031 (CL-31-13): the two live colours of the image of the user. Mint
  // for secondary actions and what is chosen (text mintInk on it); lavender
  // for panels, alternate bands and the sack cells.
  mint: '#D1FAE5',
  mintStrong: '#A7F3D0',
  mintLine: '#6EE7B7',
  mintInk: '#065F46',
  vividLine: '#059669',
  tint: '#EEF2FF',
  tintStrong: '#E0E7FF',
  tintLine: '#C7D2FE',
  // Spec 031 (CL-31-14): text on the dark green of the headers.
  onDeepMuted: '#C7E6D8',
  onDeepPending: '#FCD34D',
  onDeepWarning: '#FDA4AF',
} as const;

// Families used by screens for states and highlights. Spec 030 (CL-30-01):
// each colour means one thing. emerald is «paid», amber «pending», rose
// «overdue or void», indigo and purple the jute accent, and sky, teal and
// slate the neutral brand. ink on tint and pillInk on pill meet WCAG AA.
// Spec 031 (CL-31-13): the neutral families turn live: leaf is mint, jute indigo.
const leaf = { tint: '#ECFDF5', line: '#6EE7B7', ink: '#065F46', pill: '#D1FAE5', pillInk: '#065F46' };
const jute = { tint: '#EEF2FF', line: '#C7D2FE', ink: '#3730A3', pill: '#E0E7FF', pillInk: '#312E81' };
export const accent = {
  emerald: { tint: '#ECFDF5', line: '#6EE7B7', ink: '#047857', pill: '#D1FAE5', pillInk: '#065F46' },
  amber: { tint: '#FFFBEB', line: '#FDE68A', ink: '#92400E', pill: '#FEF3C7', pillInk: '#78350F' },
  sky: leaf,
  indigo: jute,
  rose: { tint: '#FFF1F2', line: '#FECDD3', ink: '#BE123C', pill: '#FFE4E6', pillInk: '#9F1239' },
  teal: leaf,
  purple: jute,
  slate: { tint: '#F8FAFC', line: '#E2E8F0', ink: '#334155', pill: '#E2E8F0', pillInk: '#1E293B' },
} as const;
export type AccentName = keyof typeof accent;

// Spec 030 (CL-30-01), recoloured by CL-31-06: one thin border and a barely visible shadow.
export const card = {
  borderColor: '#E0E7FF',
  borderWidth: 1,
  boxShadow: '0px 1px 2px rgba(15,23,42,0.06)',
} as const;

// Spec 031 (CL-31-01): information is grouped with thin rules, alternate
// bands and aligned columns, never with boxes. A border is kept only for what
// is touched or typed (buttons, fields, sack cells, floating sheets).
export const rule = { color: '#E2E8F0', width: 1, strong: '#0F172A' } as const;
// Spec 031 (CL-31-13): the alternate band is lavender.
export const band = '#EEF2FF';
// Spec 031 (CL-31-03): figures (soles, kilos, dates) use their own family with
// a plain zero and fixed-width digits. The user chose IBM Plex Sans after
// comparing it with Public Sans on the tablet on 3 December 2026.
export const figureFontFamily = 'IBM Plex Sans';

// Spec 030 (H01): colours of chart series (varieties, providers). Each one
// reaches 3:1 against white as a graphic and stays apart from the others, so
// two varieties never share a shade. Checked in tests/ui/contrast.test.ts.
export const seriesColors = ['#16302B', '#C2410C', '#0E7490', '#9A7B00', '#8B3A62', '#5B7F1A'] as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

// Spec 011 (CL-FM07, CL-ST37): every control the operator touches has a
// touch area of at least 48 × 48 px, for use under direct sunlight.
export const touchTarget = 48;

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
