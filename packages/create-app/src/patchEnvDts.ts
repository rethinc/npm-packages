import { appendFileSync } from 'node:fs'
import { join } from 'node:path'

export const patchEnvDts = (targetDir: string) => {
  appendFileSync(
    join(targetDir, 'env.d.ts'),
    '/// <reference types="unplugin-icons/types/vue" />\n',
  )
}
