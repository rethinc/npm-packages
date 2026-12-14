import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { ESLint } from 'eslint'
import { afterEach, beforeEach, expect, it } from 'vitest'

type Import = [file: string, specifier: string]

let appDir: string

beforeEach(() => {
  appDir = mkdtempSync(join(tmpdir(), 'lint-app-'))
  writeAppFile('tsconfig.json', JSON.stringify(tsconfig))
  writeAppFile(
    'eslint.config.ts',
    `import appConfig from '${appConfigPath}'\nexport default appConfig(import.meta.dirname)\n`,
  )
  importTargets.forEach((file) =>
    writeAppFile(
      file,
      file.endsWith('.vue') ? '<script setup lang="ts"></script>\n' : 'export {}\n',
    ),
  )
})

afterEach(() => rmSync(appDir, { recursive: true, force: true }))

it('restricts imports from app module', async () => {
  const allowed: Import[] = [
    ['src/app/relativeInside.ts', './router'],
    ['src/app/pages/RelativeParent.vue', '../router'],
    ['src/app/areaIndex.ts', '@/orders'],
    ['src/app/sharedModule.ts', '@/shared/date'],
    ['src/app/sharedFile.ts', '@/shared/format.ts'],
  ]
  const disallowed: Import[] = [
    ['src/app/ownAlias.ts', '@/app/router'],
    ['src/app/areaInternals.ts', '@/orders/list/List.vue'],
    ['src/app/sharedInternals.ts', '@/shared/date/format'],
    ['src/app/pages/deep/relativeArea.ts', '../../../orders'],
  ]

  writeImports([...allowed, ...disallowed])

  expect(await lint()).toEqual(files(disallowed))
})

it('restricts imports from area modules', async () => {
  const allowed: Import[] = [
    ['src/orders/list/rows/relativeParent.ts', '../../utils/format'],
    ['src/orders/sharedFile.ts', '@/shared/format.ts'],
    ['src/orders/packageImport.ts', 'vue'],
  ]
  const disallowed: Import[] = [
    ['src/orders/ownAlias.ts', '@/orders/utils/format'],
    ['src/orders/relativeShared.ts', '../shared/date'],
    ['src/orders/otherArea.ts', '@/billing'],
    ['src/orders/list/RelativeOtherArea.vue', '../../billing'],
    ['src/orders/appModule.ts', '@/app/router'],
    ['src/billing/areaWithSamePrefix.ts', '@/billing-export'],
  ]

  writeImports([...allowed, ...disallowed])

  expect(await lint()).toEqual(files(disallowed))
})

it('restricts imports from shared', async () => {
  const allowed: Import[] = [
    ['src/shared/date/parse/relativeParent.ts', '../format'],
    ['src/shared/date/otherSharedModule.ts', '@/shared/money'],
    ['src/shared/date/sharedFile.ts', '@/shared/format.ts'],
    ['src/shared/sharedModule.ts', '@/shared/date'],
  ]
  const disallowed: Import[] = [
    ['src/shared/date/ownAlias.ts', '@/shared/date/format'],
    ['src/shared/date/relativeSharedModule.ts', '../money'],
    ['src/shared/date/area.ts', '@/orders'],
    ['src/shared/date/appModule.ts', '@/app/router'],
    ['src/shared/relativeSharedModule.ts', './date'],
    ['src/shared/area.ts', '@/orders'],
  ]

  writeImports([...allowed, ...disallowed])

  expect(await lint()).toEqual(files(disallowed))
})

const importTargets = [
  'src/app/router.ts',
  'src/orders/index.ts',
  'src/orders/utils/format.ts',
  'src/orders/list/List.vue',
  'src/billing/index.ts',
  'src/billing-export/index.ts',
  'src/shared/format.ts',
  'src/shared/date/index.ts',
  'src/shared/date/format.ts',
  'src/shared/money/index.ts',
]

const tsconfig = {
  compilerOptions: { paths: { '@/*': ['./src/*'] } },
  include: ['src/**/*.ts', 'src/**/*.vue'],
}

const appConfigPath = fileURLToPath(new URL('./app.ts', import.meta.url))

const writeAppFile = (path: string, source: string) => {
  mkdirSync(dirname(join(appDir, path)), { recursive: true })
  writeFileSync(join(appDir, path), source)
}

const writeImports = (imports: Import[]) =>
  imports.forEach(([file, specifier]) =>
    writeAppFile(
      file,
      file.endsWith('.vue')
        ? `<script setup lang="ts">\nimport '${specifier}'\n</script>\n`
        : `import '${specifier}'\n`,
    ),
  )

const lint = async () => {
  const eslint = new ESLint({
    cwd: appDir,
    ruleFilter: ({ ruleId }) => ruleId.startsWith('boundaries/'),
  })
  const results = await eslint.lintFiles(['src'])
  const fatal = results.flatMap(({ messages }) => messages.filter((message) => message.fatal))
  expect(fatal).toEqual([])
  return results
    .filter(({ messages }) => messages.length > 0)
    .map(({ filePath }) => filePath.slice(appDir.length + 1))
    .toSorted()
}

const files = (imports: Import[]) => imports.map(([file]) => file).toSorted()
