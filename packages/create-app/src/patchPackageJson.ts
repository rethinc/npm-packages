import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import type { DevEngines } from './fetchDevEngines.ts'
import { type Catalog, withCatalogRanges } from './readCatalog.ts'

const styleFiles = '"**/*.{css,vue}"'

const replacedCreateVueScripts = ['type-check', 'build-only']

const scripts = {
  build: 'vite build',
  'test:unit': 'vitest run',
  'types:check': 'vue-tsc --build',
  'lint:check': `oxlint . && eslint . --cache && stylelint ${styleFiles} --cache`,
  'lint:fix': `oxlint . --fix && eslint . --fix --cache && stylelint ${styleFiles} --fix --cache`,
  'format:check': 'oxfmt --check',
  'format:fix': 'oxfmt',
  check: 'run-p lint:check format:check types:check',
  fix: 'run-s -c lint:fix format:fix',
  verify: 'run-p check test:unit build',
}

export const patchPackageJson = (targetDir: string, devEngines: DevEngines, catalog: Catalog) => {
  const path = join(targetDir, 'package.json')
  const {
    version: _version,
    engines: _engines,
    ...manifest
  } = JSON.parse(readFileSync(path, 'utf8')) as {
    version?: string
    engines?: Record<string, string>
    scripts: Record<string, string>
    dependencies: Record<string, string>
    devDependencies: Record<string, string>
    devEngines?: DevEngines
  }
  const kept = Object.entries(manifest.scripts).filter(
    ([name]) => !replacedCreateVueScripts.includes(name),
  )
  manifest.scripts = { ...Object.fromEntries(kept), ...scripts }
  manifest.dependencies = withCatalogRanges(manifest.dependencies, catalog)
  manifest.devDependencies = withCatalogRanges(manifest.devDependencies, catalog)
  manifest.devEngines = devEngines
  writeFileSync(path, `${JSON.stringify(manifest, null, 2)}\n`)
}
