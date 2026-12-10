import { join } from 'node:path'
import type { Config } from 'stylelint'
import baseConfig from './base.ts'
import { resolveFromPackage } from './resolve.ts'

const designTokensFile = 'src/shared/styles/design-tokens.css'

const rawColorMessage = `Use a color token from ${designTokensFile} instead of a raw color.`

const tokenOrKeyword = ['/^var\\(--/', 'inherit', 'initial', 'unset', 'revert', 'revert-layer']

export default (rootDir: string) =>
  ({
    ...baseConfig,
    plugins: [resolveFromPackage('stylelint-value-no-unknown-custom-properties')],
    rules: {
      ...baseConfig.rules,
      'csstools/value-no-unknown-custom-properties': [
        true,
        { importFrom: [join(rootDir, designTokensFile)] },
      ],
      'declaration-property-value-disallowed-list': [
        { '/.*/': ['/var\\(--palette-/'] },
        { message: `Use semantic tokens from ${designTokensFile} instead of palette tokens.` },
      ],
      'declaration-property-value-allowed-list': [
        Object.fromEntries(
          ['font-family', 'font-size', 'font-weight', 'line-height', 'z-index'].map((property) => [
            property,
            tokenOrKeyword,
          ]),
        ),
        { message: `Use a design token from ${designTokensFile} instead of a raw value.` },
      ],
      'color-no-hex': [true, { message: rawColorMessage }],
      'color-named': ['never', { message: rawColorMessage }],
      'function-disallowed-list': [
        ['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch', 'color'],
        { message: rawColorMessage },
      ],
      'unit-disallowed-list': [
        ['px', 'rem'],
        {
          // Custom properties can't be used in media queries.
          ignoreMediaFeatureNames: { px: ['/.*/'], rem: ['/.*/'] },
          message: `Use a spacing or size token from ${designTokensFile} instead of a raw length.`,
        },
      ],
    },
    overrides: [
      {
        files: [designTokensFile],
        rules: {
          'declaration-property-value-disallowed-list': null,
          'declaration-property-value-allowed-list': null,
          'color-no-hex': null,
          'color-named': null,
          'function-disallowed-list': null,
          'unit-disallowed-list': null,
        },
      },
    ],
  }) satisfies Config
