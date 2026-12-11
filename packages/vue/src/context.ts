import { defineComponent, type InjectionKey, inject, provide, type Ref, toRef } from 'vue'

export const createContext = <TValue>(name?: string) => {
  const key: InjectionKey<Readonly<Ref<TValue>>> = Symbol(name)

  const Provider = defineComponent(
    (props: { value: TValue }, { slots }) => {
      provide(
        key,
        toRef(() => props.value),
      )
      return () => slots.default?.()
    },
    { props: ['value'] },
  )

  const use = (): Readonly<Ref<TValue>> => {
    const value = inject(key)
    if (!value) {
      throw new Error(`${name ?? 'Context'} not provided, wrap the component in its Provider`)
    }
    return value
  }

  return { Provider, use }
}
