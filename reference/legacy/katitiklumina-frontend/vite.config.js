import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Local development proxy: React calls /api/... while Apache runs the PHP API.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost/it304-3a-sillar-romoe-jr',
        changeOrigin: true,
      },
    },
  },
});
