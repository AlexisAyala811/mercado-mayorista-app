import { accent, band, color, seriesColors } from '@/ui/tokens';
import { reportVisual } from '@/ui/report-tokens';

// Spec 011: the tablet is used mostly under direct sunlight, so every text
// pair meets WCAG AA (4.5:1) and amounts, balances and states meet AAA (7:1).
function luminance(hex: string) {
  const channels = [1, 3, 5].map((start) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

export function contrast(foreground: string, background: string) {
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (light! + 0.05) / (dark! + 0.05);
}

describe('MAÑAY contrast', () => {
  it('computes the WCAG ratio of known pairs', () => {
    expect(contrast('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrast('#FFFFFF', '#FFFFFF')).toBeCloseTo(1, 5);
  });

  it.each([
    ['primary text on the canvas', color.textPrimary, color.surface],
    ['primary text on cards', color.textPrimary, color.surfaceRaised],
    ['brand text on cards', color.brand, color.surfaceRaised],
    ['text on the brand colour', color.textOnBrand, color.brand],
    ['light brand text on the brand colour', color.brandMuted, color.brand],
    ['paid state', color.success, color.successMuted],
    ['debt state', color.danger, color.dangerMuted],
    ['report values', reportVisual.value, reportVisual.surface],
    // Spec 031 (CL-31-01): text also sits on the alternate band of a table, and
    // figures take the colour of their state on the canvas.
    ['primary text on the alternate band', color.textPrimary, band],
    ['paid figure on the canvas', color.success, color.surface],
    ['owed figure on the canvas', color.danger, color.surface],
  ])('keeps %s at AAA', (_pair, foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(7);
  });

  it.each([
    ['secondary text on the canvas', color.textSecondary, color.surface],
    ['secondary text on cards', color.textSecondary, color.surfaceRaised],
    ['brand text on its muted tint', color.brand, color.brandMuted],
    ['warning state', color.warning, color.warningMuted],
    ['report titles', reportVisual.title, reportVisual.surface],
    ['report details', reportVisual.secondary, reportVisual.surface],
    ['secondary text on the alternate band', color.textSecondary, band],
    ['pending figure on the canvas', color.warning, color.surface],
    // Spec 031 (CL-31-13): text on the live colours.
    ['mint action text on mint', color.mintInk, color.mint],
    ['mint text on the strong mint band', color.mintInk, color.mintStrong],
    ['primary text on lavender', color.textPrimary, color.tint],
    ['secondary text on the lavender cells', color.textSecondary, color.tintStrong],
    ['white digits on the dark number box', '#FFFFFF', color.brandDeep],
    // Spec 031 (CL-31-14): text on the dark green headers and login panel.
    ['mint «En línea» on the dark header', color.live, color.brandDeep],
    ['muted text on the dark header', color.onDeepMuted, color.brandDeep],
    ['pending notice on the dark header', color.onDeepPending, color.brandDeep],
    ['failed notice on the dark header', color.onDeepWarning, color.brandDeep],
    ['forgot link on white', color.mintInk, color.surfaceRaised],
    // Spec 031 (CL-31-20): the phrase in the middle of the Anote band.
    ['phrase on the purchase band', color.onDeepMuted, color.brand],
    ['phrase on the sale band', color.onDeepMuted, color.sale],
  ])('keeps %s at AA', (_pair, foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
  });

  // Spec 011 (RQ-ST10): accent families taken from the Stitch mockups.
  it.each(Object.entries(accent))('keeps the %s accent readable on its tint, its pill and white', (_name, family) => {
    expect(contrast(family.ink, family.tint)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(family.ink, '#FFFFFF')).toBeGreaterThanOrEqual(4.5);
    expect(contrast(family.pillInk, family.pill)).toBeGreaterThanOrEqual(4.5);
  });

  // Spec 030 (H01): chart series are graphics (3:1 on white) and two series
  // never look alike (at least 60 apart in RGB).
  it('keeps chart series visible and apart from each other', () => {
    const rgb = (hex: string) => [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));
    for (const shade of seriesColors) expect(contrast(shade, '#FFFFFF')).toBeGreaterThanOrEqual(3);
    seriesColors.forEach((first, index) => {
      for (const second of seriesColors.slice(index + 1)) {
        const [a, b] = [rgb(first), rgb(second)];
        expect(Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!)).toBeGreaterThanOrEqual(60);
      }
    });
  });
});

// The app compiles with Jest types only, as in the architecture test.
type Sources = { readdirSync(dir: string, options: { recursive: true }): string[]; readFileSync(file: string, encoding: 'utf8'): string };
declare const __dirname: string;

// Spec 035: the greys of the mockups that fell under AA on the tinted surfaces
// were darkened; the old ones must not come back as text colours.
describe('secondary greys used outside the tokens', () => {
  const surfaces = ['#FFFFFF', '#F8F9FF', '#F1F5F9', '#E2E8F0', '#E5EEFF', '#EFF4FF', '#FEF2F2', '#D1FAE5', '#EEF2FF'];
  it.each(['#556275', '#59605B', '#5B5E66'])('keeps %s at AA on every tinted surface', (grey) => {
    for (const surface of surfaces) expect(contrast(grey, surface)).toBeGreaterThanOrEqual(4.5);
  });

  it('leaves no text in the greys that were too light', () => {
    const fs = jest.requireActual<Sources>('fs');
    const root = `${__dirname}/../../src`;
    const offenders = fs.readdirSync(root, { recursive: true })
      .filter((name) => name.endsWith('.ts') || name.endsWith('.tsx'))
      .filter((name) => /(?<![A-Za-z])color: ?'#(94A3B8|727974|74777F|64748B)'|placeholderTextColor="#(94A3B8|727974|74777F|64748B)"/i.test(fs.readFileSync(`${root}/${name}`, 'utf8')));
    expect(offenders).toEqual([]);
  });
});
