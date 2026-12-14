type NodeRelease = { version: string; lts: string | false }

const fetchJson = async <T>(url: string): Promise<T> => {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Request to ${url} failed: ${response.status} ${response.statusText}`)
  }
  return (await response.json()) as T
}

const fetchLatestNodeLtsVersion = async () => {
  const releases = await fetchJson<NodeRelease[]>('https://nodejs.org/dist/index.json')
  const latestLts = releases.find((release) => release.lts !== false)
  if (!latestLts) {
    throw new Error('No Node.js LTS release found')
  }
  return latestLts.version.replace(/^v/, '')
}

const fetchLatestPnpmVersion = async () => {
  const { version } = await fetchJson<{ version: string }>('https://registry.npmjs.org/pnpm/latest')
  return version
}

export const fetchDevEngines = async () => {
  const [nodeVersion, pnpmVersion] = await Promise.all([
    fetchLatestNodeLtsVersion(),
    fetchLatestPnpmVersion(),
  ])
  return {
    runtime: { name: 'node', version: nodeVersion, onFail: 'download' },
    packageManager: { name: 'pnpm', version: pnpmVersion, onFail: 'download' },
  }
}

export type DevEngines = Awaited<ReturnType<typeof fetchDevEngines>>
