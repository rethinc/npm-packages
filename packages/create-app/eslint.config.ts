import packageConfig from '@rethinc/lint/package/eslint'
import { globalIgnores } from 'eslint/config'

export default [
  ...packageConfig,
  // The template is checked by oxfmt and oxlint here, and fully in a generated app.
  globalIgnores(['template/']),
  {
    files: ['e2e/**/*.ts'],
    rules: {
      // node:test awaits the promises returned by `describe` and `test` itself.
      '@typescript-eslint/no-floating-promises': [
        'error',
        {
          allowForKnownSafeCalls: [
            { from: 'package', package: 'node:test', name: ['describe', 'test'] },
          ],
        },
      ],
    },
  },
]
