# @rethinc/vue-examples

## Installation

~/.npmrc with a GitHub token with `read:packages`

```
@rethinc:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=<token>
```

```sh
pnpm add -D @rethinc/vue-examples
```

Requires `vite`, `vue` and `vue-router` in the project.

## Usage

```ts
// vite.config.ts
import vue from '@vitejs/plugin-vue'
import { vueExamples } from '@rethinc/vue-examples'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [vue(), vueExamples()],
})
```

Every `*.example.vue` file in `src` becomes a page in the dev server under `/vue-examples/`:

```
src/components/Button.example.vue    → /vue-examples/components/Button
src/forms/TextInput.example.vue      → /vue-examples/forms/TextInput
```

### Setup

`src/examples.setup.ts` runs before the examples app is mounted:

```ts
import { defineExamplesSetup } from '@rethinc/vue-examples/setup'
import { createPinia } from 'pinia'

import './styles/main.css'

export default defineExamplesSetup((app) => {
  app.use(createPinia())
})
```

### Options

```ts
vueExamples({
  examplesDir: 'src',
  exampleFileSuffix: '.example.vue',
  base: '/vue-examples/',
  setupFile: 'src/examples.setup.ts',
})
```
