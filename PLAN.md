# Plan : défi « IA qu'a demander » (Cyberg)

Objectif : un serveur MCP branché sur le vrai site du musée, utilisable par Claude, ChatGPT, Cursor ou un modèle local.

## Choix techniques
- Site : Vite + React (inchangé), déployé sur Vercel (offre gratuite).
- Serveur MCP : SDK officiel TypeScript v2 (`@modelcontextprotocol/server`), révision 2026-07-28 + repli 2025.
  - stdio : `npm run mcp:stdio` · HTTP Streamable : `POST /api/mcp` (fonction Vercel).
- Données partagées : Postgres Supabase (offre gratuite), tables `musee_*` en RLS sans politique,
  accès seulement via des fonctions SQL (verrou par créneau, jetons à usage unique, débit, journal).
  En local : fichier `.data/musee.json` partagé par le site (`npm run dev`) et le serveur stdio. Tests : mémoire.
- Une seule logique métier : `src/data/*`, `src/lib/detective.ts`, `src/lib/slots-logic.ts`, `server/domain/*`.

## Outils
search_exhibits · get_exhibit · list_tours · check_availability · verify_reservation_count (Data Detective)
· book_tour (aperçu → jeton → confirmation) · cancel_reservation (idem). Ressources : salles, règles. Prompts : planifier_visite, guide_2046.

## Sécurité
Clés Bearer (lecteur / réservation), zod strict, jetons de confirmation liés aux paramètres (5 min, usage unique),
neutralisation des injections + balises `<museum_data>`, prénoms masqués, débit partagé en base, plafond 6 places,
idempotence, journal d'audit visible en direct, Origin/Host + CORS, aucune clé réelle dans le dépôt.

## Démo
Page `/mcp` (Concierge IA) : outils listés en direct, journal des appels en temps réel, scénario rejouable depuis le navigateur.
`npm run demo` : le même scénario en ligne de commande, sans clé d'IA. Bouton « Réinitialiser la démo ».

## Design
Refonte complète : tokens CSS, Fraunces + Inter, thème sombre/clair, mobile d'abord, AA, mouvements discrets.
