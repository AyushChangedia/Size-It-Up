import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative URLs: the build works from any folder or sub-path.
  base: './',
  plugins: [react()],
  // The largest file is the collection itself, its drawings, about 720 kB when compressed.
  build: { target: 'es2022', chunkSizeWarningLimit: 3400 },
  test: { include: ['tests/unit/**/*.test.ts'], environment: 'node' },
});
