import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const polymarketProxy = {
  '/api/polymarket-gamma': {
    target: 'https://gamma-api.polymarket.com',
    changeOrigin: true,
    secure: true,
    rewrite: (path: string) => path.replace(/^\/api\/polymarket-gamma/, '')
  },
  '/api/polymarket-clob': {
    target: 'https://clob.polymarket.com',
    changeOrigin: true,
    secure: true,
    rewrite: (path: string) => path.replace(/^\/api\/polymarket-clob/, '')
  }
}

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          routing: ['react-router-dom'],
          wallet: ['wagmi', 'viem', 'connectkit'],
          query: ['@tanstack/react-query'],
          charts: ['recharts']
        }
      }
    }
  },
  server: {
    port: 4173,
    proxy: polymarketProxy
  },
  preview: {
    port: 4173,
    proxy: polymarketProxy
  }
})
