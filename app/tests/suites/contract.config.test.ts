/**
 * Requirements 1–9, 98 — toolchain artifacts and static fixtures (parsed as structured data, not source grep).
 */
import { describe, expect, it } from 'vitest';
import { implPath, readImplJson, readImplUtf8, implStat } from '../helpers/implRoot';

describe('contract: tsconfig strict', () => {
  it('req-01: compilerOptions.strict is true', () => {
    const ts = readImplJson('tsconfig.json') as { compilerOptions?: { strict?: boolean } };
    expect(ts.compilerOptions?.strict).toBe(true);
  });
});

describe('contract: package.json dependencies', () => {
  const expectedDeps = [
    'react',
    'react-dom',
    'three',
    '@react-three/fiber',
    '@react-three/drei',
    '@dnd-kit/core',
    '@dnd-kit/sortable',
    '@dnd-kit/utilities',
  ] as const;

  it('req-02: dependencies contains exactly the eight runtime packages', () => {
    const pkg = readImplJson('package.json') as { dependencies?: Record<string, string> };
    const deps = pkg.dependencies ?? {};
    const keys = Object.keys(deps).sort();
    expect(keys).toEqual([...expectedDeps].sort());
  });

  it('req-03: react and react-dom resolve to React 18-compatible semver range', async () => {
    const { minVersion, satisfies } = await import('semver');
    const pkg = readImplJson('package.json') as { dependencies?: Record<string, string> };
    const r = minVersion(pkg.dependencies?.react ?? '0.0.0');
    const rd = minVersion(pkg.dependencies?.['react-dom'] ?? '0.0.0');
    expect(r).not.toBeNull();
    expect(rd).not.toBeNull();
    expect(satisfies(r!.version, '^18.0.0')).toBe(true);
    expect(satisfies(rd!.version, '^18.0.0')).toBe(true);
  });
});

describe('contract: package.json devDependencies', () => {
  const expectedDev = [
    'vite',
    'typescript',
    '@vitejs/plugin-react',
    '@types/react',
    '@types/react-dom',
    '@types/three',
  ] as const;

  it('req-04: devDependencies contains exactly the six toolchain packages', () => {
    const pkg = readImplJson('package.json') as { devDependencies?: Record<string, string> };
    const d = pkg.devDependencies ?? {};
    expect(Object.keys(d).sort()).toEqual([...expectedDev].sort());
  });

  it('req-05: vite range resolves to major 5', async () => {
    const { minVersion } = await import('semver');
    const pkg = readImplJson('package.json') as { devDependencies?: Record<string, string> };
    const v = minVersion(pkg.devDependencies?.vite ?? '0.0.0');
    expect(v?.major).toBe(5);
  });

  it('req-06: typescript range resolves to major 5', async () => {
    const { minVersion } = await import('semver');
    const pkg = readImplJson('package.json') as { devDependencies?: Record<string, string> };
    const v = minVersion(pkg.devDependencies?.typescript ?? '0.0.0');
    expect(v?.major).toBe(5);
  });
});

describe('contract: index.html', () => {
  it('req-07: contains root div', () => {
    const html = readImplUtf8('index.html');
    expect(html).toMatch(/<div\s+id="root"\s*><\/div>/);
  });

  it('req-08: contains Vite main script', () => {
    const html = readImplUtf8('index.html');
    expect(html).toMatch(/<script\s+type="module"\s+src="\/src\/main\.tsx">\s*<\/script>/);
  });

  it('req-09: contains Inter @font-face with local woff2', () => {
    const html = readImplUtf8('index.html');
    expect(html).toContain('<style>');
    expect(html).toMatch(/@font-face/);
    expect(html).toMatch(/font-family:\s*Inter/);
    expect(html).toContain('url("/fonts/Inter-Regular.woff2")');
    expect(html).toContain('format("woff2")');
  });
});

describe('contract: public fixtures', () => {
  it('req-98: pattern PNGs and Inter WOFF2 exist as non-empty files', () => {
    for (const rel of [
      'public/patterns/p1.png',
      'public/patterns/p2.png',
      'public/patterns/p3.png',
      'public/fonts/Inter-Regular.woff2',
    ]) {
      const st = implStat(rel);
      expect(st.isFile()).toBe(true);
      expect(st.size).toBeGreaterThan(100);
    }
    expect(implPath('public/patterns/p1.png')).toBeTruthy();
  });
});
