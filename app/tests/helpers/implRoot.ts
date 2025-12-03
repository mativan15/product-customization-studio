import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function getImplRoot(): string {
  return process.env.IMPLEMENTATION_ROOT ?? path.resolve(__dirname, '..', '..');
}

export function implPath(...segments: string[]): string {
  return path.join(getImplRoot(), ...segments);
}

export function readImplJson(rel: string): unknown {
  const full = implPath(rel);
  return JSON.parse(fs.readFileSync(full, 'utf-8'));
}

export function readImplUtf8(rel: string): string {
  return fs.readFileSync(implPath(rel), 'utf-8');
}

export function implStat(rel: string): fs.Stats {
  return fs.statSync(implPath(rel));
}
