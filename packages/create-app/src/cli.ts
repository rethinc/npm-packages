#!/usr/bin/env node
import { relative, resolve } from 'node:path'
import { parseArgs } from 'node:util'

import { createApp } from './createApp.ts'

const usage = 'Usage: pnpm create @rethinc/app <name>'

const exitWithUsage = (code: number): never => {
  console.log(usage)
  process.exit(code)
}

const exitWithError = (error: unknown): never => {
  console.error(error instanceof Error ? error.message : String(error))
  process.exit(1)
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { help: { type: 'boolean', short: 'h' } },
})

if (values.help) {
  exitWithUsage(0)
}

const [name] = positionals

if (!name || positionals.length > 1) {
  exitWithUsage(1)
}

const targetDir = resolve(name)

try {
  await createApp(targetDir)
} catch (error) {
  exitWithError(error)
}

console.log(`
Done. Next steps:
  cd ${relative(process.cwd(), targetDir)}
  pnpm dev`)
