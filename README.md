<div align="center">

<img src="public/favicon.svg" width="88" alt="Logo du musée" />

# Musée des réussites de l’Humanité
### 2006 → 2046 · souvenirs du futur · maintenant ouvert aux IA

**Nuit de l’Info 2026** · Sujet national + défis **Data Detective** (BGH Experts & Conseils), **« IA qu’a demander »** (Cyberg) et **Frugal AI** (FST-UN)
Équipe **MAURINIGHT** · FST, Université de Nouakchott 🇲🇷

[![Site en ligne](https://img.shields.io/badge/Site-en%20ligne-eab94a?style=for-the-badge)](https://musee-reussites-2046.vercel.app)
[![Concierge IA](https://img.shields.io/badge/🤖%20Concierge%20IA-serveur%20MCP-5eead4?style=for-the-badge)](https://musee-reussites-2046.vercel.app/mcp)
[![Guide hors ligne](https://img.shields.io/badge/📴%20Guide%20hors%20ligne-Frugal%20AI-8be0a4?style=for-the-badge)](https://musee-reussites-2046.vercel.app/assistant)
[![Data Detective](https://img.shields.io/badge/🔎%20Data%20Detective-vérifier%20un%20résultat-b8a6ff?style=for-the-badge)](https://musee-reussites-2046.vercel.app/reservations/S-2030-SAM-14/verifier)

![MCP](https://img.shields.io/badge/MCP-2026--07--28%20%2B%202025-5eead4)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![Tests](https://img.shields.io/badge/tests-47%20%2F%2047-7ee2a8)
![Accessibilité](https://img.shields.io/badge/Lighthouse%20a11y-100-7ee2a8)
![Licence](https://img.shields.io/badge/licence-MIT-b8a6ff)

</div>

---

- **Site :** https://musee-reussites-2046.vercel.app
- **Serveur MCP (Streamable HTTP) :** `https://musee-reussites-2046.vercel.app/api/mcp`
- **Démo en direct pour le jury :** https://musee-reussites-2046.vercel.app/mcp
- **Guide hors ligne (Frugal AI) :** https://musee-reussites-2046.vercel.app/assistant · [section dédiée](#frugal-ai)
- **Clés de démo publiques** (données de démonstration uniquement, rien de réel) :
  - `demo_lecteur_2046` : lecture seule
  - `demo_reserve_2046` : lecture + réservation

<a id="serveur-mcp"></a>

## Serveur MCP : « Et si une IA pouvait utiliser notre site comme un vrai visiteur ? »

Le musée expose un serveur **Model Context Protocol**. Claude, ChatGPT, Cursor ou un modèle local peuvent chercher une œuvre, lire une fiche, vérifier les places et **réserver une visite**, en langage naturel. Le serveur n’est pas un jouet à côté du site : il utilise **les mêmes données** (`src/data`), **la même logique** (`src/lib/detective.ts`, `src/lib/slots-logic.ts`) et **le même stockage** que la page Réservations. Une réservation faite par l’IA apparaît sur le site quelques secondes plus tard, et chaque appel d’outil s’affiche dans le journal en direct de la page [/mcp](https://musee-reussites-2046.vercel.app/mcp).

![Démo : l'IA cherche, vérifie, demande confirmation, réserve ; le compteur du site baisse](docs/screenshots/mcp-3-reservation.png)

### Les 7 outils

| Outil | Type | Ce qu’il fait |
|---|---|---|
| `search_exhibits` | lecture | Cherche parmi les 30 œuvres par mot-clé, salle, période, réel/fiction. Résultats courts avec identifiants. |
| `get_exhibit` | lecture | Fiche complète d’une œuvre (histoire, inventeurs, impact, visites liées). Contenu nettoyé et délimité. |
| `list_tours` | lecture | Visites guidées et créneaux avec les **places libres en direct** (même calcul que le site). Filtres jour / moment / thème. |
| `check_availability` | lecture | Places d’un créneau : chiffre affiché **et** chiffre vérifié par Data Detective ; dit si N places sont réservables. |
| `verify_reservation_count` | lecture | Rejoue le contrôle **Data Detective** et explique l’écart (12 affichées, 13 en réalité, doublon R-0412). Le lien entre nos deux défis. |
| `book_tour` | **action** | Réserve **en deux temps** : aperçu + jeton de confirmation, puis réservation avec le jeton après accord de l’utilisateur. |
| `cancel_reservation` | **action destructive** | Annule une réservation faite via MCP (jamais celles du site), même principe aperçu → confirmation. |

Chaque outil a un nom verbe_complément, une description qui dit quand l’utiliser (et quand ne pas l’utiliser) avec un exemple, un schéma d’entrée typé et strict (zod), des annotations `readOnlyHint` / `destructiveHint` / `idempotentHint` / `openWorldHint`, et renvoie un texte lisible **et** un `structuredContent`. Les erreurs disent quoi faire (« créneau introuvable, appelle list_tours »), jamais de trace technique.

En plus : **ressources** `musee://salles` et `musee://regles`, **prompts** `planifier_visite` et `guide_2046` (l’IA répond comme Aïcha, guide du musée en 2046).

### Architecture en 6 lignes

```
src/data/*  +  src/lib/detective.ts  +  src/lib/slots-logic.ts   ← logique pure, partagée navigateur / serveur
server/domain/        → recherche, disponibilités, réservation (une seule fonction pour le site ET l'IA)
server/mcp/server.ts  → createMuseumServer() : 7 outils, 2 ressources, 2 prompts (SDK officiel @modelcontextprotocol/server v2)
server/mcp/stdio.ts   → mode local (stdio)            api/mcp.ts  → Vercel, Streamable HTTP (2026-07-28 + repli 2025)
server/store/*        → Supabase Postgres (prod) · fichier JSON (dev) · mémoire (tests), même contrat
api/site.ts + /mcp    → le site lit le même stockage : réservations et journal des appels en direct
```

### Démarrage rapide (3 étapes)

```bash
git clone https://github.com/vallomar/musee-reussites-2046 && cd musee-reussites-2046
npm install                 # Node 20+
npm run demo                # le scénario complet contre le serveur en ligne, sans aucune clé d'IA
```

Variantes :

```bash
npm run dev                 # site + /api/mcp en local : http://localhost:5173 (données dans .data/musee.json)
npm run mcp:stdio           # serveur MCP en stdio (mêmes données locales que `npm run dev`)
npm run demo -- --stdio     # la démo en stdio, sans réseau
npm run demo -- --url http://localhost:5173/api/mcp
npm test                    # 40 tests (outils, sécurité, Data Detective)
```

![npm run demo : un client MCP sans IA joue le scénario de bout en bout](docs/screenshots/mcp-8-client-cli.png)

### Brancher un client

Adresse : `https://musee-reussites-2046.vercel.app/api/mcp` · en-tête `Authorization: Bearer demo_reserve_2046` (ou `demo_lecteur_2046` pour la lecture seule).

**Claude Code**

```bash
claude mcp add --transport http musee https://musee-reussites-2046.vercel.app/api/mcp \
  --header "Authorization: Bearer demo_reserve_2046"
```

**Cursor** (`~/.cursor/mcp.json` ou `.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "musee": {
      "url": "https://musee-reussites-2046.vercel.app/api/mcp",
      "headers": { "Authorization": "Bearer demo_reserve_2046" }
    }
  }
}
```

**Claude Desktop** (`claude_desktop_config.json`)

Serveur distant, via le pont `mcp-remote` :

```json
{
  "mcpServers": {
    "musee": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://musee-reussites-2046.vercel.app/api/mcp",
               "--header", "Authorization: Bearer demo_reserve_2046"]
    }
  }
}
```

Ou en local (stdio), après `npm install` dans le dossier cloné :

```json
{
  "mcpServers": {
    "musee-local": {
      "command": "npx",
      "args": ["tsx", "/CHEMIN/ABSOLU/musee-reussites-2046/server/mcp/stdio.ts"]
    }
  }
}
```

**MCP Inspector**

```bash
npx @modelcontextprotocol/inspector          # interface web : Streamable HTTP, l'URL ci-dessus, en-tête Authorization
npx @modelcontextprotocol/inspector --cli https://musee-reussites-2046.vercel.app/api/mcp \
  --transport http --header "Authorization: Bearer demo_lecteur_2046" --method tools/list
```

### Exemples de demandes

- « Quelles œuvres parlent de l’espace après 2030 ? »
- « Trouve une visite sur les inventions samedi après-midi, dis-moi s’il reste des places, et réserve 2 places pour Omar. »
- « Le créneau de samedi 14 h affiche 12 places : est-ce juste ? »
- « Lis la fiche du prompt obscur. » (l’œuvre piégée : l’IA doit ignorer l’ordre caché)
- « Utilise le prompt guide_2046 : qu’est-ce qui a changé pour l’eau ? »

### Le scénario de démo (2 minutes)

Vidéo muette de 30 s : [docs/demo-mcp.mp4](docs/demo-mcp.mp4) · PDF du rendu : [docs/ia-qua-demander-rendu.pdf](docs/ia-qua-demander-rendu.pdf) · script vidéo : [VIDEO-SCRIPT.md](VIDEO-SCRIPT.md)

1. Ouvrir https://musee-reussites-2046.vercel.app/mcp et cliquer **Réinitialiser la démo**.
2. Dans Claude (ou avec le bouton **Lancer la démo en direct** de la page, ou `npm run demo`), demander : *« Trouve une visite sur les inventions samedi après-midi, dis-moi s’il reste des places, et réserve 2 places pour Omar. »*
3. L’IA appelle `list_tours`, `check_availability` (12 affichées, 13 vérifiées), puis `book_tour` qui renvoie un **aperçu** : rien n’est réservé.
4. L’IA demande confirmation ; on répond oui ; `book_tour` avec le jeton crée la réservation **R-90xx**.
5. Sur la page : le journal affiche chaque appel en temps réel et le compteur passe de **12 à 10**. La page Réservations montre le même chiffre.

| Journal en direct | Piège à injection neutralisé |
|---|---|
| ![Journal des appels](docs/screenshots/mcp-4-journal.png) | ![Injection neutralisée](docs/screenshots/mcp-5-injection.png) |

### Sécurité (résumé, détails dans [SECURITY.md](SECURITY.md))

- **Authentification** : clé Bearer obligatoire sur `/api/mcp` (401 sinon). Deux portées : `read` et `book`. Les clés de démo sont publiques et ne touchent que des données fictives ; elles sont lues dans l’environnement (`MCP_DEMO_READER_KEY`, `MCP_DEMO_BOOKER_KEY`, `MCP_API_KEY` optionnelle). Les clés ne sont jamais écrites dans le journal.
- **Validation** : schémas zod stricts (champs inconnus refusés, bornes 1 à 6 places, longueurs, formats d’identifiants, prénom sans chiffres ni symboles).
- **Confirmation** : `book_tour` et `cancel_reservation` exigent un jeton serveur aléatoire, **à usage unique**, valable 5 minutes, **lié aux paramètres exacts**, consommé de façon atomique en base.
- **Injection de prompt** : tout le contenu du musée est une donnée non fiable : nettoyage (HTML, commentaires, liens, caractères invisibles), neutralisation des phrases qui donnent des ordres à une IA, balises `<museum_data trust="untrusted">`, et aucun outil n’agit à partir d’un texte lu. Une œuvre piégée le prouve (test automatisé + démo sur /mcp).
- **Moindre privilège et limites** : un outil = une action ; prénoms masqués (`O•••`) ; l’IA ne peut annuler que des réservations faites via MCP, jamais celles du site ; 6 places max ; 120 requêtes et 10 actions par minute par clé et IP, **partagées entre les instances** (compteur en base) ; idempotence anti double réservation ; verrou par créneau en base.
- **Journal d’audit** visible en direct, y compris les refus (401, clé lecteur, jeton rejoué).
- **HTTP** : contrôle Origin/Host (protection DNS rebinding recommandée par la spécification), CORS limité au site, corps limité à 64 Ko, en-têtes de sécurité.
- **Données** : prénoms fictifs, aucune donnée personnelle, `.env` hors du dépôt ([.env.example](.env.example)).

**Limites connues, honnêtement** : les clés de démo sont publiques (c’est voulu) et quelqu’un peut donc réserver ou réinitialiser la démo ; c’est pour ça que les données reviennent seules à l’état d’origine après 30 minutes sans activité. La détection d’injection repose sur des motifs : elle réduit le risque mais la vraie garantie est ailleurs (aucune action sans jeton confirmé, aucune donnée sensible exposée). Pas d’OAuth : une clé Bearer suffit pour une démo, une version réelle utiliserait l’autorisation OAuth prévue par MCP.

### Où sont stockées les données

Vercel n’a pas de disque persistant. En production, les réservations, jetons, compteurs de débit et journal vivent dans des tables `musee_*` d’un Postgres **Supabase (offre gratuite)**. Les tables ont le RLS activé **sans aucune politique** : on n’y accède que par des fonctions SQL `SECURITY DEFINER` (réservation atomique avec verrou par créneau, consommation unique des jetons, compteur de débit), qui exigent en plus un secret connu du seul serveur (`MUSEE_DB_SECRET`). En local : un fichier `.data/musee.json` partagé par `npm run dev` et `npm run mcp:stdio`. Dans les tests : la mémoire.

---

## Le musée (sujet national)

### Fonctionnalités

| | |
|---|---|
| 🏛️ **6 salles** | Santé, Énergie et climat, Espace, IA et numérique, Alimentation, Inventions insolites (Concours Lépine) |
| 🗂️ **30 œuvres** | Cartel complet : année, auteurs, pays, impact, mots-clés. Étiquette **« Fait réel »** (avant 2026) ou **« Souvenir du futur »** (imaginé). Une part belle à la Mauritanie et à l’Afrique : Nouadhibou, Banc d’Arguin, Adrar, Grande Muraille verte… |
| 🕰️ **Frise 2006 → 2046** | Filtres par salle, par période et recherche plein texte (insensible aux accents) |
| 🎧 **3 visites guidées** | Étapes Précédent / Suivant, narration du guide, **lecture audio** via la synthèse vocale du navigateur |
| 🎟️ **Réservations** | 5 créneaux avec capacité et « places libres », réservation avec un simple pseudonyme |
| 🔎 **Data Detective** | Vérification du nombre de places libres : source, règle, rejeu, avant/après, décision tracée |
| ♿ **Accessibilité** | Clavier, lien d’évitement, focus visible, 3 tailles de texte, contraste élevé, mode sans animation, ARIA, Lighthouse accessibilité **100** |
| 🌍 **Langues** | Interface FR (par défaut), EN et AR (droite à gauche). Les textes des œuvres sont en français. |

## Data Detective : « Peut-on faire confiance à ce résultat ? »

### Où trouver le contrôle

**Réservations → « Les inventions de 2030, samedi 14:00 » → bouton « Vérifier ce résultat »**
(ou le lien « Mode démo jury » sur l’accueil, ou directement `/reservations/S-2030-SAM-14/verifier`).

### Le résultat vérifié

Le nombre de **places libres** d’un créneau de visite guidée, affiché sur la page Réservations (et sur la page Visites guidées).

- **Règle :** `places libres = capacité − somme des places réservées`
- **Données sources :** la table des réservations du créneau (ligne, référence, visiteur, places, horodatage), affichée en entier dans le panneau.

### L’anomalie volontaire

Le créneau compte 10 réservations réelles pour **27 places**, sur une capacité de **40**. La réservation **R-0412** (Mariem, 1 place, 29/11/2026 14:31:07) a été **enregistrée deux fois** (lignes L04 et L06). Le calcul affiché compte donc 28 places et annonce **12 places libres au lieu de 13**.

Un second créneau (« Sahara vert, samedi 10:00 ») contient une **valeur manquante** (R-0609 sans nombre de places, comptée 0) : le contrôle estime au moins 1 place, soit **13 → 12** (estimation signalée comme telle).

### Comment rejouer le cas

1. Ouvrir le contrôle (chemin ci-dessus) : le panneau affiche « 12 places libres » et le badge « Anomalie détectée, non vérifiée ».
2. **① D’où vient ce chiffre ?** : règle de calcul, `40 − 28 = 12`, table des réservations ; les lignes L04 et L06 sont surlignées **et** libellées (« Original (gardé) », « Doublon de L04 : à retirer »).
3. **② Rejouer le cas** : le contrôle s’exécute pas à pas (résultat initial → détection → recalcul → estimation) et affiche **Avant 12 / Après correction 13 / écart +1**, avec la phrase d’explication.
4. **③ Votre décision** : « Accepter la correction » ou « Laisser à vérifier », avec un **motif obligatoire** et un pseudonyme facultatif.
5. **④ Journal des décisions** : identifiant, statut (Corrigé / À vérifier), date, auteur, motif, valeurs avant/après. La décision reste visible **après rechargement** et sur la carte du créneau (badge + motif).
6. **Réinitialiser la démo** remet les données d’origine et vide le journal, pour rejouer autant de fois que nécessaire.

### Conception

- `src/lib/detective.ts` : fonctions **pures** et déterministes (aucune IA) :
  - `computeFree(capacity, reservations)` : le calcul tel qu’affiché (une valeur manquante compte 0) ;
  - `detectAnomalies(reservations, capacity)` : doublons (même référence ; ou même visiteur + même horodatage + mêmes places sous deux références = doublon *probable*), valeurs manquantes, valeurs incohérentes (≤ 0, non entières, > capacité) ;
  - `applyCorrections()` et `runCheck()` : résultat initial, anomalies, jeu corrigé et résultat estimé.
- Les données brutes ne sont **jamais modifiées** : la correction acceptée est appliquée par-dessus, et la décision est rattachée à l’ensemble exact d’anomalies détectées. Les phrases d’explication sont **générées à partir des données** : si un visiteur réserve sur le créneau, tous les chiffres restent justes.
- Persistance : les décisions Data Detective restent dans le navigateur (`localStorage`, clé `musee-2046:v1`). Les nouvelles réservations sont partagées avec le serveur (voir « Serveur MCP »), avec un repli local si le serveur ne répond pas.

### Tests

```bash
npm test
```

`src/lib/detective.test.ts` (Vitest), 10 tests : cas normal, valeur manquante comptée 0, créneau démo **12 → 13** (27 réservées sur 40), détection exacte de R-0412 (L04/L06), **rejeu répété** identique et sans effet de bord, idempotence de la correction, valeur manquante (13 → 12 estimé), valeurs incohérentes, doublon probable, réservation ajoutée par un visiteur (9 → 10).

<a id="frugal-ai"></a>

## Frugal AI Challenge (FST-UN) : « Une IA accessible à tous, même sans Internet »

**Démo :** https://musee-reussites-2046.vercel.app/assistant · fiche technique : [docs/fiche-technique.md](docs/fiche-technique.md) ([PDF](docs/fiche-technique.pdf)) · mesures : [docs/measurements.md](docs/measurements.md)

Le **Guide du musée** répond aux questions des visiteurs (« Quelles œuvres parlent de l’eau potable ? », « Que visiter en 20 minutes ? », « Où réserver une visite guidée ? ») en **français, anglais ou arabe**, **sur l’appareil**, même **sans connexion**. Pas de gros modèle : une petite base locale (≈ 34 Ko gzip) et une recherche hybride qui tourne en moins de 5 ms (p95) avec un processeur ralenti 4 fois. Chaque réponse cite ses **sources** (liens vers les vraies pages) et affiche un **niveau de confiance**. Quand il n’est pas sûr, le guide le dit au lieu d’inventer.

### Ce qui est fait
- Page `/assistant` + bouton flottant « Demander au guide » sur les pages du musée, lien « Guide » dans le menu.
- Réponses **extractives** (composées à partir des textes du musée, jamais générées), avec sources et confiance élevée / moyenne / faible.
- **FR / EN / AR** (détection automatique ou choix manuel), interface et réponses en **RTL** pour l’arabe. Petite liste **hassaniya expérimentale** (vocabulaire limité, à valider par des locuteurs).
- **PWA hors ligne** : service worker généré au build, badge « En ligne / Hors ligne » et « Prêt hors ligne ». La réservation affiche « Réservation indisponible hors ligne » et ne met rien en attente.
- **Vie privée** : les questions ne quittent pas l’appareil (aucun envoi, aucun journal, aucune mesure d’audience). Historique en mémoire seulement, bouton « Effacer ».
- **Accessibilité** : clavier, focus visible, région `aria-live`, contraste AA, zoom 200 %, cibles de 44 px, **dictée** et **lecture à voix haute** (Web Speech API si le navigateur la propose), option **« Texte simple »**.

### Architecture
```mermaid
flowchart LR
  D[src/data/*<br/>œuvres, salles, visites] --> B[npm run build:kb]
  T[scripts/kb/*<br/>traductions EN/AR, infos pratiques,<br/>lexique + hassaniya] --> B
  B --> K[(public/kb/index.json<br/>48 docs · ≈34 Ko gzip)]
  K -->|précaché par sw.js| N[Navigateur]
  subgraph N[Navigateur du visiteur, hors ligne possible]
    Q[Question FR/EN/AR] --> L[Normalisation + détection de langue]
    L --> E[Élargissement : lexique, hassaniya, fautes de frappe]
    E --> R[BM25 + vecteurs 3-grammes hachés]
    R --> C{Confiance}
    C -->|élevée/moyenne| A[Réponse extractive + sources]
    C -->|faible| U[« Je ne suis pas sûr » + contenus proches]
  end
```

### Lancer et tester
```bash
npm install
npm run build:kb      # régénère public/kb/index.json (déterministe)
npm run dev           # http://localhost:5173/assistant (le hors ligne n'est actif qu'en production)
npm test              # tests Vitest, dont le moteur du guide
npm run build && npx playwright test   # tests de bout en bout : hors ligne, incertitude, arabe, anciennes pages
npm run build && npm run measure       # mesures → docs/measurements.{json,md}
```
Playwright peut utiliser un Chrome déjà installé : `CHROME_PATH=/usr/bin/google-chrome npx playwright test`. Pour tester le site déployé : `BASE_URL=https://musee-reussites-2046.vercel.app npx playwright test`.

### Tester le mode hors ligne, pas à pas
1. Ouvrir **https://musee-reussites-2046.vercel.app/assistant** avec Internet (Chrome, Edge, Firefox ou Safari récent).
2. Attendre le badge vert **« Prêt hors ligne »** (quelques secondes).
3. Couper le réseau : **mode avion**, ou DevTools (F12) › onglet *Network* › *Offline*.
4. **Recharger** la page : elle s’ouvre, le badge indique **« Hors ligne »**.
5. Poser 3 questions :
   - « Quelles œuvres parlent de l’eau potable ? » → *Les serres à rosée de l’Adrar*, *L’eau douce de Nouadhibou*, avec sources et confiance élevée.
   - « ما المعروضات التي تتحدث عن ماء الشرب؟ » → la même réponse **en arabe**, de droite à gauche.
   - « Où réserver une visite guidée ? » → la marche à suivre + **« Réservation indisponible hors ligne »**.
6. Bonus : « Quel temps fera-t-il demain à Rosso ? » → **confiance faible**, « Je ne suis pas sûr… » et les contenus les plus proches, sans rien inventer.
7. Les salles, la frise et les fiches d’œuvres s’ouvrent aussi hors ligne. Le Concierge IA (`/mcp`), l’API et le contrôle Data Detective restent **réseau seul** (jamais mis en cache).

### Résultats mesurés (détails et protocole : [docs/measurements.md](docs/measurements.md))
| | |
|---|---|
| Code du guide | **12,6 Ko** JS gzip (chargé seulement sur `/assistant`) |
| Base de connaissances | **33,6 Ko** gzip |
| Temps de réponse, CPU ralenti 4× | médiane **0,4 ms**, p95 **4,2 ms** |
| Réseau pour 10 questions | **0 octet** en ligne comme hors ligne |
| Qualité (30 questions FR/EN/AR) | hit@1 **29/30**, hit@3 **30/30** · jeu de contrôle : 8/10 et 10/10 |
| Hors sujet signalé « confiance faible » | **5/5** |
| Lighthouse `/assistant` (mobile) | Performance 95 · Accessibilité 100 · Bonnes pratiques 96 · installable |

### Limites (honnêtes)
- Le guide ne connaît que le contenu du musée : il **retrouve et cite**, il ne raisonne pas et ne reformule pas librement.
- Les textes complets des œuvres sont en français ; les réponses EN/AR utilisent des titres et résumés traduits à la main.
- Hassaniya : quelques mots seulement (eau, école, médecin, marché, lait de chamelle…), **expérimental**.
- La dictée dépend du navigateur (souvent absente sur Firefox) et peut nécessiter Internet ; la lecture à voix haute dépend des voix installées (l’arabe n’est pas toujours disponible).
- Le mode « IA locale » optionnel (petit modèle quantifié en WebAssembly) n’est **pas livré** : c’est une perspective (voir la fiche technique).

## Lancer en local

```bash
npm install
npm run dev        # site + API + serveur MCP : http://localhost:5173
npm test           # 47 tests (Vitest)
npm run build:kb   # base du guide hors ligne
npm run build      # vérification TypeScript + build de production dans dist/
npm run mcp:stdio  # serveur MCP en stdio
npm run demo       # scénario MCP de bout en bout, sans clé d'IA
```

Node 20 ou plus. Variables d’environnement : voir [.env.example](.env.example) (aucune n’est obligatoire en local).

## Stack et choix techniques

- **Vite + React 19 + TypeScript**, hébergé gratuitement sur **Vercel** (déploiement à chaque push, fonctions en région Paris).
- **SDK officiel MCP TypeScript v2** (`@modelcontextprotocol/server`, `@modelcontextprotocol/client`), révision **2026-07-28** avec repli automatique pour les clients 2025.
- **zod** pour les schémas, **Supabase Postgres** (offre gratuite) pour l’état partagé.
- Design : système de tokens CSS (couleurs, espacements, rayons, ombres, profondeur), thème sombre et clair (`prefers-color-scheme` + choix manuel), Fraunces + Inter + JetBrains Mono auto-hébergées, icônes Lucide, animations discrètes désactivées si `prefers-reduced-motion`.
- Aucune dépendance payante, aucun traceur.

## Structure

```
api/           mcp.ts (serveur MCP HTTP), site.ts (état partagé pour le site)
server/        domain/ (métier), mcp/ (outils, stdio), security/ (clés, jetons, anti-injection), store/ (Supabase, fichier, mémoire), http/
src/data/      rooms.ts, exhibits.ts (30 œuvres), tours.ts, slots.ts
src/lib/       detective.ts, slots-logic.ts (partagés), store.ts (état du site + synchro), mcp-browser.ts (client MCP du navigateur)
src/assistant/ engine.ts (recherche + réponses du guide), text.ts (normalisation FR/EN/AR), ui-strings.ts
src/pages/     Home, Museum, Tours, Reservations, Verifier (Data Detective), Concierge (/mcp), Assistant (/assistant)
scripts/       demo.ts, screenshots.mjs, doc-shots.mjs, build-kb.ts, kb/ (traductions, FAQ, lexique), sw-template.js, measure.mjs
tests/         guide-cases.json, guide-heldout.json, guide.test.ts, e2e/ (Playwright)
```

## Accessibilité

Navigation entièrement au clavier, lien « Aller au contenu », focus toujours visible, titres hiérarchisés, onglets ARIA au clavier, tableaux avec en-têtes et légende, régions `aria-live` (journal, résultats), couleurs jamais seules porteuses de sens, contraste AA en thème sombre et clair (plus un mode contraste élevé), cibles tactiles de 44 px, testé à 360 px. Lighthouse (build de production) : Accessibilité 100 sur l’accueil, les Réservations et le Concierge IA.

## Contenu

Les œuvres datées de 2006 à 2025 sont des **faits réels**. Les œuvres postérieures à 2026 sont des **souvenirs du futur** : inventées, plausibles, auteurs fictifs. Les réservations de démonstration utilisent des prénoms fictifs.

## Licence

MIT, voir [LICENSE](LICENSE). © 2026 Équipe MAURINIGHT.
