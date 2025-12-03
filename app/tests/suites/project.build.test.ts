/**
 * Requirement 100 — implementation installs and production build succeeds.
 */
import { execSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { getImplRoot, readImplJson } from '../helpers/implRoot';

describe('project bootstrap (req-100)', () => {
  it(
    'npm install and vite build complete without error',
    { timeout: 240_000 },
    () => {
      const root = getImplRoot();
      expect(() => readImplJson('package.json')).not.toThrow();
      execSync('npm install --no-audit --no-fund --ignore-scripts', {
        cwd: root,
        stdio: 'pipe',
        env: { ...process.env, CI: '1' },
      });
      execSync('npx vite build', {
        cwd: root,
        stdio: 'pipe',
        env: { ...process.env, CI: '1' },
      });
      expect(true).toBe(true);
    },
  );
});
