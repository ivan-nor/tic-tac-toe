import { fileURLToPath } from 'node:url'
import { mergeConfig, defineConfig, configDefaults } from 'vitest/config'
import viteConfig from './vite.config.ts'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      exclude: [...configDefaults.exclude, 'e2e/**'],
      root: fileURLToPath(new URL('./', import.meta.url)),
      setupFiles: [fileURLToPath(new URL('./vitest.setup.ts', import.meta.url))],
      coverage: {
        provider: 'v8',
        enabled: false,
        clean: true,
        reportsDirectory: './coverage',
        reporter: ['text-summary', 'html', 'json-summary', 'lcov'],
        include: ['src/**/*.{ts,vue}'],
        exclude: [
          'src/main.ts',
          'src/**/*.spec.ts',
          'src/**/__tests__/**',
          'src/i18n/locales/**',
          'src/assets/**',
          'src/router/**',
          '**/*.d.ts',
        ],
      },
    },
  }),
)
