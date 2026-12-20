import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
  server: {
    host: true,
  },
  // `npm start` serves the production build. It reads PORT (Render sets this)
  // and accepts any host name, so it also works if deployed as a web service.
  preview: {
    host: true,
    port: Number(process.env.PORT) || 4173,
    allowedHosts: true,
  },
});
