import type { IncomingMessage, ServerResponse } from 'http'

import { send, ViteDevServer } from 'vite'

const examplesPageHtml = (base: string) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="shortcut icon" href="#" />
    <link rel="stylesheet" href="${base}styles.css" />
    <title>Vue Examples App</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="${base}main.js"></script>
  </body>
</html>
`

const isPageRequest = (req: IncomingMessage) =>
  (req.method === 'GET' || req.method === 'HEAD') &&
  (req.headers.accept?.includes('text/html') ?? false)

export const serveExamplesPage = (
  server: ViteDevServer,
  options: { base: string; pageBase: string },
) => {
  const sendExamplesPage = async (req: IncomingMessage, res: ServerResponse) => {
    const html = await server.transformIndexHtml(
      req.url ?? options.pageBase,
      examplesPageHtml(options.base),
    )
    send(req, res, html, 'html', {})
  }

  server.middlewares.use((req, res, next) => {
    const pathname = req.url?.split('?')[0] ?? ''
    if (pathname === options.pageBase.slice(0, -1)) {
      res.writeHead(302, { Location: options.pageBase }).end()
      return
    }
    if (!pathname.startsWith(options.pageBase) || !isPageRequest(req)) {
      next()
      return
    }
    sendExamplesPage(req, res).catch(next)
  })
}
