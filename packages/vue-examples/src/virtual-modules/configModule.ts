export const configModule = (options: { pageBase: string }) =>
  `export const base = ${JSON.stringify(options.pageBase)}\n`
