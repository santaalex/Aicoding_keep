import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 3000,
    strictPort: true,
    proxy: {
      '/v3': {
        target: 'https://api.mingdao.com',
        changeOrigin: true
      },
      '/v2': {
        target: 'https://api.mingdao.com',
        changeOrigin: true
      }
    }
  },
});
