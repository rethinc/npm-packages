import '@/shared/styles'
import { PiniaColada } from '@pinia/colada'
import { createPinia } from 'pinia'
import { createApp } from 'vue'

import { initI18n } from '@/shared/i18n'

import App from './App.vue'
import { initRouter } from './router'

const app = createApp(App)

app.use(createPinia())
app.use(PiniaColada)
initRouter(app)
initI18n(app)

app.mount('#app')
