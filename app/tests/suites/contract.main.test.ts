/**
 * Requirement 45 — bootstrap entry artifact (same class as index.html contract reads).
 */
import { describe, expect, it } from 'vitest';
import { readImplUtf8 } from '../helpers/implRoot';

describe('contract: src/main.tsx bootstrap', () => {
  it('req-45: createRoot on #root and StrictMode around App', () => {
    const src = readImplUtf8('src/main.tsx');
    expect(src).toMatch(/createRoot\s*\(/);
    expect(src).toMatch(/['"]#root['"]/);
    expect(src).toMatch(/<StrictMode>/);
    expect(src).toMatch(/<\/StrictMode>/);
    expect(src).toMatch(/<App\s*\/?>/);
  });
});
