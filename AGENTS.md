## Architecture

- Put each published package in `packages/<name>/` and name it `@rethinc/<name>`.

## Code

- Don't write comments when the code already explains itself, comment only non-obvious behavior.

## Documentation

- Reference commands instead of explaining them, commands document themselves.
- Keep package READMEs to installation and usage examples.
- Keep the root README to repo-wide development notes.

## Validation

- Run `pnpm fix` in the repo root, then fix remaining errors manually.
- Run `pnpm verify` in the repo root before finishing a task and make sure it passes.
