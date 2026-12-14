import { PiniaColada } from '@pinia/colada'
import { err, errAsync, ok, okAsync, ResultAsync } from 'neverthrow'
import { createPinia } from 'pinia'
import { beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { createApp, effectScope, nextTick, ref } from 'vue'

import { createMutation, createQuery, isUntypedError } from './asyncData.ts'

type ApiError = { code: string }

const error: ApiError = { code: 'failed' }

const querySource = vi.fn<
  (id: string, context: { signal: AbortSignal }) => ResultAsync<string, ApiError>
>((id) => okAsync(`item ${id}`))
const mutationSource = vi.fn<(vars: string) => ResultAsync<string, ApiError>>(() => okAsync('data'))

const useQuery = createQuery({ key: (id: string) => ['item', id], query: querySource })
const useMutation = createMutation({
  mutation: mutationSource,
  invalidates: (id) => [['item', id]],
})

beforeEach(() => {
  vi.resetAllMocks()
})

const runInApp = <T>(composable: () => T): T => {
  const app = createApp({})
  app.use(createPinia())
  app.use(PiniaColada)
  const scope = effectScope()
  onTestFinished(() => scope.stop())
  return app.runWithContext(() => scope.run(composable)) as T
}

const pending = () => new ResultAsync<never, never>(new Promise(() => {}))

const loaded = (data: string) => ({ status: 'loaded', data, refetch: { status: 'idle' } })

describe('createQuery', () => {
  it('is loading while the query is pending', () => {
    querySource.mockImplementation(pending)
    const { state } = runInApp(() => useQuery('1'))

    expect(state.value).toEqual({ status: 'loading' })
  })

  it('is loaded with the data when the query returns Ok', async () => {
    const { state } = runInApp(() => useQuery('1'))

    await expect.poll(() => state.value).toEqual(loaded('item 1'))
  })

  it('exposes the typed error itself when the query returns Err', async () => {
    querySource.mockImplementation(() => errAsync(error))
    const { state } = runInApp(() => useQuery('1'))

    await expect.poll(() => state.value).toEqual({ status: 'error', error })
  })

  it('exposes an UntypedError when the query throws', async () => {
    querySource.mockImplementation(() => {
      throw new Error('boom')
    })
    const { state } = runInApp(() => useQuery('1'))

    await expect
      .poll(() => state.value)
      .toEqual({
        status: 'error',
        error: expect.toSatisfy(isUntypedError),
      })
  })

  it('keeps the data while refetching', async () => {
    const { state, refetch } = runInApp(() => useQuery('1'))
    await expect.poll(() => state.value).toEqual(loaded('item 1'))

    querySource.mockReturnValueOnce(pending())
    void refetch()
    await nextTick()

    expect(state.value).toEqual({
      status: 'loaded',
      data: 'item 1',
      refetch: { status: 'refetching' },
    })
  })

  it('resolves the refetch with Ok when it succeeds', async () => {
    const { state, refetch } = runInApp(() => useQuery('1'))
    await expect.poll(() => state.value).toEqual(loaded('item 1'))

    expect(await refetch()).toEqual(ok(undefined))
  })

  it('keeps the data and exposes the typed error when a refetch fails', async () => {
    const { state, refetch } = runInApp(() => useQuery('1'))
    await expect.poll(() => state.value).toEqual(loaded('item 1'))

    querySource.mockReturnValueOnce(errAsync(error))

    expect(await refetch()).toEqual(err(error))
    expect(state.value).toEqual({
      status: 'loaded',
      data: 'item 1',
      refetch: { status: 'error', error },
    })
  })

  it('is loading while refetching after an error without data', async () => {
    querySource.mockImplementation(() => errAsync(error))
    const { state, refetch } = runInApp(() => useQuery('1'))
    await expect.poll(() => state.value.status).toBe('error')

    querySource.mockReturnValueOnce(pending())
    void refetch()
    await nextTick()

    expect(state.value).toEqual({ status: 'loading' })
  })

  it('queries again when a param changes', async () => {
    const id = ref('1')
    const { state } = runInApp(() => useQuery(id))
    await expect.poll(() => state.value).toEqual(loaded('item 1'))

    id.value = '2'

    await expect.poll(() => state.value).toEqual(loaded('item 2'))
  })

  it('is idle when disabled', () => {
    const useDisabledQuery = createQuery({
      key: (id: string) => ['item', id],
      query: querySource,
      enabled: false,
    })
    const { state } = runInApp(() => useDisabledQuery('1'))

    expect(state.value).toEqual({ status: 'idle' })
  })

  it('accepts the definition as a function', async () => {
    const useLazyQuery = createQuery(() => ({ key: () => ['lazy'], query: () => okAsync('data') }))
    const { state } = runInApp(() => useLazyQuery())

    await expect.poll(() => state.value).toEqual(loaded('data'))
  })
})

describe('createMutation', () => {
  it('is idle before mutating', () => {
    const { state } = runInApp(() => useMutation())

    expect(state.value).toEqual({ status: 'idle' })
  })

  it('is mutating while the mutation is pending', async () => {
    mutationSource.mockImplementation(pending)
    const { state, mutate } = runInApp(() => useMutation())

    void mutate('vars')
    await nextTick()

    expect(state.value).toEqual({ status: 'mutating' })
  })

  it('resolves Ok and is successful when the mutation returns Ok', async () => {
    const { state, mutate } = runInApp(() => useMutation())

    expect(await mutate('vars')).toEqual(ok('data'))
    expect(state.value).toEqual({ status: 'success', data: 'data' })
  })

  it('resolves the typed error itself when the mutation returns Err', async () => {
    mutationSource.mockImplementation(() => errAsync(error))
    const { state, mutate } = runInApp(() => useMutation())

    expect(await mutate('vars')).toEqual(err(error))
    expect(state.value).toEqual({ status: 'error', error })
  })

  it('resolves an UntypedError when the mutation throws', async () => {
    const useThrowingMutation = createMutation({
      mutation: mutationSource,
      invalidates: () => {
        throw new Error('boom')
      },
    })
    const { state, mutate } = runInApp(() => useThrowingMutation())

    expect(await mutate('vars')).toEqual(err(expect.toSatisfy(isUntypedError)))
    expect(state.value).toEqual({ status: 'error', error: expect.toSatisfy(isUntypedError) })
  })

  it('accepts the definition as a function', async () => {
    const useLazyMutation = createMutation(() => ({ mutation: mutationSource }))
    const { mutate } = runInApp(() => useLazyMutation())

    expect(await mutate('vars')).toEqual(ok('data'))
  })

  it('invalidates only the given queries when the mutation succeeds', async () => {
    const { first, second, mutate } = runInApp(() => ({
      first: useQuery('1').state,
      second: useQuery('2').state,
      mutate: useMutation().mutate,
    }))
    await expect.poll(() => [first.value.status, second.value.status]).toEqual(['loaded', 'loaded'])

    await mutate('1')

    await expect.poll(() => querySource).toHaveBeenCalledTimes(3)
    expect(querySource.mock.calls.filter(([id]) => id === '2')).toHaveLength(1)
  })
})
