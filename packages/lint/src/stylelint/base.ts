import type { Config } from 'stylelint'

import { resolveFromPackage } from './resolve.ts'

export const nonOklchColorFunctions = [
  'rgb',
  'rgba',
  'hsl',
  'hsla',
  'hwb',
  'lab',
  'lch',
  'oklab',
  'color',
]

const oklchOnlyMessage = 'Use oklch() for colors.'

export default {
  ignoreFiles: ['**/dist/**', '**/dist-ssr/**', '**/coverage/**', '**/generated/**'],
  extends: [
    resolveFromPackage('stylelint-config-standard'),
    resolveFromPackage('stylelint-config-standard-vue'),
    resolveFromPackage('stylelint-config-recess-order'),
  ],
  rules: {
    'order/order': ['custom-properties', 'declarations'],
    'color-no-hex': [true, { message: oklchOnlyMessage }],
    'color-named': ['never', { message: oklchOnlyMessage }],
    'function-disallowed-list': [nonOklchColorFunctions, { message: oklchOnlyMessage }],
  },
} satisfies Config
