export const messageOf = (value: unknown): string =>
  value instanceof Error ? value.message : String(value)

export type UntypedError = Error & { readonly name: 'UntypedError' }

export const createUntypedError = (cause: unknown): UntypedError =>
  Object.assign(new Error(messageOf(cause), { cause }), {
    name: 'UntypedError' as const,
  })

export const isUntypedError = (error: unknown): error is UntypedError =>
  error instanceof Error && error.name === 'UntypedError'
