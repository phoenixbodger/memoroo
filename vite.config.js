import { defineConfig } from 'vite'

export default defineConfig({
  base: '/memoroo/',
  build: {
    outDir: 'dist',
    minify: 'esbuild',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks: undefined
      }
    }
  },
  server: {
    port: 5173,
    host: true
  }
})