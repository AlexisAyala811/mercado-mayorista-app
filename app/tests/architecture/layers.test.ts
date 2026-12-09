// Architecture test of the app (ADR-08). It reads the imports of `src/` and
// fails when a change breaks the dependency rules of
// docs/02-arquitectura-software/enfoque-arquitectonico.md:
//   domain  <- services <- features <- app (routes)
// The domain knows nothing of React Native, Expo, HTTP or any other layer; the
// services adapt the outside world to the domain and never reach the screens.
//
// The app compiles with Jest types only (no Node globals in React Native code),
// so the two Node modules this test reads are typed here, as in touch-targets.test.ts.
type FileSystem = {
  readdirSync(dir: string): string[];
  readFileSync(file: string, encoding: 'utf8'): string;
  statSync(file: string): { isDirectory(): boolean };
};
type PathModule = {
  join(...parts: string[]): string;
  relative(from: string, to: string): string;
  sep: string;
};
declare const __dirname: string;
const { readdirSync, readFileSync, statSync } = jest.requireActual<FileSystem>('fs');
const { join, relative, sep } = jest.requireActual<PathModule>('path');

const sourceRoot = join(__dirname, '..', '..', 'src');

function walk(directory: string): string[] {
  return readdirSync(directory).flatMap((name: string) => {
    const full = join(directory, name);
    if (statSync(full).isDirectory()) return walk(full);
    return /\.(ts|tsx)$/.test(name) ? [full] : [];
  });
}

type Source = { externals: string[]; internals: string[]; layer: string; path: string };

const sources: Source[] = walk(sourceRoot).map((file) => {
  const path = relative(sourceRoot, file).split(sep).join('/');
  const text = readFileSync(file, 'utf8');
  const specifiers = [...text.matchAll(/(?:from|import)\s+['"]([^'"]+)['"]/g)].map(
    (match) => match[1]!,
  );
  return {
    externals: specifiers.filter((spec) => !spec.startsWith('.') && !spec.startsWith('@/')),
    internals: specifiers
      .filter((spec) => spec.startsWith('@/'))
      .map((spec) => spec.slice(2).split('/')[0]!),
    layer: path.split('/')[0]!,
    path,
  };
});

const inLayer = (layer: string) => sources.filter((source) => source.layer === layer);
const importing = (layer: string, forbidden: string[]) =>
  inLayer(layer)
    .filter((source) => source.internals.some((target) => forbidden.includes(target)))
    .map((source) => source.path);

describe('layers of the app', () => {
  it('finds the layers it checks', () => {
    for (const layer of ['app', 'domain', 'features', 'services', 'ui'])
      expect(inLayer(layer).length).toBeGreaterThan(0);
  });

  it('keeps the domain free of React Native, Expo and any other layer', () => {
    const frameworks = inLayer('domain')
      .filter((source) =>
        source.externals.some((spec) => /^(react|react-native|expo|@expo|@react-navigation)/.test(spec)),
      )
      .map((source) => source.path);
    expect(frameworks).toEqual([]);
    expect(importing('domain', ['app', 'features', 'navigation', 'services', 'ui'])).toEqual([]);
  });

  it('keeps the services away from the screens and the navigation', () => {
    expect(importing('services', ['app', 'features', 'navigation', 'ui'])).toEqual([]);
  });

  it('keeps the shared interface components away from the features and the services', () => {
    expect(importing('ui', ['app', 'features', 'services'])).toEqual([]);
  });

  it('keeps the navigation free of the features and the routes', () => {
    expect(importing('navigation', ['app', 'features'])).toEqual([]);
  });

  it('lets only the routes depend on the routes', () => {
    expect(importing('features', ['app'])).toEqual([]);
  });
});
