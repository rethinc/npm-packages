import { exampleFileSuffix, exampleModules } from 'virtual:vue-examples-routes'
import type { RouteRecordRaw } from 'vue-router'

import type { NavigationEntry, NavigationGroup } from './navigation/navigationEntry'

const examples = Object.entries(exampleModules)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([modulePath, loadExample]) => ({
    path: modulePath.slice(1, -exampleFileSuffix.length),
    loadExample,
  }))

const addToNavigation = (entries: NavigationEntry[], [name, ...rest]: string[], path: string) => {
  if (name === undefined) return
  if (rest.length === 0) {
    entries.push({ name, path })
    return
  }
  let group = entries.find(
    (entry): entry is NavigationGroup => 'children' in entry && entry.name === name,
  )
  if (!group) {
    group = { name, children: [] }
    entries.push(group)
  }
  addToNavigation(group.children, rest, path)
}

export const routes: RouteRecordRaw[] = [
  ...(examples[0] ? [{ path: '/', redirect: examples[0].path }] : []),
  ...examples.map(({ path, loadExample }) => ({ path, component: loadExample })),
]

export const navigation: NavigationEntry[] = []
examples.forEach(({ path }) => addToNavigation(navigation, path.slice(1).split('/'), path))
