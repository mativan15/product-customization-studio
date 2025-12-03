import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const implRoot = process.env.IMPLEMENTATION_ROOT ?? path.resolve(__dirname, '..');
const tnm = path.resolve(__dirname, 'node_modules');

export default defineConfig({
  publicDir: path.join(implRoot, 'public'),
  plugins: [react()],
  server: {
    fs: {
      allow: [implRoot, __dirname, path.join(__dirname, '..')],
    },
  },
  resolve: {
    dedupe: ['react', 'react-dom', 'three'],
    alias: {
      '@impl': path.join(implRoot, 'src'),
      react: path.join(tnm, 'react'),
      'react-dom': path.join(tnm, 'react-dom'),
      'react/jsx-runtime': path.join(tnm, 'react/jsx-runtime.js'),
      'react/jsx-dev-runtime': path.join(tnm, 'react/jsx-dev-runtime.js'),
      three: path.join(tnm, 'three'),
      '@react-three/fiber': path.join(tnm, '@react-three/fiber'),
      '@react-three/drei': path.join(tnm, '@react-three/drei'),
      '@dnd-kit/core': path.join(tnm, '@dnd-kit/core'),
      '@dnd-kit/sortable': path.join(tnm, '@dnd-kit/sortable'),
      '@dnd-kit/utilities': path.join(tnm, '@dnd-kit/utilities'),
      'its-fine': path.join(tnm, 'its-fine'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: [path.join(__dirname, 'setup.ts')],
    include: ['suites/**/*.test.{ts,tsx}'],
    testTimeout: 30_000,
    hookTimeout: 30_000,
    teardownTimeout: 30_000,
    pool: 'forks',
    maxWorkers: 1,
    minWorkers: 1,
    fileParallelism: false,
  },
});
