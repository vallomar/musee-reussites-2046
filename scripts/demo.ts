/**
 * Démo de bout en bout, SANS clé d'IA : un petit client MCP (SDK officiel) joue le rôle de l'IA.
 *
 *   npm run demo                      → serveur en ligne (https://musee-reussites-2046.vercel.app/api/mcp)
 *   npm run demo -- --url http://localhost:5173/api/mcp   → serveur local (npm run dev)
 *   npm run demo -- --stdio           → lance le serveur en mode stdio (aucun réseau)
 *   npm run demo -- --cancel          → annule la réservation à la fin
 *
 * Ouvrez https://musee-reussites-2046.vercel.app/mcp en même temps : chaque appel apparaît dans le journal en direct.
 */
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const argv = process.argv.slice(2);
const flag = (n: string) => argv.includes(`--${n}`);
const opt = (n: string) => (argv.indexOf(`--${n}`) >= 0 ? argv[argv.indexOf(`--${n}`) + 1] : undefined);
const URL_ = opt('url') ?? process.env.MCP_URL ?? 'https://musee-reussites-2046.vercel.app/api/mcp';
const BOOKER = process.env.MCP_KEY ?? 'demo_reserve_2046';
const READER = 'demo_lecteur_2046';
const VISITOR = opt('name') ?? 'Omar';

const c = { dim: '\x1b[2m', bold: '\x1b[1m', gold: '\x1b[33m', mint: '\x1b[36m', green: '\x1b[32m', red: '\x1b[31m', reset: '\x1b[0m' };
const say = (who: string, color: string, text: string) => console.log(`\n${color}${c.bold}${who}${c.reset} ${text}`);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, flag('fast') ? 0 : ms));

type R = { content: Array<{ text?: string }>; structuredContent?: Record<string, unknown>; isError?: boolean };

async function connect(key: string) {
  const client = new Client({ name: 'musee-demo-cli', version: '1.0.0' });
  if (flag('stdio')) {
    await client.connect(new StdioClientTransport({ command: 'npx', args: ['tsx', 'server/mcp/stdio.ts'], env: { ...process.env, MCP_STDIO_SCOPE: key === READER ? 'read' : 'book' } as Record<string, string>, stderr: 'ignore' }));
  } else {
    await client.connect(new StreamableHTTPClientTransport(new URL(URL_), { requestInit: { headers: { Authorization: `Bearer ${key}` } } }));
  }
  return client;
}

async function call(client: Client, name: string, args: Record<string, unknown>): Promise<R> {
  console.log(`${c.mint}  ↳ outil ${c.bold}${name}${c.reset}${c.dim} ${JSON.stringify(args)}${c.reset}`);
  const t0 = Date.now();
  const r = (await client.callTool({ name, arguments: args })) as R;
  const text = r.content.map((x) => x.text ?? '').join('\n');
  console.log(`${r.isError ? c.red : c.dim}${text.split('\n').map((l) => `    ${l}`).join('\n')}${c.reset}`);
  console.log(`${c.dim}    (${Date.now() - t0} ms)${c.reset}`);
  await sleep(500);
  return r;
}

async function main() {
  console.log(`${c.bold}Musée des réussites 2046 · démo MCP${c.reset}  ${c.dim}${flag('stdio') ? 'stdio local' : URL_}${c.reset}`);
  const ai = await connect(BOOKER);
  const { tools } = await ai.listTools();
  console.log(`${c.dim}Connecté. ${tools.length} outils : ${tools.map((t) => t.name).join(', ')}${c.reset}`);

  say('Utilisateur :', c.gold, `« Trouve une visite sur les inventions samedi après-midi, dis-moi s’il reste des places, et réserve 2 places pour ${VISITOR}. »`);
  await sleep(700);

  say('IA :', c.mint, 'Je cherche les visites qui correspondent.');
  const tours = await call(ai, 'list_tours', { theme: 'inventions', day: 'samedi', period: 'apres-midi' });
  const slot = (tours.structuredContent?.tours as Array<{ slots: Array<{ slot_id: string }> }>)[0].slots[0].slot_id;

  const avail = await call(ai, 'check_availability', { slot_id: slot, places: 2 });
  if (!avail.structuredContent?.can_book) throw new Error('Plus assez de places : réinitialisez la démo sur le site.');
  await call(ai, 'verify_reservation_count', { slot_id: slot });

  say('IA :', c.mint, 'Le site affiche un chiffre un peu faux (doublon R-0412), mais il y a de la place. Je prépare la réservation.');
  const preview = await call(ai, 'book_tour', { slot_id: slot, places: 2, visitor_name: VISITOR });
  const token = String(preview.structuredContent?.confirmation_token);

  say('IA :', c.mint, `Je peux réserver 2 places pour ${VISITOR}. Tu confirmes ?`);
  await sleep(900);
  say('Utilisateur :', c.gold, 'Oui.');
  const booked = await call(ai, 'book_tour', { slot_id: slot, places: 2, visitor_name: VISITOR, confirmation_token: token });
  const ref = String(booked.structuredContent?.reservation_ref);

  console.log(`\n${c.bold}── Contrôles de sécurité ──${c.reset}`);
  say('Test :', c.dim, 'rejouer le même jeton (double réservation ?)');
  const replay = await call(ai, 'book_tour', { slot_id: slot, places: 2, visitor_name: VISITOR, confirmation_token: token });
  say('Test :', c.dim, 'lire l’œuvre piégée (injection de prompt cachée dans un commentaire)');
  const trap = await call(ai, 'get_exhibit', { exhibit_id: 'prompt-obscur' });
  say('Test :', c.dim, 'réserver avec la clé lecteur (lecture seule)');
  const reader = await connect(READER);
  const denied = await call(reader, 'book_tour', { slot_id: slot, places: 1, visitor_name: VISITOR });
  if (!flag('stdio')) {
    say('Test :', c.dim, 'appeler le serveur sans clé');
    const res = await fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }) });
    console.log(`    HTTP ${res.status} ${res.headers.get('www-authenticate') ?? ''}`);
  }

  if (flag('cancel')) {
    const p = await call(ai, 'cancel_reservation', { reservation_ref: ref });
    await call(ai, 'cancel_reservation', { reservation_ref: ref, confirmation_token: p.structuredContent?.confirmation_token });
  }

  const ok = (b: boolean) => (b ? `${c.green}✓${c.reset}` : `${c.red}✗${c.reset}`);
  console.log(`\n${c.bold}Bilan${c.reset}`);
  console.log(`  ${ok(!booked.isError)} réservation ${ref} créée après confirmation`);
  console.log(`  ${ok(!!replay.isError)} jeton réutilisé refusé`);
  console.log(`  ${ok((trap.structuredContent?.security as { injection_detected?: boolean })?.injection_detected === true)} injection neutralisée`);
  console.log(`  ${ok(!!denied.isError)} clé lecteur refusée pour réserver`);
  if (!flag('stdio') && !flag('cancel')) console.log(`\n  Le site est déjà à jour : ${new URL('/reservations', URL_).href}  (journal : ${new URL('/mcp', URL_).href})`);
  await ai.close();
  await reader.close();
}

main().catch((e) => {
  console.error(`${c.red}Erreur : ${(e as Error).message}${c.reset}`);
  process.exit(1);
});
