## Architecture

- Put each published package in `packages/<name>/` and name it `@rethinc/<name>`.

## Code

- Don't write comments when the code already explains itself, comment only non-obvious behavior.
- Test observable behavior through the public interface, not implementation details or exact generated code.
- Don't extract code into separate modules just to make it testable, test the behavior where it lives.
- Prefer real dependencies over mocks when they're fast and deterministic, mock only the rest (network, time, external services, hard-to-trigger failures).

## Documentation

- Reference commands instead of explaining them, commands document themselves.
- Keep package READMEs to installation and usage examples.
- Keep the root README to repo-wide development notes.

## Validation

- Run `pnpm fix` in the repo root, then fix remaining errors manually.
- Run `pnpm verify` in the repo root before finishing a task and make sure it passes.
