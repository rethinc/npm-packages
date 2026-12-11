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
      fileName: (format, entryName) => {
        console.log('fileName', format, entryName)
        if (entryName !== 'examples-app-main') {
          return `${entryName}.js`
        }
        return `examples-app/main.js`
      },
      formats: ['es'],
    },
    rollupOptions: {
      external: [
        'vite',
        'path',
        'fs/promises',
        'url',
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
