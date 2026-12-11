import { base } from 'virtual:vue-examples-config'
import { createRouter, createWebHistory } from 'vue-router'

import { routes } from './exampleRoutes'
import NotFound from './NotFound.vue'

export const examplesAppRouter = createRouter({
  history: createWebHistory(base),
  routes: [...routes, { path: '/:pathMatch(.*)*', component: NotFound }],
})
