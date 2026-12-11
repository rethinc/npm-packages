/// <reference types="vite/client" />

declare module 'virtual:vue-examples-config' {
  export const base: string
}

declare module 'virtual:vue-examples-routes' {
  import { RouteComponent } from 'vue-router'

  export const exampleModules: Record<string, () => Promise<{ default: RouteComponent }>>
  export const exampleFileSuffix: string
}

declare module 'virtual:vue-examples-setup' {
  import { App } from 'vue'

  const setup: (app: App) => void | Promise<void>
  export default setup
}
