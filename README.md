# npm packages

Packages published under the `@rethinc` scope.

## Development

List the available commands of a package:

```sh
pnpm --filter <package> run
```

For example `pnpm --filter @rethinc/lint run`.

## Releases

Pushing changes of a package to `main` publishes it and bumps the patch version automatically. Minor and major versions, e.g. `0.2.0` or `1.0.0`, must be committed in the package's `package.json`.
