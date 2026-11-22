import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

const BASE_GITHUB_PAGES = '/Vet-San-Marcos-React/'

// GitHub Pages no reescribe rutas del cliente. 404.html permite recargar /dueno o /admin.
function copia404ParaPaginas() {
  return {
    name: 'copia-404-github-pages',
    apply: 'build',
    closeBundle() {
      const dist = resolve('dist')
      copyFileSync(resolve(dist, 'index.html'), resolve(dist, '404.html'))
    },
  }
}

export default defineConfig(({ command }) => ({
  // En local la app vive en http://localhost:5173/.
  // El build conserva la carpeta pública que usa GitHub Pages.
  base: command === 'build' ? BASE_GITHUB_PAGES : '/',
  appType: 'spa',
  plugins: [react(), copia404ParaPaginas()],

  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    clearMocks: true,

    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: [
        'src/components/**/*.{jsx,js}',
        'src/services/**/*.js',
        'src/utils/**/*.js',
        'src/context/**/*.{jsx,js}',
      ],
      exclude: ['src/main.jsx', 'src/test/**', 'src/data/**'],
    },
  },
}))
