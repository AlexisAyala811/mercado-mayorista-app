import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

// Architecture tests (ADR-08). They read the imports of the source code and
// fail when a change breaks a rule documented in docs/02-arquitectura-software:
// layers, the isolation of retired code, a pure common kernel and the closed list
// of dependencies between business components. A new dependency is allowed on
// purpose: update the list here and the component documents in the same change.
const sourceRoot = fileURLToPath(new URL('../..', import.meta.url));

type SourceFile = { imports: string[]; path: string; text: string };

function walk(directory: string): string[] {
  return readdirSync(directory).flatMap((name) => {
    const full = join(directory, name);
    if (statSync(full).isDirectory()) return walk(full);
    return name.endsWith('.ts') && !name.endsWith('.spec.ts') ? [full] : [];
  });
}

const toPosix = (path: string) => path.split('\\').join('/');
const relative = (file: string) => toPosix(file).slice(toPosix(sourceRoot).length);

const files: SourceFile[] = walk(sourceRoot).map((file) => {
  const text = readFileSync(file, 'utf8');
  const path = relative(file);
  const imports = [...text.matchAll(/from\s+'(\.[^']*)'/g)].map((match) =>
    posix
      .normalize(posix.join(dirname(path), match[1]!))
      .replace(/\.js$/, ''),
  );
  return { imports, path, text };
});

// Architectural unit of a source path. Components follow the C4 level 3 diagram.
function unit(path: string) {
  const parts = path.split('/');
  if (parts[0] === 'modules') {
    const grouped = [
      'logistics-costs',
      'reception-and-purchases',
      'reports-and-analytics',
    ];
    return grouped.includes(parts[1]!)
      ? `modules/${parts[1]}/${parts[2]}`
      : `modules/${parts[1]}`;
  }
  if (parts[0] === 'shared' || parts[0] === 'platform')
    return parts.length > 2 ? `${parts[0]}/${parts[1]}` : parts[0]!;
  if (parts[0] === 'retired') return 'retired/inventory';
  return 'app-root';
}

const isBusiness = (name: string) => name.startsWith('modules/');
const withoutFeatureFlag = (list: string[]) => list.sort();

describe('layers of the backend', () => {
  it('keeps controllers away from repositories and TypeORM', () => {
    const offenders = files
      .filter((file) => file.path.endsWith('.controller.ts'))
      .filter((file) => /InjectRepository|from 'typeorm'/.test(file.text))
      // Spec 029: the landing page only asks the database whether it answers.
      .filter((file) => file.path !== 'platform/landing/landing.controller.ts')
      .map((file) => file.path);
    expect(offenders).toEqual([]);
  });

  it('never imports a controller from a service or a domain function', () => {
    const offenders = files
      .filter(
        (file) =>
          !file.path.endsWith('.controller.ts') &&
          !file.path.endsWith('.module.ts') &&
          file.path !== 'app.module.ts',
      )
      .filter((file) => file.imports.some((target) => target.endsWith('.controller')))
      .map((file) => file.path);
    expect(offenders).toEqual([]);
  });
});

