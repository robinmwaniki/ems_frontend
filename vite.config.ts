import { fileURLToPath, URL } from 'node:url'
import { loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const release = env.VITE_APP_RELEASE || process.env.RENDER_GIT_COMMIT || ''

  return {
    plugins: [react()],
    // Render builds do not publish source maps. The dedicated Sentry workflow
    // opts in to hidden maps, uploads them, and never exposes them in dist.
    define: {
      'import.meta.env.VITE_APP_RELEASE': JSON.stringify(release),
    },
    build: {
      sourcemap: process.env.SENTRY_UPLOAD_SOURCEMAPS === 'true' ? 'hidden' : false,
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}'],
      restoreMocks: true,
    },
  }
})
