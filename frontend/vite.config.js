import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: mode === 'production' ? '/digital-twin/' : '/',
  server: {
    port: 3002,
    proxy: {
      '/api': {
        target: 'http://localhost:3004',
        changeOrigin: true
      },
      '/ws': {
        target: 'ws://localhost:3004',
        ws: true
      }
    }
  }
}));
