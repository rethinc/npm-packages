import { join } from 'node:path'

import { replaceInFile } from './shared/replaceInFile.ts'

// Type-aware lint rules fail on files that no tsconfig includes.
export const patchTsconfigNode = (targetDir: string) => {
  replaceInFile(join(targetDir, 'tsconfig.node.json'), [
    [
      '"eslint.config.*"',
      '"eslint.config.*", "oxlint.config.*", "oxfmt.config.*", "stylelint.config.*"',
    ],
  ])
}
