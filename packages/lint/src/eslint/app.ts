import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import type { Linter } from 'eslint'
import { defineConfigWithVueTs } from '@vue/eslint-config-typescript'
import pluginVueI18n from '@intlify/eslint-plugin-vue-i18n'
import baseConfig from './base.ts'
import { codeStyleSyntax } from './restrictedSyntax.ts'

type ImportPattern = {
  group?: string[]
  regex?: string
  message: string
}

const restrictImports = (...patterns: ImportPattern[]): Linter.RulesRecord => ({
  'no-restricted-imports': ['error', { patterns }],
})

const subfolders = (path: string) =>
  existsSync(path)
    ? readdirSync(path, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
    : []

const nonAreaFolders = ['shared', 'app']

const parentImports = { group: ['..', '../*'], message: 'Use `@/` to import from other modules.' }

const sharedInternals = {
  regex: '^@/shared/[^/]+/',
  message: 'Import shared modules only via their folder or file: `@/shared/<module>`.',
}

const otherSharedInternals = (module: string) => ({
  ...sharedInternals,
  regex: `^@/shared/(?!${module}/)[^/]+/`,
})

const areaInternals = {
  regex: `^@/(?!(${nonAreaFolders.join('|')})/)[^/]+/`,
  message: 'Import areas only via their `index.ts`: `@/<area>`.',
}

const outsideShared = {
  regex: '^@/(?!shared/)',
  message: 'Shared modules must stay area-independent, import only from `@/shared`.',
}

const outsideOwnArea = (area: string) => ({
  regex: `^@/(?!shared/|${area}(/|$))`,
  message:
    'Areas import only from themselves and `@/shared/<module>`. Move code used by several areas to `@/shared`.',
})

// Each block lists all of its patterns, because a later block replaces the options of
// `no-restricted-imports` instead of merging them.
const moduleBoundaries = (rootDir: string): Linter.Config[] => {
  const srcDir = join(rootDir, 'src')
  const areas = subfolders(srcDir).filter((name) => !nonAreaFolders.includes(name))
  const sharedModules = subfolders(join(srcDir, 'shared'))

  return [
    {
      name: 'rethinc/boundaries/shell',
      files: ['src/app/**/*.{vue,ts}'],
      rules: restrictImports(parentImports, sharedInternals, areaInternals),
    },
    ...areas.map((area) => ({
      name: `rethinc/boundaries/area/${area}`,
      files: [`src/${area}/**/*.{vue,ts}`],
      rules: restrictImports(parentImports, sharedInternals, outsideOwnArea(area)),
    })),
    {
      name: 'rethinc/boundaries/shared',
      files: ['src/shared/**/*.{vue,ts}'],
      rules: restrictImports(parentImports, outsideShared, sharedInternals),
    },
    ...sharedModules.map((module) => ({
      name: `rethinc/boundaries/shared/${module}`,
      files: [`src/shared/${module}/**/*.{vue,ts}`],
      rules: restrictImports(parentImports, outsideShared, otherSharedInternals(module)),
    })),
  ]
}

const pathNavigationMessage = 'Navigate by route name, not by path.'

// Matched by receiver name, so a router stored under another name is not covered.
const routerNavigationCall =
  'CallExpression[callee.property.name=/^(push|replace)$/][callee.object.name=/^\\$?router$/]'

const routerLinkElement = '/^(RouterLink|router-link)$/'

const boundRouterLinkTo = `VElement[rawName=${routerLinkElement}] > VStartTag > VAttribute[directive=true][key.argument.name='to'] > VExpressionContainer`

const pathNavigationInCode = [
  `${routerNavigationCall} > :matches(Literal, TemplateLiteral).arguments`,
  `${routerNavigationCall} > ObjectExpression.arguments > Property[key.name='path']`,
].map((selector) => ({ selector, message: pathNavigationMessage }))

const pathNavigationInRouterLink = [
  `${boundRouterLinkTo} > :matches(Literal, TemplateLiteral)`,
  `${boundRouterLinkTo} > ObjectExpression > Property[key.name='path']`,
].map((selector) => ({ selector, message: pathNavigationMessage }))

export default (rootDir: string): ReturnType<typeof defineConfigWithVueTs> =>
  defineConfigWithVueTs(
    baseConfig,

    {
      name: 'rethinc/route-navigation',
      files: ['**/*.{vue,ts,mts,tsx}'],
      ignores: ['**/*.d.ts'],
      rules: {
        // Repeats the base selectors, because options of `no-restricted-syntax` are replaced, not merged.
        'no-restricted-syntax': ['error', ...codeStyleSyntax, ...pathNavigationInCode],
        'vue/no-restricted-syntax': [
          'error',
          ...pathNavigationInCode,
          ...pathNavigationInRouterLink,
        ],
        'vue/no-restricted-static-attribute': [
          'error',
          { element: routerLinkElement, key: 'to', message: pathNavigationMessage },
        ],
      },
    },

    ...moduleBoundaries(rootDir),

    {
      name: 'rethinc/router-pages',
      files: ['src/app/pages/**/*.vue'],
      // File and folder names are URL segments (`index.vue`, `[id].vue`, `[id]/`).
      rules: {
        'vue/multi-word-component-names': 'off',
        'check-file/filename-naming-convention': 'off',
        'check-file/folder-naming-convention': 'off',
      },
    },

    {
      name: 'rethinc/locales',
      files: ['src/**/locales/*.ts'],
      // File names are locale codes (`de-CH.ts`).
      rules: { 'check-file/filename-naming-convention': 'off' },
    },

    {
      name: 'rethinc/i18n',
      files: ['src/**/*.vue'],
      plugins: { '@intlify/vue-i18n': pluginVueI18n },
      rules: {
        '@intlify/vue-i18n/no-raw-text': [
          'error',
          { attributes: { '/.+/': ['title', 'alt', 'placeholder', 'aria-label'] } },
        ],
      },
    },
  )
