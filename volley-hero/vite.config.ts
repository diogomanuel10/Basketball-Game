import { defineConfig } from 'vite';

// Standalone Vite app (kept out of any Next.js SSR pipeline, per the brief).
// Base is relative so the built app can be dropped under any subpath on Vercel.
export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    outDir: 'dist',
    assetsInlineLimit: 0,
  },
  server: {
    host: true,
    port: 5173,
  },
});
