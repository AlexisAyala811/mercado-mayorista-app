import { touchTarget } from '@/ui/tokens';

// The app compiles with Jest types only (no Node globals in React Native code),
// so the two Node modules this test reads are typed here.
type FileSystem = {
  readdirSync(dir: string): string[];
  readFileSync(file: string, encoding: 'utf8'): string;
  statSync(file: string): { isDirectory(): boolean };
};
type PathModule = { join(...parts: string[]): string; relative(from: string, to: string): string };
declare const __dirname: string;
const { readdirSync, readFileSync, statSync } = jest.requireActual<FileSystem>('fs');
const path = jest.requireActual<PathModule>('path');

// Spec 011 (RQ-ST15–RQ-ST18, T1199): no style applied to a touchable element
// may be smaller than 48 px unless its touch area is extended with
// hitSlop={touchSlop(…)}. Values written with the touchTarget token count as 48.
// SheetInput is the text field of the purchase and sale sheets (a TextInput).
const touchable = /^(Pressable|TouchableOpacity|TouchableHighlight|TouchableWithoutFeedback|TextInput|SheetInput|Switch)$/;
const sourceRoot = path.join(__dirname, '..', '..', 'src');

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name: string) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return sourceFiles(full);
    return name.endsWith('.tsx') ? [full] : [];
  });
}

function size(body: string, property: string) {
  const match = body.match(new RegExp(`(?:^|[\\s,{])${property}\\s*:\\s*(\\d+)\\b`));
  return match ? Number(match[1]) : undefined;
}

// The opening tag that contains `index`, read until its closing ">" at depth 0.
function openingTag(source: string, index: number) {
  // A component tag starts with "<" and a capital letter; this skips the "<"
  // of comparisons written inside props (`index + 1 < slots.length`).
  let start = source.lastIndexOf('<', index);
  while (start > 0 && !/[A-Z]/.test(source[start + 1] ?? '')) start = source.lastIndexOf('<', start - 1);
  let depth = 0;
  for (let i = start; i < source.length; i++) {
    const char = source[i];
    if (char === '{') depth++;
    else if (char === '}') depth--;
    else if (char === '>' && depth === 0 && source[i - 1] !== '=') return source.slice(start, i + 1);
  }
  return source.slice(start);
}

function findViolations() {
  const violations: string[] = [];
  for (const file of sourceFiles(sourceRoot)) {
    const source = readFileSync(file, 'utf8');
    const sheets = [...source.matchAll(/const\s+(\w+)\s*=\s*StyleSheet\.create\(/g)].map((m) => m[1]!);
    for (const sheet of sheets) {
      const start = source.indexOf(`${sheet} = StyleSheet.create(`);
      for (const style of source.slice(start).matchAll(/\b(\w+)\s*:\s*\{([^{}]*)\}/g)) {
        const [, key, body] = style as unknown as [string, string, string];
        const height = size(body, 'minHeight') ?? size(body, 'height');
        const width = size(body, 'width');
        const small = (height !== undefined && height < touchTarget) || (width !== undefined && height !== undefined && width < touchTarget);
        if (!small) continue;
        for (const use of source.matchAll(new RegExp(`\\b${sheet}\\.${key}\\b`, 'g'))) {
          const tag = openingTag(source, use.index!);
          const name = tag.match(/^<([A-Z]\w*)/)?.[1];
          if (!name || !touchable.test(name)) continue;
          if (/hitSlop=\{touchSlop\(/.test(tag)) continue;
          const line = source.slice(0, use.index).split('\n').length;
          violations.push(`${path.relative(sourceRoot, file).replace(/\\/g, '/')}:${line} ${sheet}.${key} (${height ?? '-'} × ${width ?? '-'}) en <${name}>`);
        }
      }
    }
  }
  return [...new Set(violations)].sort();
}

describe('objetivos táctiles de 48 px', () => {
  it('no hay controles tocables de menos de 48 px', () => {
    expect(findViolations()).toEqual([]);
  });
});
