import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import type { Catalog } from './readCatalog.ts'
import { runPnpm } from './shared/runPnpm.ts'

type DependencyField = 'dependencies' | 'devDependencies'

const dependencyGroups: { field: DependencyField; names: string[] }[] = [
  {
    field: 'dependencies',
    names: ['vue-i18n', '@rethinc/vue', 'neverthrow', 'pinia', '@pinia/colada'],
  },
  {
    field: 'devDependencies',
    names: ['@rethinc/lint', '@rethinc/vue-examples', 'unplugin-icons', '@iconify/json', 'jiti'],
  },
  {
    field: 'devDependencies',
    names: ['eslint', 'oxfmt', 'oxlint', 'stylelint'],
  },
]

const writeCatalogDependencies = (targetDir: string, catalog: Catalog) => {
  const path = join(targetDir, 'package.json')
  const manifest = JSON.parse(readFileSync(path, 'utf8')) as Record<
    DependencyField,
    Record<string, string> | undefined
  >
  for (const { field, names } of dependencyGroups) {
    const fromCatalog = names.flatMap((name) => {
      const range = catalog[name]
      return range ? [[name, range] as const] : []
    })
    manifest[field] = { ...manifest[field], ...Object.fromEntries(fromCatalog) }
  }
  writeFileSync(path, `${JSON.stringify(manifest, null, 2)}\n`)
}

const addLatestDependencies = (targetDir: string, catalog: Catalog) => {
  for (const { field, names } of dependencyGroups) {
    const latest = names.filter((name) => !catalog[name])
    if (latest.length > 0) {
      const saveFlags = field === 'devDependencies' ? ['--save-dev'] : []
      runPnpm(targetDir, ['add', ...saveFlags, ...latest])
    }
  }
}

export const addDependencies = (targetDir: string, catalog: Catalog) => {
  writeCatalogDependencies(targetDir, catalog)
  addLatestDependencies(targetDir, catalog)
  runPnpm(targetDir, ['update'])
}
