import { builtinModules } from 'node:module'

import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import dts from 'vite-plugin-dts'

export default defineConfig({
  plugins: [
    vue(),
    dts({ include: ['src/vitePlugin.ts', 'src/resolveOptions.ts', 'src/setup.ts'] }),
  ],
  build: {
    cssCodeSplit: true,
    lib: {
      entry: {
        vitePlugin: 'src/vitePlugin.ts',
        setup: 'src/setup.ts',
        'examples-app-main': 'src/examples-app/main.ts',
      },
      fileName: (_format, entryName) => {
        if (entryName !== 'examples-app-main') {
          return `${entryName}.js`
        }
        return `examples-app/main.js`
      },
      formats: ['es'],
    },
    rollupOptions: {
      external: [
        ...builtinModules,
        /^node:/,
        'vite',
        /^virtual:vue-examples-/,
        'vue',
        'vue-router',
      ],
      output: {
        assetFileNames: 'examples-app/styles.[ext]',
      },
    },
  },
})
