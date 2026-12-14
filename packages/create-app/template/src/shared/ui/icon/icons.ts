import IconRethinc from '~icons/app/rethinc'

// Iconify icons: import `~icons/<collection>/<name>`.
// Custom icons: SVG in `./assets/`, imported as `~icons/app/<name>`.
export const icons = {
  rethinc: IconRethinc,
} as const

export type Icon = keyof typeof icons
