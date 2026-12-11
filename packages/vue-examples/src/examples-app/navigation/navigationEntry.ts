export type NavigationExample = { name: string; path: string }
export type NavigationGroup = { name: string; children: NavigationEntry[] }
export type NavigationEntry = NavigationExample | NavigationGroup
