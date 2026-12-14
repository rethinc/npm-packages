import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const templateDir = fileURLToPath(new URL('../template', import.meta.url))

const appNamePlaceholder = '{{APP_NAME}}'

const appNameFiles = ['README.md', 'src/shared/i18n/locales/de-CH.ts']

const replaceAppName = (targetDir: string, file: string, appName: string) => {
  const path = join(targetDir, file)
  const content = readFileSync(path, 'utf8')
  if (!content.includes(appNamePlaceholder)) {
    throw new Error(`Placeholder ${appNamePlaceholder} not found in ${file}`)
  }
  writeFileSync(path, content.replaceAll(appNamePlaceholder, appName))
}

export const applyTemplate = (targetDir: string, appName: string) => {
  rmSync(join(targetDir, 'src'), { recursive: true, force: true })
  rmSync(join(targetDir, '.vscode'), { recursive: true, force: true })
  cpSync(templateDir, targetDir, { recursive: true })

  for (const file of appNameFiles) {
    replaceAppName(targetDir, file, appName)
  }
}
