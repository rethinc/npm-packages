import '@/shared/styles'
import { PiniaColada } from '@pinia/colada'
import { defineExamplesSetup } from '@rethinc/vue-examples/setup'
import { createPinia } from 'pinia'

import { initI18n } from '@/shared/i18n'

// oxlint-disable-next-line import/no-default-export -- @rethinc/vue-examples imports the default export
export default defineExamplesSetup((app) => {
  app.use(createPinia())
  app.use(PiniaColada)
  initI18n(app)
})
