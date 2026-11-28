import { defineConfig } from 'vite';

export default defineConfig({
  root: 'frontend',
  envPrefix: ['VITE_', 'PUBLIC_BACKEND_URL'],
  base: process.env.BASE_URL || "",
  build: { outDir: '../dist', emptyOutDir: true },
  server: { proxy: { '/api': 'http://127.0.0.1:3000' } },
});
