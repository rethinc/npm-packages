import * as fsp from 'fs/promises'
import * as os from 'os'
import * as path from 'path'
import * as url from 'url'

import { createServer, ViteDevServer } from 'vite'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { vueExamples, VueExamplesOptions } from './vitePlugin'

describe('vueExamples', () => {
  let rootDir: string
  let server: ViteDevServer | undefined

  const startServer = async (options: VueExamplesOptions = {}) => {
    server = await createServer({
      root: rootDir,
      configFile: false,
      logLevel: 'silent',
      plugins: [vueExamples(options)],
      server: { middlewareMode: true, ws: false },
    })
    return server
  }

  const writeFile = async (relativePath: string, content = '') => {
    const filePath = path.join(rootDir, relativePath)
    await fsp.mkdir(path.dirname(filePath), { recursive: true })
    await fsp.writeFile(filePath, content)
  }

  const loadSetup = async (options: VueExamplesOptions = {}) => {
    const viteServer = await startServer(options)
    const module = await viteServer.ssrLoadModule('virtual:vue-examples-setup')
    return module.default as (app: { calls: string[] }) => void | Promise<void>
  }

  const writeSetupFile = (relativePath: string, marker: string) =>
    writeFile(relativePath, `export default (app) => { app.calls.push('${marker}') }\n`)

  const loadRoutesModule = async (options: VueExamplesOptions = {}) => {
    const viteServer = await startServer(options)
    const exampleRoutesPath = url.fileURLToPath(
      new URL('examples-app/exampleRoutes.ts', import.meta.url),
    )
    return (await viteServer.ssrLoadModule(exampleRoutesPath)) as {
      routes: { path: string; redirect?: string; component?: unknown }[]
      navigation: unknown[]
    }
  }

  beforeEach(async () => {
    rootDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'vue-examples-'))
  })

  afterEach(async () => {
    await server?.close()
    server = undefined
    await fsp.rm(rootDir, { recursive: true, force: true })
  })

  describe('setup file', () => {
    it('calls src/examples.setup.ts with the app by default', async () => {
      await writeSetupFile('src/examples.setup.ts', 'default')
      const app = { calls: [] as string[] }

      const setup = await loadSetup()
      await setup(app)

      expect(app.calls).toStrictEqual(['default'])
    })

    it('calls the configured setup file relative to the Vite root', async () => {
      await writeSetupFile('config/custom.setup.ts', 'custom')
      const app = { calls: [] as string[] }

      const setup = await loadSetup({ setupFile: 'config/custom.setup.ts' })
      await setup(app)

      expect(app.calls).toStrictEqual(['custom'])
    })

    it('falls back to a setup that does nothing without a default setup file', async () => {
      const app = { calls: [] as string[] }

      const setup = await loadSetup()
      await setup(app)

      expect(app.calls).toStrictEqual([])
    })

    it('fails when the configured setup file is missing', async () => {
      await expect(loadSetup({ setupFile: 'config/missing.setup.ts' })).rejects.toThrow(
        `setupFile not found: ${path.join(rootDir, 'config/missing.setup.ts')}`,
      )
    })
  })

  describe('routes', () => {
    it('routes every example by its path in examplesDir and redirects to the first one', async () => {
      await writeFile('src/Button.example.vue')
      await writeFile('src/forms/Input.example.vue')

      const { routes } = await loadRoutesModule()

      expect(routes.map((route) => route.path)).toStrictEqual(['/', '/Button', '/forms/Input'])
      expect(routes[0]?.redirect).toBe('/Button')
    })

    it('loads the example module of a route', async () => {
      await writeFile('src/forms/Input.example.js', "export default { name: 'InputExample' }\n")

      const { routes } = await loadRoutesModule({ exampleFileSuffix: '.example.js' })
      const route = routes.find(({ path }) => path === '/forms/Input')
      const loadExample = route?.component as () => Promise<{ default: { name: string } }>

      expect((await loadExample()).default.name).toBe('InputExample')
    })

    it('provides the examples as navigation tree', async () => {
      await writeFile('src/Button.example.vue')
      await writeFile('src/forms/Input.example.vue')
      await writeFile('src/empty/README.md')

      const { navigation } = await loadRoutesModule()

      expect(navigation).toStrictEqual([
        { name: 'Button', path: '/Button' },
        { name: 'forms', children: [{ name: 'Input', path: '/forms/Input' }] },
      ])
    })

    it('has neither routes nor navigation without examples', async () => {
      await fsp.mkdir(path.join(rootDir, 'src'))

      const { routes, navigation } = await loadRoutesModule()

      expect(routes).toStrictEqual([])
      expect(navigation).toStrictEqual([])
    })
  })
})
