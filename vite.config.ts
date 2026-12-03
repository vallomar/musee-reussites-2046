/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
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

/**
 * Génère dist/sw.js (service worker du guide hors ligne) avec la liste exacte des fichiers à précacher :
 * la coquille du site + le code atteignable statiquement depuis l'entrée + la page du guide,
 * la base de connaissances et les polices latines. Le Concierge MCP (et son SDK) n'est pas précaché.
 */
function offlineSw(): Plugin {
  let outDir = 'dist'
  const keep = new Set<string>()
  return {
    name: 'musee-offline-sw',
    apply: 'build',
    configResolved(c) {
      outDir = resolve(c.root, c.build.outDir)
    },
    generateBundle(_o, bundle) {
      const chunks = Object.values(bundle).filter((b) => b.type === 'chunk')
      const byName = new Map(chunks.map((c) => [c.fileName, c]))
      const visit = (f: string) => {
        if (keep.has(f)) return
        keep.add(f)
        const c = byName.get(f)
        if (!c || c.type !== 'chunk') return
        c.imports.forEach(visit)
        c.viteMetadata?.importedCss.forEach((x) => keep.add(x))
      }
      for (const c of chunks) {
        if (c.isEntry || (c.facadeModuleId ?? '').includes('/pages/Assistant')) visit(c.fileName)
      }
    },
    closeBundle() {
      const files: string[] = []
      const walk = (d: string) => {
        for (const n of readdirSync(d)) {
          const p = join(d, n)
          if (statSync(p).isDirectory()) walk(p)
          else files.push(p.slice(outDir.length + 1).replaceAll('\\', '/'))
        }
      }
      walk(outDir)
      const pre = files.filter((f) => {
        if (f === 'sw.js' || f === 'robots.txt' || f === 'precache.json') return false
        if (/^icon-.*\.png$/.test(f)) return f === 'icon-192.png'
        if (f.endsWith('.woff2')) return /(inter|fraunces|jetbrains-mono)-latin(-ext)?-wght-normal/.test(f)
        if (f.startsWith('assets/') && (f.endsWith('.js') || f.endsWith('.css'))) return keep.has(f)
        return true
      }).sort()
      const hash = createHash('sha256')
      let bytes = 0
      for (const f of pre) {
        const buf = readFileSync(join(outDir, f))
        bytes += buf.length
        hash.update(f).update(buf)
      }
      const tpl = readFileSync(resolve(outDir, '../scripts/sw-template.js'), 'utf8')
      const sw = tpl
        .replace('__VERSION__', hash.digest('hex').slice(0, 10))
        .replace('__PRECACHE__', JSON.stringify(pre.map((f) => `/${f}`)))
        .replace('__BYTES__', String(bytes))
      writeFileSync(join(outDir, 'sw.js'), sw)
      writeFileSync(join(outDir, 'precache.json'), JSON.stringify({ files: pre.length, bytes, list: pre }, null, 1))
      console.log(`sw.js : ${pre.length} fichiers précachés, ${(bytes / 1024).toFixed(0)} Ko (non compressé)`)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localApi(), offlineSw()],
  test: {
    include: ['src/**/*.test.ts', 'server/**/*.test.ts', 'tests/**/*.test.ts'],
    env: { MUSEE_STORE: 'memory' },
  },
})
