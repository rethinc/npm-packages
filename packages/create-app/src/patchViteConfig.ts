import { join } from 'node:path'

import { builders, loadFile, writeFile } from 'magicast'
import { addVitePlugin, getDefaultExportOptions } from 'magicast/helpers'

export const patchViteConfig = async (targetDir: string) => {
  const path = join(targetDir, 'vite.config.ts')
  const config = await loadFile(path)

  addVitePlugin(config, {
    from: 'vue-router/vite',
    constructor: 'vueRouter',
    options: {
      routesFolder: 'src/app/pages',
      dts: 'src/app/generated/typed-router.d.ts',
      // Only affects the experimental resolver, but silences the warning about the upcoming default.
      caseSensitive: true,
    },
    // The router plugin has to run before the Vue plugin.
    index: 0,
  })

  config.imports.$append({ from: 'unplugin-icons/loaders', imported: 'FileSystemIconLoader' })
  addVitePlugin(config, {
    from: 'unplugin-icons/vite',
    constructor: 'icons',
    options: {
      compiler: 'vue3',
      customCollections: {
        app: builders.raw("FileSystemIconLoader('./src/shared/ui/icon/assets')"),
      },
    },
  })

  addVitePlugin(config, {
    from: '@rethinc/vue-examples',
    imported: 'vueExamples',
    constructor: 'vueExamples',
  })

  getDefaultExportOptions(config).define = builders.raw(`{
    // vue-i18n's esm-bundler build warns in the console unless its feature flags are defined.
    __VUE_I18N_FULL_INSTALL__: false,
    __VUE_I18N_LEGACY_API__: false,
    __INTLIFY_PROD_DEVTOOLS__: false,
  }`)

  await writeFile(config, path, { quote: 'single' })
}
