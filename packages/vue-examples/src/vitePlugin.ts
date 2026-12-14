import * as path from 'path'
import * as url from 'url'

import { PluginOption } from 'vite'

import { serveExamplesPage } from './examplesPage'
import { normalizeBase, resolveOptions, VueExamplesOptions } from './resolveOptions'
import { configModule } from './virtual-modules/configModule'
import { routesModule } from './virtual-modules/routesModule'
import { setupModule } from './virtual-modules/setupModule'

export type { VueExamplesOptions } from './resolveOptions'

const RESOLVED_ID_PREFIX = '\0'

export const vueExamples = (options: VueExamplesOptions = {}): PluginOption => {
  const examplesAppDir = path.resolve(
    path.dirname(url.fileURLToPath(import.meta.url)),
    'examples-app',
  )
  let resolvedOptions: ReturnType<typeof resolveOptions>
  let virtualModules = new Map<string, () => string>()

  return {
    name: 'vue-examples',
    config: () => ({
      resolve: {
        alias: [{ find: normalizeBase(options.base).slice(0, -1), replacement: examplesAppDir }],
      },
    }),
    configResolved: (viteConfig) => {
      resolvedOptions = resolveOptions(options, viteConfig)
      virtualModules = new Map([
        ['virtual:vue-examples-config', () => configModule(resolvedOptions)],
        ['virtual:vue-examples-setup', () => setupModule(resolvedOptions)],
        ['virtual:vue-examples-routes', () => routesModule(resolvedOptions)],
      ])
    },
    configureServer: (server) => {
      serveExamplesPage(server, resolvedOptions)
    },
    resolveId: (id) => (virtualModules.has(id) ? RESOLVED_ID_PREFIX + id : undefined),
    load: (id) =>
      id.startsWith(RESOLVED_ID_PREFIX)
        ? virtualModules.get(id.slice(RESOLVED_ID_PREFIX.length))?.()
        : undefined,
  }
}
