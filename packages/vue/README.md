# @rethinc/vue

## Installation

~/.npmrc with a GitHub token with `read:packages`

```
@rethinc:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=<token>
```

```sh
pnpm add @rethinc/vue neverthrow vue pinia @pinia/colada
```

```ts
app.use(createPinia())
app.use(PiniaColada)
```

## Usage

### Query

```ts
import { createQuery } from '@rethinc/vue/asyncData'

export const usePerson = createQuery({
  key: (id: string) => ['person', id],
  query: (id, { signal }) => api.person(id, { signal }), // ResultAsync<Person, ApiError>
})
```

```vue
<script setup lang="ts">
import { isUntypedError } from '@rethinc/vue/asyncData'

const route = useRoute()
const { state, refetch } = usePerson(() => route.params.id)
</script>

<template>
  <p v-if="state.status === 'loading'">Loading…</p>
  <p v-else-if="state.status === 'error'">
    {{ isUntypedError(state.error) ? 'Unexpected error' : state.error.code }}
  </p>
  <PersonDetail v-else-if="state.status === 'loaded'" :person="state.data" />
</template>
```

### Mutation

```ts
import { createMutation } from '@rethinc/vue/asyncData'

export const usePersonEdit = createMutation({
  mutation: (person: Person) => api.editPerson(person), // ResultAsync<void, ApiError>
  invalidates: [['person']],
})
```

```ts
import { isUntypedError } from '@rethinc/vue/asyncData'

const { state, mutate } = usePersonEdit()

await mutate(person).match(
  () => router.back(),
  (error) => {
    if (isUntypedError(error)) {
      return
    }
    error // ApiError
  },
)
```

### Context

```ts
import { createContext } from '@rethinc/vue/context'

export const { Provider: PersonProvider, use: usePersonContext } = createContext<Person>('Person')
```

```vue
<PersonProvider v-if="state.status === 'loaded'" :value="state.data">
  <RouterView />
</PersonProvider>
```

```ts
const person = usePersonContext() // Readonly<Ref<Person>>
```