describe('common kernel', () => {
  it('imports nothing from modules, shared code or retired code', () => {
    const offenders = files
      .filter((file) => file.path.startsWith('platform/common/'))
      .filter((file) =>
        file.imports.some((target) => /^(modules|shared|retired)\//.test(target)),
      )
      .map((file) => file.path);
    expect(offenders).toEqual([]);
  });

  // operation-replay.ts raises the HTTP conflict of a reused operation id. It is
  // the only accepted exception (ADR-08); every other domain function is pure.
  it('keeps the domain functions free of the framework', () => {
    const accepted = ['platform/common/domain/operation-replay.ts'];
    const offenders = files
      .filter((file) => file.path.startsWith('platform/common/domain/'))
      .filter((file) => /from '(@nestjs|typeorm)/.test(file.text))
      .map((file) => file.path)
      .filter((path) => !accepted.includes(path));
    expect(offenders).toEqual([]);
  });
});

describe('retired inventory code', () => {
  // The inventory module only answers 410, and old operation ids and the data
  // source still know its tables. No live module may depend on it again.
  it('is imported only where its tables or its routes are registered', () => {
    const allowed = [
      'app.module.ts',
      'platform/database/data-source.ts',
      'shared/operations/operation-query.dto.ts',
      'shared/operations/operations.module.ts',
      'shared/operations/operations.service.ts',
    ];
    const offenders = files
      .filter((file) => !file.path.startsWith('retired/'))
      .filter((file) => file.imports.some((target) => target.startsWith('retired/')))
      .map((file) => file.path)
      .filter((path) => !allowed.includes(path));
    expect(offenders).toEqual([]);
  });
});

describe('dependencies between components', () => {
  const edges = new Map<string, Set<string>>();
  for (const file of files) {
    const from = unit(file.path);
    for (const target of file.imports) {
      const to = unit(`${target}.ts`);
      if (to === from) continue;
      if (!edges.has(from)) edges.set(from, new Set());
      edges.get(from)!.add(to);
    }
  }

  // Business components may use identity, audit, the catalog and the common
  // kernel freely. Everything else between business components is listed here.
  // The list is the dependency table of docs/02-arquitectura-software/componentes-arquitectonicos.md.
  const allowedBusinessEdges: Record<string, string[]> = {
    'modules/accounts': [],
    'modules/documents': [
      'modules/accounts',
      'modules/reception-and-purchases/purchase',
      'modules/reception-and-purchases/reception',
      'modules/sales',
    ],
    'modules/identity': [],
    'modules/logistics-costs/freight': ['modules/accounts'],
    'modules/logistics-costs/logistics': [],
    'modules/logistics-costs/stowage': [
      'modules/accounts',
      'modules/reception-and-purchases/purchase',
      'modules/sales',
    ],
    'modules/messaging': ['modules/reports-and-analytics/reports'],
    'modules/reception-and-purchases/purchase': [
      'modules/accounts',
      'modules/logistics-costs/freight',
      'modules/logistics-costs/logistics',
      'modules/reception-and-purchases/reception',
    ],
    'modules/reception-and-purchases/reception': [
      'modules/logistics-costs/logistics',
    ],
    'modules/reports-and-analytics/analytics': [
      'modules/reports-and-analytics/reports',
    ],
    'modules/reports-and-analytics/reports': [],
    'modules/sales': [
      'modules/accounts',
      'modules/documents',
      'modules/logistics-costs/freight',
      'modules/logistics-costs/logistics',
    ],
  };

  it('uses only the business dependencies of the component table', () => {
    const unexpected: string[] = [];
    for (const [from, targets] of edges) {
      if (!isBusiness(from)) continue;
      const allowed = allowedBusinessEdges[from] ?? [];
      for (const to of targets) {
        if (isBusiness(to) && to !== 'modules/identity' && !allowed.includes(to))
          unexpected.push(`${from} -> ${to}`);
      }
    }
    expect(withoutFeatureFlag(unexpected)).toEqual([]);
  });

  // The list must stay exact: an edge that no longer exists is removed from it.
  it('lists no dependency that the code no longer has', () => {
    const stale: string[] = [];
    for (const [from, targets] of Object.entries(allowedBusinessEdges))
      for (const to of targets)
        if (!edges.get(from)?.has(to)) stale.push(`${from} -> ${to}`);
    expect(withoutFeatureFlag(stale)).toEqual([]);
  });

  it('has no business component outside the list', () => {
    const known = Object.keys(allowedBusinessEdges);
    const unknown = [...edges.keys()]
      .filter(isBusiness)
      .filter((name) => !known.includes(name));
    expect(unknown).toEqual([]);
  });

  // Two cycles are accepted on purpose (ADR-08): Sales asks Documents for the
  // receipt of a return once it is confirmed, and the identity guards record denials in the
  // audit while the audit endpoints use the identity guards.
  it('has only the two accepted cycles', () => {
    const cycles: string[] = [];
    for (const [from, targets] of edges) {
      for (const to of targets) {
        if (from < to && edges.get(to)?.has(from)) cycles.push(`${from} <-> ${to}`);
      }
    }
    expect(withoutFeatureFlag(cycles)).toEqual([
      'modules/documents <-> modules/sales',
      'modules/identity <-> shared/audit',
    ]);
  });

  it('lets shared code depend on business components only through identity', () => {
    const accepted = new Set(['shared/operations']); // resolves any operation by its UUID
    const offenders: string[] = [];
    for (const [from, targets] of edges) {
      if (!from.startsWith('shared/') || accepted.has(from)) continue;
      for (const to of targets)
        if (isBusiness(to) && to !== 'modules/identity') offenders.push(`${from} -> ${to}`);
    }
    expect(withoutFeatureFlag(offenders)).toEqual([]);
  });
});
