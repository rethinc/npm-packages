import { existsSync, mkdirSync, rmSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'

import { runPnpm } from './shared/runPnpm.ts'

const maxPackageNameLength = 214

const packageNamePattern = /^[a-z0-9-][a-z0-9._-]*$/

const isValidPackageName = (name: string) =>
  name.length <= maxPackageNameLength && packageNamePattern.test(name)

const createVueFlags = ['--ts', '--router', '--vitest', '--bare']

export const runCreateVue = (targetDir: string) => {
  const projectName = basename(targetDir)

  if (!isValidPackageName(projectName)) {
    throw new Error(
      `Invalid project name "${projectName}": use lowercase letters, digits, "-", "." or "_".`,
    )
  }

  if (existsSync(targetDir)) {
    throw new Error(`Target directory already exists: ${targetDir}`)
  }

  const parentDir = dirname(targetDir)
  mkdirSync(parentDir, { recursive: true })

  try {
    const output = runPnpm(parentDir, ['create', 'vue@latest', projectName, ...createVueFlags])

    // create-vue exits with 0 even when it quits without creating the project.
    if (!existsSync(join(targetDir, 'package.json'))) {
      throw new Error(output)
    }
  } catch (error) {
    rmSync(targetDir, { recursive: true, force: true })
    throw error
  }
}
