import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// El build de EC2 vive en la raíz. GitHub Pages puede definir VITE_BASE=/Vet-San-Marcos-React/
const basePublica = process.env.VITE_BASE || '/'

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

const proxyApi = {
  '/api': {
    target: 'http://127.0.0.1:3101',
    changeOrigin: true,
    configure(proxy) {
      proxy.on('proxyReq', (proxyReq) => {
        proxyReq.removeHeader('origin')
      })
    },
  },
}

export default defineConfig(({ command }) => ({
  // En local la app vive en http://localhost:5173/.
  // El build conserva la carpeta pública que usa GitHub Pages.
  base: command === 'build' ? basePublica : '/',
  appType: 'spa',
  plugins: [react(), copia404ParaPaginas()],

  server: {
    host: '127.0.0.1',
    port: 5173,
    proxy: proxyApi,
  },

  preview: {
    host: '127.0.0.1',
    port: 4173,
    proxy: proxyApi,
  },

  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    clearMocks: true,
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/_worktree-main/**',
    ],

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
