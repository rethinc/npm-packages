import { fileURLToPath } from 'node:url'

// Stylelint resolves plugin and extends names relative to the consumer's config file,
// where pnpm's strict layout hides the dependencies of this package.
export const resolveFromPackage = (specifier: string) =>
  fileURLToPath(import.meta.resolve(specifier))
