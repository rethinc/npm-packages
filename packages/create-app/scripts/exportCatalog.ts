import { readFileSync, writeFileSync } from 'node:fs'

import { parse } from 'yaml'

const workspacePath = new URL('../../../pnpm-workspace.yaml', import.meta.url)
const { catalog } = parse(readFileSync(workspacePath, 'utf8')) as {
  catalog?: Record<string, string>
}

if (!catalog) {
  throw new Error('No catalog found in pnpm-workspace.yaml')
}

writeFileSync(new URL('../catalog.json', import.meta.url), `${JSON.stringify(catalog, null, 2)}\n`)
