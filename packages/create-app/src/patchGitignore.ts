import { join } from 'node:path'

import { replaceInFile } from './shared/replaceInFile.ts'

export const patchGitignore = (targetDir: string) => {
  replaceInFile(join(targetDir, '.gitignore'), [
    ['.eslintcache\n', '.eslintcache\n.stylelintcache\n'],
    ['.vscode/*\n!.vscode/extensions.json\n.idea\n', '.zed\n.vscode\n.idea\n'],
  ])
}
