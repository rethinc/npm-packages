import { join } from 'node:path'

import { replaceInFile } from './shared/replaceInFile.ts'

export const patchIndexHtml = (targetDir: string, projectName: string) => {
  replaceInFile(join(targetDir, 'index.html'), [
    ['src="/src/main.ts"', 'src="/src/app/main.ts"'],
    ['<html lang="">', '<html lang="de-CH">'],
    ['<title>Vite App</title>', `<title>${projectName}</title>`],
  ])
}
