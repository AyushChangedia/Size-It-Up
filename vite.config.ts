import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative URLs: the build works from any folder or sub-path.
  base: './',
  plugins: [react()],
  // The largest file is the collection itself, its drawings, about 1.8 MB when compressed. It loads behind the start page.
  build: { target: 'es2022', chunkSizeWarningLimit: 7600 },
  // Some tests play hundreds of whole games; a slow or busy computer needs its time for that.
  test: { include: ['tests/unit/**/*.test.ts'], environment: 'node', testTimeout: 30_000 },
});
