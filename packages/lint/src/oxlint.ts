import type { OxlintConfig } from 'oxlint'

export default {
  ignorePatterns: ['**/generated/'],
  plugins: ['eslint', 'typescript', 'unicorn', 'oxc', 'vue', 'vitest', 'import'],
  env: {
    browser: true,
  },
  categories: {
    correctness: 'error',
  },
  rules: {
    'eslint/no-array-constructor': 'error',
    'eslint/no-var': 'error',
    'eslint/prefer-const': 'error',
    'eslint/prefer-rest-params': 'error',
    'eslint/prefer-spread': 'error',
    'typescript/ban-ts-comment': 'error',
    'typescript/consistent-type-definitions': ['error', 'type'],
    'typescript/no-empty-object-type': 'error',
    'typescript/no-explicit-any': 'error',
    'typescript/no-namespace': 'error',
    'typescript/no-require-imports': 'error',
    'typescript/no-unnecessary-type-constraint': 'error',
    'typescript/no-unsafe-function-type': 'error',
    'import/no-cycle': 'error',
    'import/no-default-export': 'error',
  },
  overrides: [
    {
      // Vue components and tool config files are default exports by convention.
      files: ['**/*.vue', '**/*.config.ts'],
      rules: { 'import/no-default-export': 'off' },
    },
    {
      // Declaration files describe external or generated APIs, and module augmentation requires interfaces.
      files: ['**/*.d.ts'],
      rules: { 'typescript/consistent-type-definitions': 'off' },
    },
    {
      files: ['src/**/*.test.ts'],
      rules: {
        'vitest/no-commented-out-tests': 'error',
        'vitest/no-identical-title': 'error',
        'vitest/no-import-node-test': 'error',
        'vitest/no-mocks-import': 'error',
        'vitest/no-unneeded-async-expect-function': 'error',
        'vitest/prefer-called-exactly-once-with': 'error',
      },
    },
  ],
} satisfies OxlintConfig
