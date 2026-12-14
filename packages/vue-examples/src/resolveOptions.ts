import * as fs from 'fs'
import * as path from 'path'

import { normalizePath } from 'vite'

export type VueExamplesOptions = {
  examplesDir?: string
  exampleFileSuffix?: string
  base?: string
  setupFile?: string
}

export const normalizeBase = (base = '/vue-examples/') => path.resolve('/', base) + '/'

const toRootRelativePath = (root: string, filePath: string) =>
  '/' + normalizePath(path.relative(root, path.resolve(root, filePath)))

export const resolveOptions = (
  options: VueExamplesOptions,
  viteConfig: { root: string; base: string },
) => {
  const base = normalizeBase(options.base)
  const setupFile = path.resolve(viteConfig.root, options.setupFile ?? 'src/examples.setup.ts')
  if (options.setupFile !== undefined && !fs.existsSync(setupFile)) {
    throw new Error(`vue-examples: setupFile not found: ${setupFile}`)
  }
  return {
    examplesDir: toRootRelativePath(viteConfig.root, options.examplesDir ?? 'src'),
    exampleFileSuffix: options.exampleFileSuffix ?? '.example.vue',
    base,
    pageBase: viteConfig.base + base.slice(1),
    setupFile: toRootRelativePath(viteConfig.root, setupFile),
  }
}
