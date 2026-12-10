import type { Config } from 'stylelint'
import { resolveFromPackage } from './resolve.ts'

export default {
  ignoreFiles: ['**/dist/**', '**/dist-ssr/**', '**/coverage/**', '**/generated/**'],
  extends: [
    resolveFromPackage('stylelint-config-standard'),
    resolveFromPackage('stylelint-config-standard-vue'),
    resolveFromPackage('stylelint-config-recess-order'),
  ],
  rules: {
    'order/order': ['custom-properties', 'declarations'],
  },
} satisfies Config
