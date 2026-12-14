import { spawnSync } from 'node:child_process'

export const runPnpm = (cwd: string, args: string[]) => {
  // Without stdin, tools can't fall back to interactive prompts and hang.
  const result = spawnSync('pnpm', args, {
    cwd,
    stdio: ['ignore', 'pipe', 'pipe'],
    encoding: 'utf8',
  })

  if (result.error) {
    throw new Error(`pnpm is required but could not be run: ${result.error.message}`)
  }

  const output = `${result.stdout}${result.stderr}`

  if (result.status !== 0) {
    throw new Error(output)
  }

  return output
}
