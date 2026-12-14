import type { OxfmtConfig } from 'oxfmt'

export default {
  semi: false,
  singleQuote: true,
  sortImports: true,
  ignorePatterns: ['**/src/**/generated/'],
} satisfies OxfmtConfig
