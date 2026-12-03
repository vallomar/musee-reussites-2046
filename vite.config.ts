/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from 'vite'

/**
 * En développement, sert aussi /api/mcp et /api/site (les mêmes fonctions que sur Vercel),
 * pour que `npm run dev` donne le site ET le serveur MCP sur http://localhost:5173.
 */
function localApi(): Plugin {
  const routes: Record<string, [string, string]> = {
    '/api/mcp': ['/server/http/mcpHttp.ts', 'handleMcpRequest'],
    '/api/site': ['/server/http/siteApi.ts', 'handleSiteRequest'],
  }
  return {
    name: 'musee-local-api',
    configureServer(server: ViteDevServer) {
      Object.assign(process.env, loadEnv('development', process.cwd(), ''))
      server.middlewares.use(async (req, res, next) => {
        const path = (req.url ?? '').split('?')[0]
        const route = routes[path]
        if (!route) return next()
        try {
          const chunks: Buffer[] = []
          for await (const c of req) chunks.push(c as Buffer)
          const headers = new Headers()
          for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v)
          const request = new Request(`http://${req.headers.host}${req.url}`, {
            method: req.method,
            headers,
            body: ['GET', 'HEAD'].includes(req.method ?? 'GET') ? undefined : Buffer.concat(chunks),
          })
          const mod = await server.ssrLoadModule(route[0])
          const response: Response = await mod[route[1]](request)
          res.statusCode = response.status
          response.headers.forEach((v, k) => res.setHeader(k, v))
          res.end(Buffer.from(await response.arrayBuffer()))
        } catch (e) {
          console.error(e)
          res.statusCode = 500
          res.end('{"error":"internal"}')
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localApi()],
  test: {
    include: ['src/**/*.test.ts', 'server/**/*.test.ts'],
    env: { MUSEE_STORE: 'memory' },
  },
})
