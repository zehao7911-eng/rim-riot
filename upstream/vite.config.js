import { defineConfig } from 'vite'

export default defineConfig({
  // Относительные пути — сборка работает из любой директории хостинга
  base: './',
  build: {
    outDir: 'dist',
    // three.js большой, чтобы не было лишнего предупреждения при сборке
    chunkSizeWarningLimit: 1000,
  },
  // Для запуска как Web Service на Render (npm start)
  preview: {
    host: '0.0.0.0',
    allowedHosts: ['.onrender.com'],
  },
})
