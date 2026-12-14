import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, describe, test } from 'node:test'
import { fileURLToPath } from 'node:url'

const cliPath = fileURLToPath(new URL('../src/cli.ts', import.meta.url))

const run = (command: string, args: string[], cwd: string) => {
  const result = spawnSync(command, args, {
    cwd,
    stdio: ['ignore', 'pipe', 'pipe'],
    encoding: 'utf8',
  })
  assert.equal(result.status, 0, `${result.stdout}${result.stderr}`)
}

describe('generated app', { timeout: 300_000 }, () => {
  const workDir = mkdtempSync(join(tmpdir(), 'create-app-'))
  const appDir = join(workDir, 'e2e-app')

  before(() => {
    run(process.execPath, [cliPath, 'e2e-app'], workDir)
  })

  after(() => {
    rmSync(workDir, { recursive: true, force: true })
  })

  test('passes verify', () => {
    run('pnpm', ['verify'], appDir)
  })
})
