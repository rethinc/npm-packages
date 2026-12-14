import { readFileSync, writeFileSync } from 'node:fs'

type Replacement = [search: string, replacement: string]

export const replaceInFile = (path: string, replacements: Replacement[]) => {
  let content = readFileSync(path, 'utf8')
  for (const [search, replacement] of replacements) {
    if (!content.includes(search)) {
      throw new Error(`Expected "${search}" in ${path}`)
    }
    content = content.replace(search, replacement)
  }
  writeFileSync(path, content)
}
