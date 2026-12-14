import type { OxlintConfig } from 'oxlint'

import config from './src/oxlint.ts'

export default {
  ...config,
  overrides: [
    ...config.overrides,
    {
      // Shared configs are default exports by convention.
      files: ['src/**'],
      rules: { 'import/no-default-export': 'off' },
    },
  ],
} satisfies OxlintConfig
