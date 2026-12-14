## Architecture

- Put each feature area in `src/<area>/` and expose only what the app shell needs through its `index.ts`.
- Put code used by more than one of the app shell and the areas in `src/shared/`, either as a single file or as a module `src/shared/<module>/` exposed through its `index.ts`.
- Keep `src/app/` to the app shell: app setup, routing and layout.

## Code

- Don't write comments when the code already explains itself, comment only non-obvious behavior.
- Test observable behavior through the public interface, not implementation details.
- Don't extract code into separate modules just to make it testable, test the behavior where it lives.
- Prefer real dependencies over mocks when they're fast and deterministic, mock only the rest (network, time, external services, hard-to-trigger failures).

## Documentation

- Reference commands instead of explaining them, commands document themselves.

## Validation

- Run `pnpm fix`, then fix remaining errors manually.
- Run `pnpm verify` before finishing a task and make sure it passes.
