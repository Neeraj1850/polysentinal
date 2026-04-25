import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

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
    port: 4173
  }
})
