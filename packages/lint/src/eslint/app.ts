import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import pluginVueI18n from '@intlify/eslint-plugin-vue-i18n'
import { defineConfigWithVueTs } from '@vue/eslint-config-typescript'
import type { ESLint, Linter } from 'eslint'
import boundaries from 'eslint-plugin-boundaries'

import baseConfig from './base.ts'
import { codeStyleSyntax } from './restrictedSyntax.ts'

const moduleBoundaries = (rootDir: string): Linter.Config => ({
  name: 'rethinc/boundaries',
  files: ['src/**/*.{vue,ts}'],
  // The typings declare an ES default export, but the CommonJS module itself is the plugin.
  plugins: { boundaries: boundaries as ESLint.Plugin },
  settings: {
    // Keyed by path, because the resolver is loaded relative to the linted file and apps don't depend on it.
    'import/resolver': {
      [fileURLToPath(import.meta.resolve('eslint-import-resolver-typescript'))]: {
        project: join(rootDir, 'tsconfig.json'),
      },
    },
    'boundaries/root-path': rootDir,
    'boundaries/include': ['src/**/*'],
    // The first matching element wins.
    'boundaries/elements': [
      { type: 'app', pattern: 'src/app', partialMatch: false },
      { type: 'shared-module', pattern: 'src/shared/*', partialMatch: false },
      { type: 'shared-files', pattern: 'src/shared', partialMatch: false },
      { type: 'area', pattern: 'src/*', partialMatch: false },
    ],
  },
  rules: {
    'boundaries/dependencies': [
      'error',
      {
        default: 'disallow',
        checkInternals: true,
        // The last matching policy wins.
        policies: [
          { allow: { dependency: { relationship: { to: 'internal' } } } },
          {
            from: { element: { type: 'app' } },
            allow: { to: { element: { type: 'area', fileInternalPath: 'index.ts' } } },
          },
          {
            allow: { to: { element: { type: 'shared-module', fileInternalPath: 'index.ts' } } },
          },
          {
            from: { element: { type: ['app', 'area', 'shared-module'] } },
            allow: { to: { element: { type: 'shared-files' } } },
          },
          {
            disallow: { dependency: { relationship: { to: 'internal' }, source: '@/**' } },
            message: 'Use relative imports inside the module.',
          },
          {
            // `!internal` alone doesn't match unrelated elements, which have no relationship.
            disallow: {
              dependency: { relationship: { to: [null, '!internal'] }, source: '!@/**' },
            },
            message: 'Import other modules via `@/`, relative imports must stay inside the module.',
          },
        ],
      },
    ],
  },
})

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
      name: 'rethinc/tsconfig-root',
      languageOptions: { parserOptions: { tsconfigRootDir: rootDir } },
    },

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

    moduleBoundaries(rootDir),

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
