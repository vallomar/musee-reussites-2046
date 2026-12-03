/**
 * Génère public/kb/index.json : la base de connaissances locale du « Guide du musée ».
 * Déterministe (même entrée → même fichier, pas d'horodatage). Lancer : npm run build:kb
 *
 * Sources : src/data/* (œuvres, salles, visites, créneaux) + scripts/kb/* (traductions courtes,
 * infos pratiques, lexique). Le champ visitorNote des œuvres (contenu non fiable) est volontairement exclu.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { exhibits } from '../src/data/exhibits.js';
import { rooms } from '../src/data/rooms.js';
import { tours } from '../src/data/tours.js';
import { slots } from '../src/data/slots.js';
import { charVector, quantize, stem, tokenize, normalize } from '../src/assistant/text.js';
import type { KbDoc, KbIndex } from '../src/assistant/types.js';
import { exhibitI18n, roomI18n, tourI18n } from './kb/translations.js';
import { faq } from './kb/faq.js';
import { lexicon, hassaniya } from './kb/lexicon.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const docs: KbDoc[] = [];


for (const e of exhibits) {
  const tr = exhibitI18n[e.id];
  if (!tr) throw new Error(`Traduction manquante pour l'œuvre ${e.id}`);
  const room = rooms.find((r) => r.id === e.room)!;
  const label = e.real ? 'Fait réel' : 'Souvenir du futur';
  docs.push({
    id: `oeuvre:${e.id}`,
    type: 'exhibit',
    url: `/oeuvres/${e.id}`,
    title: { fr: e.title, en: tr.en[0], ar: tr.ar[0] },
    summary: { fr: e.description, en: tr.en[1], ar: tr.ar[1] },
    meta: {
      year: e.year,
      room: e.room,
      roomName: { fr: room.name, ...roomI18n[e.room] },
      real: e.real,
      inventor: e.inventor,
      country: e.country,
      impact: e.impact,
      emoji: e.emoji,
    },
    text: `${e.title}. ${e.year}. ${label}. Salle ${room.name}. ${e.description} Inventeur : ${e.inventor}. Pays : ${e.country}. Impact : ${e.impact} Mots-clés : ${e.tags.join(', ')}.`,
    extra: `${tr.en[0]} ${tr.en[1]} ${tr.ar[0]} ${tr.ar[1]} ${roomI18n[e.room].en} ${roomI18n[e.room].ar}`,
  });
}

for (const r of rooms) {
  const list = exhibits.filter((e) => e.room === r.id).sort((a, b) => a.year - b.year);
  docs.push({
    id: `salle:${r.id}`,
    type: 'room',
    url: `/salles/${r.id}`,
    title: { fr: `Salle ${r.name}`, en: `Room: ${roomI18n[r.id].en}`, ar: `قاعة ${roomI18n[r.id].ar}` },
    summary: {
      fr: `${r.intro} (${r.floor}, ${list.length} œuvres.)`,
      en: `${list.length} exhibits: ${list.map((e) => exhibitI18n[e.id].en[0]).join(', ')}.`,
      ar: `${list.length} معروضات: ${list.map((e) => exhibitI18n[e.id].ar[0]).join('، ')}.`,
    },
    meta: { room: r.id, emoji: r.emoji, exhibits: list.map((e) => e.id) },
    text: `Salle ${r.name}. ${r.floor}. ${r.intro} Œuvres : ${list.map((e) => e.title).join(', ')}.`,
    extra: `${roomI18n[r.id].en} room ${roomI18n[r.id].ar} قاعة`,
  });
}

for (const t of tours) {
  const tr = tourI18n[t.id];
  const sl = slots.filter((s) => s.tourId === t.id);
  const minutes = parseInt(t.duration, 10);
  const stepTitles = t.steps.map((s) => exhibits.find((e) => e.id === s.exhibitId)!.title);
  docs.push({
    id: `visite:${t.id}`,
    type: 'tour',
    url: `/visites/${t.id}`,
    title: { fr: `Visite guidée « ${t.title} »`, en: `Guided tour “${tr.en[0]}”`, ar: `جولة «${tr.ar[0]}»` },
    summary: {
      fr: `${t.pitch} Durée ${t.duration}, ${t.audience.toLowerCase()}, avec ${t.guide}.`,
      en: `${tr.en[1]} ${minutes} min, ${t.steps.length} stops.`,
      ar: `${tr.ar[1]} المدة ${minutes} دقيقة، ${t.steps.length} محطات.`,
    },
    meta: {
      minutes,
      emoji: t.emoji,
      exhibits: t.steps.map((s) => s.exhibitId),
      slots: sl.map((s) => ({ id: s.id, label: s.label, capacity: s.capacity })),
    },
    text: `Visite guidée ${t.title}. Durée ${t.duration} minutes. ${t.audience}. Guide : ${t.guide}. ${t.pitch} Étapes : ${stepTitles.join(', ')}. Créneaux à réserver : ${sl.map((s) => s.label).join(', ')}. Parcours visite.`,
    extra: `${tr.en[0]} ${tr.en[1]} tour ${tr.ar[0]} ${tr.ar[1]} جولة`,
  });
}

for (const f of faq) {
  docs.push({
    id: f.id,
    type: 'faq',
    url: f.url,
    title: { fr: f.fr[0], en: f.en[0], ar: f.ar[0] },
    summary: { fr: f.fr[1], en: f.en[1], ar: f.ar[1] },
    meta: {},
    text: `${f.fr[0]}. ${f.fr[1]} ${f.keywords}`,
    extra: `${f.en[0]} ${f.en[1]} ${f.ar[0]} ${f.ar[1]}`,
  });
}

for (const d of docs) d.vec = quantize(charVector(tokenize(`${d.title.fr} ${d.text} ${d.extra}`)));

function buildLex(groups: Array<[string, string[]]>, frenchToFrench: boolean) {
  const out: Record<string, string[]> = {};
  for (const [frTerms, syns] of groups) {
    const targets = [...new Set(tokenize(frTerms))];
    // les termes français d'un groupe s'élargissent aussi entre eux (eau → rosée, dessalement…)
    if (frenchToFrench) for (const key of targets) out[key] = [...new Set([...(out[key] ?? []), ...targets.filter((x) => x !== key)])].sort();
    for (const s of syns) {
      for (const key of normalize(s).split(' ').filter(Boolean).map(stem)) {
        out[key] = [...new Set([...(out[key] ?? []), ...targets])].sort();
      }
    }
  }
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
}

const body = { docs, lexicon: buildLex(lexicon, true), hassaniya: buildLex(hassaniya, false) };
const version = createHash('sha256').update(JSON.stringify(body)).digest('hex').slice(0, 12);
const index: KbIndex = { version, dim: 256, ...body };

const out = resolve(root, 'public/kb/index.json');
mkdirSync(dirname(out), { recursive: true });
const json = JSON.stringify(index);
writeFileSync(out, json);
console.log(
  `KB ${version}: ${docs.length} documents, ${Object.keys(index.lexicon).length} entrées de lexique, ` +
    `${Object.keys(index.hassaniya).length} hassaniya · ${(json.length / 1024).toFixed(1)} Ko brut, ${(gzipSync(json).length / 1024).toFixed(1)} Ko gzip → public/kb/index.json`,
);
