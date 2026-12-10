# @rethinc/lint

## Usage

```sh
pnpm add -D @rethinc/lint eslint jiti oxlint prettier
```

With CSS

```sh
pnpm add -D stylelint
```

Every config is imported as `@rethinc/lint/<variant>/<tool>`:

- `app`: base rules plus the app structure (areas, module boundaries, design tokens)
- `package`: base rules for packages and other projects

### Apps

eslint.config.ts

```ts
import appConfig from '@rethinc/lint/app/eslint'

export default appConfig(import.meta.dirname)
```

stylelint.config.ts

```ts
import appConfig from '@rethinc/lint/app/stylelint'

export default appConfig(import.meta.dirname)
```

oxlint.config.ts

```ts
export { default } from '@rethinc/lint/app/oxlint'
```

prettier.config.ts

```ts
export { default } from '@rethinc/lint/app/prettier'
```

### Packages

eslint.config.ts

```ts
export { default } from '@rethinc/lint/package/eslint'
```

stylelint.config.ts

```ts
export { default } from '@rethinc/lint/package/stylelint'
```

oxlint.config.ts

```ts
export { default } from '@rethinc/lint/package/oxlint'
```

prettier.config.ts

```ts
export { default } from '@rethinc/lint/package/prettier'
```

### Formatting

.prettierignore

```
src/**/generated/
```

## License

[MPL-2.0](./LICENSE)
