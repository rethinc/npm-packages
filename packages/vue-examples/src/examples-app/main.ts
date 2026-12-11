import './env.d.ts'

import setup from 'virtual:vue-examples-setup'
import { createApp } from 'vue'

import App from './App.vue'
import { examplesAppRouter } from './router'

const app = createApp(App)
app.use(examplesAppRouter)
await setup(app)
app.mount('#app')
