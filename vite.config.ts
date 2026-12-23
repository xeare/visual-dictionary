import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { defineConfig } from 'vitest/config';

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// The build is one self-contained index.html, copied next to this file so it opens with a double-click.
export default defineConfig({
  root: at('src'),
  base: './',
  plugins: [react(), tailwindcss(), viteSingleFile()],
  resolve: { alias: { '@': at('src') } },
  build: { outDir: at('dist'), emptyOutDir: true, chunkSizeWarningLimit: 4000 },
  test: {
    root: at('.'),
    include: ['tests/**/*.test.ts'],
    testTimeout: 30_000,
    // Drawing without a graphics card is slow, and checks may run on such a machine.
    expect: { poll: { timeout: 15_000 } },
  },
});
