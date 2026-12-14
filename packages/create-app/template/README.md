# {{APP_NAME}}

## Initialization

Make sure to add ~/.npmrc with a GitHub token with `read:packages`

```
@rethinc:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=<token>
```

```sh
pnpm install
```

## Development

List the available commands:

```sh
pnpm run
```

### Icons

Put custom SVG icons in `src/shared/ui/icon/assets/` and register them in `src/shared/ui/icon/icons.ts`:

```ts
import IconLogo from '~icons/app/logo'

export const icons = {
  logo: IconLogo,
} as const
```

All [Iconify](https://icon-sets.iconify.design) icons are available as `~icons/<collection>/<name>`, e.g. `~icons/mdi/home`.

Use them with `<UiIcon icon="logo" />`.
