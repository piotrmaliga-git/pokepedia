/// <reference types="vitest" />
import { fileURLToPath, URL } from 'node:url';
import { resolve, dirname } from 'node:path';

import { defineConfig, type PluginOption } from 'vite';

import vue from '@vitejs/plugin-vue';
import { visualizer } from 'rollup-plugin-visualizer';
import VueI18nPlugin from '@intlify/unplugin-vue-i18n/vite';
import { createFirebaseEnvPlugin } from './vite.firebase-env';

export default defineConfig(({ mode }) => ({
  envPrefix: ['VITE_', 'WEB3FORMS_ACCESS_KEY'],
  plugins: [
    createFirebaseEnvPlugin(),
    vue(),
    mode !== 'test' && (visualizer() as PluginOption),
    VueI18nPlugin({
      runtimeOnly: false,
      include: resolve(
        dirname(fileURLToPath(import.meta.url)),
        './src/common/translations/locales/**'
      ),
    }),
  ],
  test: {
    environment: 'happy-dom',
    include: ['src/**/*.{test,spec}.ts'],
    setupFiles: ['vitest.setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**'],
      exclude: ['**/*.test.ts', '**/*.spec.ts', '**/*.d.ts'],
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
}));
