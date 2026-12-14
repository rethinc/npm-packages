import pluginVitest from '@vitest/eslint-plugin'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import prettierConfig from 'eslint-config-prettier/flat'
import pluginCheckFile from 'eslint-plugin-check-file'
import pluginOxlint from 'eslint-plugin-oxlint'
import pluginVue from 'eslint-plugin-vue'
import pluginVueScopedCss from 'eslint-plugin-vue-scoped-css'
import { globalIgnores } from 'eslint/config'

import oxlintConfig from '../oxlint.ts'
import { codeStyleSyntax } from './restrictedSyntax.ts'

const baseConfig: ReturnType<typeof defineConfigWithVueTs> = defineConfigWithVueTs(
  {
    name: 'rethinc/files-to-lint',
    files: ['**/*.{vue,ts,mts,tsx}'],
  },

  globalIgnores(['**/dist/**', '**/dist-ssr/**', '**/coverage/**', '**/generated/**']),

  ...pluginVue.configs['flat/essential'],
  ...pluginVueScopedCss.configs['flat/recommended'],
  vueTsConfigs.recommendedTypeChecked,

  {
    ...pluginVitest.configs.recommended,
    files: ['src/**/*.test.ts'],
    rules: {
      ...pluginVitest.configs.recommended.rules,
      'vitest/no-interpolation-in-snapshots': 'off',
    },
  },

  {
    name: 'rethinc/code-style',
    files: ['**/*.{vue,ts,mts,tsx}'],
    // Declaration files describe external or generated APIs, e.g. with `declare class`.
    ignores: ['**/*.d.ts'],
    rules: {
      '@typescript-eslint/use-unknown-in-catch-callback-variable': 'error',
      'vue-scoped-css/no-unused-selector': 'error',
      'no-restricted-syntax': ['error', ...codeStyleSyntax],
    },
  },

  {
    name: 'rethinc/file-naming',
    files: ['**/*.{vue,ts}'],
    plugins: { 'check-file': pluginCheckFile },
    rules: {
      'check-file/folder-naming-convention': ['error', { '**/': 'KEBAB_CASE' }],
      'check-file/filename-naming-convention': [
        'error',
        { '**/*.ts': 'CAMEL_CASE', '**/*.vue': 'PASCAL_CASE' },
        // Checks `eslint.config.ts` as `eslint`, `env.d.ts` as `env` and `add.test.ts` as `add`.
        { ignoreMiddleExtensions: true },
      ],
    },
  },

  ...pluginOxlint.buildFromOxlintConfig(oxlintConfig),

  prettierConfig,
)

export default baseConfig
