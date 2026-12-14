import { join } from 'node:path'

import type { Config } from 'stylelint'

import baseConfig, { nonOklchColorFunctions } from './base.ts'
import { resolveFromPackage } from './resolve.ts'

const designTokensFile = 'src/shared/styles/design-tokens.css'

const rawColorMessage = `Use a color token from ${designTokensFile} instead of a raw color.`

const paletteTokenMessage = `Use semantic tokens from ${designTokensFile} instead of palette tokens.`

// Relative colors derived from a token (`oklch(from var(--x) …)`) are allowed,
// raw origins are still caught by the hex, named and color function checks.
const rawOklchColor = '/\\boklch\\((?!\\s*from\\s)/'

const fixedLengthUnits = ['px', 'rem', 'pt', 'pc', 'cm', 'mm', 'in', 'q']

// Border, outline and shadow lengths aren't tokenized yet, their colors still are.
const untokenizedLengthProperties = [
  '/^border(-(top|right|bottom|left|block|inline)(-(start|end))?)?(-width)?$/',
  '/^outline(-width|-offset)?$/',
  'box-shadow',
  'text-shadow',
]

// Optical alignment by a pixel or two isn't a design decision.
const opticalAlignmentProperties = ['transform', 'translate']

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
        { '/.*/': ['/var\\(--palette-/', rawOklchColor] },
        {
          message: (_property: string, value: string) =>
            value.includes('var(--palette-') ? paletteTokenMessage : rawColorMessage,
        },
      ],
      'declaration-property-value-allowed-list': [
        {
          ...Object.fromEntries(
            ['font-family', 'font-size', 'font-weight'].map((property) => [
              property,
              tokenOrKeyword,
            ]),
          ),
          // Single digits stack elements locally, e.g. inside an `isolation: isolate` container.
          // `calc()` derives a layer from a token, e.g. one above an overlay.
          'z-index': [...tokenOrKeyword, '/^-?\\d$/', '/^calc\\(.*var\\(--/'],
        },
        { message: `Use a design token from ${designTokensFile} instead of a raw value.` },
      ],
      'color-no-hex': [true, { message: rawColorMessage }],
      'color-named': ['never', { message: rawColorMessage }],
      'function-disallowed-list': [nonOklchColorFunctions, { message: rawColorMessage }],
      'unit-disallowed-list': [
        fixedLengthUnits,
        {
          // Custom properties can't be used in media queries.
          ignoreMediaFeatureNames: Object.fromEntries(
            fixedLengthUnits.map((unit) => [unit, ['/.*/']]),
          ),
          ignoreProperties: Object.fromEntries(
            fixedLengthUnits.map((unit) => [
              unit,
              unit === 'px'
                ? [...untokenizedLengthProperties, ...opticalAlignmentProperties]
                : untokenizedLengthProperties,
            ]),
          ),
          message: `Use a token from ${designTokensFile} instead of a fixed length.`,
        },
      ],
    },
    overrides: [
      {
        files: [designTokensFile],
        rules: {
          'declaration-property-value-disallowed-list': null,
          'declaration-property-value-allowed-list': null,
          'unit-disallowed-list': null,
          'color-no-hex': baseConfig.rules['color-no-hex'],
          'color-named': baseConfig.rules['color-named'],
          'function-disallowed-list': baseConfig.rules['function-disallowed-list'],
        },
      },
    ],
  }) satisfies Config
