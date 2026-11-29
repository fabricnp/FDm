import { resolve } from 'path'
import { defineConfig } from 'electron-vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  main: {
    resolve: {
      alias: {
        '@shared': resolve('src/shared')
      }
    },
    build: { sourcemap: 'hidden' },
    define: {
      __FDM_RELEASE_REPO__: JSON.stringify(process.env.FDM_RELEASE_REPOSITORY || ''),
      __PLEXO_SENTRY_DSN__: JSON.stringify(process.env.SENTRY_DSN || '')
    }
  },
  preload: {
    build: { sourcemap: 'hidden', externalizeDeps: { exclude: ['@sentry/electron'] } },
    resolve: {
      alias: {
        '@shared': resolve('src/shared')
      }
    }
  },
  renderer: {
    build: { sourcemap: 'hidden' },
    resolve: {
      alias: {
        '@renderer': resolve('src/renderer/src'),
        '@shared': resolve('src/shared')
      }
    },
    plugins: [react(), tailwindcss()]
  }
})
