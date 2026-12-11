import type { App } from 'vue'

export type ExamplesSetup = (app: App) => void | Promise<void>

export const defineExamplesSetup = (setup: ExamplesSetup): ExamplesSetup => setup
