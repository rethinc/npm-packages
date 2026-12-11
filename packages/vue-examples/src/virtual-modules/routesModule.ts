export const routesModule = (options: { examplesDir: string; exampleFileSuffix: string }) => {
  const pattern = JSON.stringify(`${options.examplesDir}/**/*${options.exampleFileSuffix}`)
  const globOptions = JSON.stringify({ base: options.examplesDir })
  return [
    `export const exampleModules = import.meta.glob(${pattern}, ${globOptions})`,
    `export const exampleFileSuffix = ${JSON.stringify(options.exampleFileSuffix)}`,
    '',
  ].join('\n')
}
