/* Service worker du Musée 2046 : généré au build (vite.config.ts → offlineSw), ne pas éditer dist/sw.js.
 * - précache : coquille du site, page du guide, base de connaissances, polices latines
 * - navigations : réseau d'abord (3 s max), sinon la coquille en cache → le site s'ouvre hors ligne
 * - autres fichiers du site : cache d'abord pour le précache, sinon « stale-while-revalidate »
 * - JAMAIS en cache (réseau seul) : /api/*, /mcp, /ia, le contrôle Data Detective (/verifier, /reservations/…/verifier)
 * Aucune question posée au guide ne passe par ici : le guide calcule tout dans la page. */
const VERSION = '__VERSION__';
const PRECACHE = __PRECACHE__;
const PRECACHE_BYTES = __BYTES__;
const CACHE = `musee-${VERSION}`;
const RUNTIME = 'musee-runtime';

const NETWORK_ONLY = [/^\/api\//, /^\/mcp(\/|$)/, /^\/ia(\/|$)/, /^\/verifier(\/|$)/, /^\/reservations\/[^/]+\/verifier/, /^\/sw\.js$/];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k.startsWith('musee-') && k !== CACHE && k !== RUNTIME) await caches.delete(k);
      await self.clients.claim();
      const st = await status();
      for (const c of await self.clients.matchAll()) c.postMessage(st);
    })(),
  );
});

async function status() {
  const c = await caches.open(CACHE);
  const keys = await c.keys();
  return { type: 'status', version: VERSION, ready: keys.length >= PRECACHE.length, bytes: PRECACHE_BYTES, files: PRECACHE.length };
}

self.addEventListener('message', (event) => {
  if (event.data?.type === 'status') event.waitUntil(status().then((s) => event.source?.postMessage(s)));
});

function timeout(ms) {
  return new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms));
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (NETWORK_ONLY.some((re) => re.test(url.pathname))) return; // réseau seul, comportement normal du navigateur

  if (req.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          return await Promise.race([fetch(req), timeout(3000)]);
        } catch {
          const shell = await caches.match('/index.html', { cacheName: CACHE });
          return shell ?? Response.error();
        }
      })(),
    );
    return;
  }

  event.respondWith(
    (async () => {
      const pre = await caches.match(url.pathname, { cacheName: CACHE });
      if (pre) return pre;
      const runtime = await caches.open(RUNTIME);
      const cached = await runtime.match(req);
      const network = fetch(req)
        .then((res) => {
          if (res.ok && res.type === 'basic') void runtime.put(req, res.clone());
          return res;
        })
        .catch(() => cached ?? Response.error());
      if (cached) {
        event.waitUntil(network.then(() => undefined));
        return cached;
      }
      return network;
    })(),
  );
});
