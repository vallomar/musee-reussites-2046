# Lighthouse et installabilité (PWA)

Mesuré le 3 décembre 2026 avec Lighthouse 12.8.2 (profil mobile par défaut : CPU ralenti 4×, réseau simulé « Slow 4G »),
Chrome headless, sur le build local servi par `vite preview` (machine : Intel Xeon 2,3 GHz, 2 cœurs).

| Page | Performance | Accessibilité | Bonnes pratiques | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| `/assistant` | 95 | 100 | 96 | 1,9 s | 2,4 s | 150 ms | 0 |
| `/` | 98 | 100 | 96 | 1,7 s | 2,1 s | 80 ms | 0 |

- « Bonnes pratiques » 96 : la seule erreur console vient de `/api/site` (404) car `vite preview` ne sert pas les fonctions serverless ; sur Vercel la route existe.
- Lighthouse 12 n’a plus de catégorie « PWA ». L’installabilité a été vérifiée par Chrome lui-même (`Page.getInstallabilityErrors` via le DevTools Protocol, profil non incognito) : **aucune erreur**, l’application est installable (manifeste avec icônes 192/512 px, service worker actif).
- Audit axe-core (WCAG 2.1 A/AA) sur `/assistant` avec réponses affichées, en clair, en sombre, en arabe (RTL) et à 200 % de zoom : **0 violation**.

Pour refaire : `npm run build && npx vite preview --port 4173`, puis `npx lighthouse http://localhost:4173/assistant`.
