import { readFileSync } from 'node:fs'

export type Catalog = Record<string, string>

// Exported from the workspace catalog by `pnpm catalog:export`, which `build` and `verify` run.
const catalogUrl = new URL('../catalog.json', import.meta.url)

export const readCatalog = () => JSON.parse(readFileSync(catalogUrl, 'utf8')) as Catalog

export const withCatalogRanges = (dependencies: Record<string, string>, catalog: Catalog) =>
  Object.fromEntries(
    Object.entries(dependencies).map(([name, range]) => [name, catalog[name] ?? range]),
  )
