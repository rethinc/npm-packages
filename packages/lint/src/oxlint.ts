import type { OxlintConfig } from 'oxlint'

export default {
  plugins: ['eslint', 'typescript', 'unicorn', 'oxc', 'vue', 'vitest', 'import'],
  env: {
    browser: true,
  },
  categories: {
    correctness: 'error',
  },
  rules: {
    'import/no-cycle': 'error',
    'import/no-default-export': 'error',
  },
  overrides: [
    {
      // Vue components and tool config files are default exports by convention.
      files: ['**/*.vue', '**/*.config.ts'],
      rules: { 'import/no-default-export': 'off' },
    },
  ],
} satisfies OxlintConfig
