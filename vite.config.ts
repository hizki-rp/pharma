import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    minify: false, // Temporarily disable minification to debug production bundle corruption
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('@zxing')) return 'scanner';
          if (id.includes('react-dom') || id.includes('react/')) return 'react';
          if (id.includes('recharts')) return 'charts';
        },
      },
    },
  },
})
