import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Le proxy redirige /api vers le backend : aucune erreur CORS en développement
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': { target: 'http://localhost:5000', changeOrigin: true } } },
});
