import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  define: {
    // hydra-synth references Node's global in browser bundles
    global: 'globalThis',
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
