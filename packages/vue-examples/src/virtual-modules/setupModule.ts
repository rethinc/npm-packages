export const setupModule = (options: { setupFile: string }) => {
  const pattern = JSON.stringify(options.setupFile)
  const globOptions = JSON.stringify({ eager: true, import: 'default' })
  return [
    `const setupModules = import.meta.glob(${pattern}, ${globOptions})`,
    'export default Object.values(setupModules)[0] ?? (() => {})',
    '',
  ].join('\n')
}
