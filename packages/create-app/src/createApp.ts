import { rmSync } from 'node:fs'
import { basename } from 'node:path'

import { addDependencies } from './addDependencies.ts'
import { applyTemplate } from './applyTemplate.ts'
import { fetchDevEngines } from './fetchDevEngines.ts'
import { patchEnvDts } from './patchEnvDts.ts'
import { patchGitignore } from './patchGitignore.ts'
import { patchIndexHtml } from './patchIndexHtml.ts'
import { patchPackageJson } from './patchPackageJson.ts'
import { patchTsconfigNode } from './patchTsconfigNode.ts'
import { patchViteConfig } from './patchViteConfig.ts'
import { readCatalog } from './readCatalog.ts'
import { runCreateVue } from './runCreateVue.ts'
import { runPnpm } from './shared/runPnpm.ts'

export const createApp = async (targetDir: string) => {
  const projectName = basename(targetDir)

  console.log('Fetching latest Node.js LTS and pnpm versions…')
  const devEngines = await fetchDevEngines()
  const catalog = readCatalog()

  console.log('Creating Vue project…')
  runCreateVue(targetDir)

  try {
    console.log('Applying rethinc app structure…')
    applyTemplate(targetDir, projectName)
    console.log('Configuring project…')
    await patchViteConfig(targetDir)
    patchEnvDts(targetDir)
    patchIndexHtml(targetDir, projectName)
    patchGitignore(targetDir)
    patchTsconfigNode(targetDir)
    patchPackageJson(targetDir, devEngines, catalog)
    console.log('Installing dependencies…')
    addDependencies(targetDir, catalog)
    console.log('Fixing lint and formatting…')
    runPnpm(targetDir, ['fix'])
  } catch (error) {
    rmSync(targetDir, { recursive: true, force: true })
    throw error
  }

  console.log('Verifying app…')
  try {
    runPnpm(targetDir, ['verify'])
  } catch (error) {
    const output = error instanceof Error ? error.message : String(error)
    throw new Error(`App created in ${targetDir}, but verify failed:\n${output}`)
  }
}
