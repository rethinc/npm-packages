import {
  type AsyncStatus,
  type DataState,
  type EntryKey,
  type UseMutationOptions,
  type UseQueryOptions,
  useMutation as usePiniaMutation,
  useQuery as usePiniaQuery,
  useQueryCache,
} from '@pinia/colada'
import { err, ok, type Result, ResultAsync } from 'neverthrow'
import { computed, type MaybeRefOrGetter, toValue } from 'vue'
import { createUntypedError, isUntypedError, messageOf, type UntypedError } from './untypedError.ts'

export { isUntypedError, type UntypedError } from './untypedError.ts'

export type RefetchState<TError> =
  { status: 'idle' } | { status: 'refetching' } | { status: 'error'; error: TError }

export type QueryState<TData, TError> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'loaded'; data: TData; refetch: RefetchState<TError> }
  | { status: 'error'; error: TError }

export type MutationState<TData, TError> =
  | { status: 'idle' }
  | { status: 'mutating' }
  | { status: 'success'; data: TData }
  | { status: 'error'; error: TError }

type QueryOptions<TParams extends unknown[], TData, TError> = Omit<
  UseQueryOptions<TData, unknown, TData | undefined>,
  'query' | 'placeholderData' | 'key'
> & {
  key: (...params: TParams) => EntryKey
  query: (...args: [...TParams, context: { signal: AbortSignal }]) => ResultAsync<TData, TError>
}

type Definition<TOptions> = TOptions | (() => TOptions)

type PiniaMutationOptions<TData, TVars> = UseMutationOptions<TData, TVars, unknown>
type PiniaOnError<TData, TVars> = Parameters<
  NonNullable<PiniaMutationOptions<TData, TVars>['onError']>
>
type PiniaOnSettled<TData, TVars> = Parameters<
  NonNullable<PiniaMutationOptions<TData, TVars>['onSettled']>
>

type MutationOptions<TData, TVars, TError> = Omit<
  PiniaMutationOptions<TData, TVars>,
  'mutation' | 'onError' | 'onSettled'
> & {
  mutation: (vars: TVars) => ResultAsync<TData, TError>
  invalidates?: EntryKey[] | ((vars: TVars) => EntryKey[])
  onError?: (
    error: TError | UntypedError,
    vars: PiniaOnError<TData, TVars>[1],
    context: PiniaOnError<TData, TVars>[2],
  ) => unknown
  onSettled?: (
    data: PiniaOnSettled<TData, TVars>[0],
    error: TError | UntypedError | undefined,
    vars: PiniaOnSettled<TData, TVars>[2],
    context: PiniaOnSettled<TData, TVars>[3],
  ) => unknown
}

export const createMutation =
  <TData, TError, TVars = void>(definition: Definition<MutationOptions<TData, TVars, TError>>) =>
  () => {
    const {
      mutation,
      invalidates = [],
      onError,
      onSettled,
      ...options
    } = resolveDefinition(definition)
    const queryCache = useQueryCache()
    const { state, asyncStatus, mutateAsync } = usePiniaMutation<TData, TVars, unknown>({
      ...options,
      mutation: (vars) => rejectOnErr(() => mutation(vars)),
      onError: (error, vars, context) => onError?.(toPublicError<TError>(error), vars, context),
      onSettled: (data, error, vars, context) =>
        onSettled?.(
          data,
          error === undefined ? undefined : toPublicError<TError>(error),
          vars,
          context,
        ),
      onSuccess: (data, vars, context) => {
        const keys = typeof invalidates === 'function' ? invalidates(vars) : invalidates
        for (const key of keys) {
          void queryCache.invalidateQueries({ key })
        }
        return options.onSuccess?.(data, vars, context)
      },
    })
    const mutate = (vars: TVars): ResultAsync<TData, TError | UntypedError> =>
      ResultAsync.fromPromise(mutateAsync(vars), toPublicError<TError>)
    return {
      state: computed(() => toMutationState<TData, TError>(state.value, asyncStatus.value)),
      mutate,
    }
  }

export const createQuery =
  <TParams extends unknown[], TData, TError>(
    definition: Definition<QueryOptions<TParams, TData, TError>>,
  ) =>
  (...params: { [K in keyof TParams]: MaybeRefOrGetter<TParams[K]> }) => {
    const { key, query, ...options } = resolveDefinition(definition)
    const paramValues = () => params.map((param) => toValue(param)) as TParams
    const { state, asyncStatus, refetch } = usePiniaQuery<TData, unknown, TData | undefined>({
      ...options,
      key: () => key(...paramValues()),
      query: ({ signal }) => rejectOnErr(() => query(...paramValues(), { signal })),
    })
    const refetchResult = (): ResultAsync<void, TError | UntypedError> =>
      ResultAsync.fromSafePromise(refetch()).andThen(
        (refetchedState): Result<void, TError | UntypedError> =>
          refetchedState.status === 'error'
            ? err(toPublicError<TError>(refetchedState.error))
            : ok(undefined),
      )
    return {
      state: computed(() => toQueryState<TData, TError>(state.value, asyncStatus.value)),
      refetch: refetchResult,
    }
  }

const resolveDefinition = <TOptions extends object>(definition: Definition<TOptions>): TOptions =>
  typeof definition === 'function' ? definition() : definition

const toQueryState = <TData, TError>(
  state: DataState<TData, unknown, TData | undefined>,
  asyncStatus: AsyncStatus,
): QueryState<TData, TError | UntypedError> => {
  const isFetching = asyncStatus === 'loading'
  switch (state.status) {
    case 'pending':
      return isFetching ? { status: 'loading' } : { status: 'idle' }
    case 'success':
      return {
        status: 'loaded',
        data: state.data,
        refetch: isFetching ? { status: 'refetching' } : { status: 'idle' },
      }
    case 'error':
      if (state.data === undefined) {
        return isFetching
          ? { status: 'loading' }
          : { status: 'error', error: toPublicError<TError>(state.error) }
      }
      return {
        status: 'loaded',
        data: state.data,
        refetch: isFetching
          ? { status: 'refetching' }
          : { status: 'error', error: toPublicError<TError>(state.error) },
      }
  }
}

const toMutationState = <TData, TError>(
  state: DataState<TData, unknown>,
  asyncStatus: AsyncStatus,
): MutationState<TData, TError | UntypedError> => {
  if (asyncStatus === 'loading') {
    return { status: 'mutating' }
  }
  switch (state.status) {
    case 'pending':
      return { status: 'idle' }
    case 'success':
      return { status: 'success', data: state.data }
    case 'error':
      return { status: 'error', error: toPublicError<TError>(state.error) }
  }
}

// Pinia Colada stores everything thrown as the entry's error. Attaching the Err of the Result lets
// the exits tell it apart from anything else thrown, e.g. bugs or exceptions in callbacks.
const typedErr = Symbol('typedErr')

const createTypedErr = (error: unknown) =>
  Object.assign(new Error(messageOf(error), { cause: error }), { [typedErr]: error })

const toPublicError = <TError>(error: unknown): TError | UntypedError => {
  if (typeof error === 'object' && error !== null && typedErr in error) {
    return error[typedErr] as TError
  }
  return isUntypedError(error) ? error : createUntypedError(error)
}

const rejectOnErr = async <T, E>(run: () => ResultAsync<T, E>): Promise<T> => {
  let result: Result<T, E>
  try {
    result = await run()
  } catch (error) {
    console.error(error)
    throw createUntypedError(error)
  }
  if (result.isErr()) {
    throw createTypedErr(result.error)
  }
  return result.value
}
