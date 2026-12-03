<div align="center">

<img src="public/favicon.svg" width="88" alt="Logo du musée" />

# Musée des réussites de l’Humanité
### 2006 → 2046 · souvenirs du futur

**Nuit de l’Info 2026** · Sujet national + défi **Data Detective** (BGH Experts & Conseils)
Équipe **MAURINIGHT** · FST, Université de Nouakchott 🇲🇷

[![Démo en ligne](https://img.shields.io/badge/Démo-en%20ligne-ffd166?style=for-the-badge)](https://musee-reussites-2046.vercel.app)
[![Data Detective](https://img.shields.io/badge/🔎%20Data%20Detective-vérifier%20un%20résultat-7ce0d3?style=for-the-badge)](https://musee-reussites-2046.vercel.app/reservations/S-2030-SAM-14/verifier)

![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Tests](https://img.shields.io/badge/tests-10%20%2F%2010-8be0a4)
![Accessibilité](https://img.shields.io/badge/Lighthouse%20a11y-100-8be0a4)
![Licence](https://img.shields.io/badge/licence-MIT-b8a4ff)

</div>

---

> **FR.** Un musée virtuel, ouvert à tous, des inventions, découvertes et aventures humaines entre 2006 et 2046 : six salles thématiques, une frise chronologique, des visites guidées narrées et une billetterie dont **chaque chiffre est vérifiable** (défi *Data Detective*).
>
> **EN.** A virtual, accessible museum of humanity’s successes from 2006 to 2046: themed rooms, a timeline, narrated guided tours and a booking page where **every number can be checked** (*Data Detective* challenge).

**Nuit de l’Info 2026** (Sujet national « Musée des réussites de l’Humanité » + défi **Data Detective** de BGH Experts & Conseils), équipe **MAURINIGHT**, FST, Université de Nouakchott (Mauritanie).

- **Démo en ligne :** https://musee-reussites-2046.vercel.app
- **Contrôle Data Detective (accès direct) :** https://musee-reussites-2046.vercel.app/reservations/S-2030-SAM-14/verifier
- Aucun compte, aucune installation, aucune donnée personnelle.

![Data Detective : avant / après correction](docs/screenshots/2b-replay.png)

## Fonctionnalités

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
- Persistance : `localStorage` (clé `musee-2046:v1`), sans serveur.

### Tests

```bash
npm test
```

`src/lib/detective.test.ts` (Vitest), 10 tests : cas normal, valeur manquante comptée 0, créneau démo **12 → 13** (27 réservées sur 40), détection exacte de R-0412 (L04/L06), **rejeu répété** identique et sans effet de bord, idempotence de la correction, valeur manquante (13 → 12 estimé), valeurs incohérentes, doublon probable, réservation ajoutée par un visiteur (9 → 10).

## Lancer en local

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # tests unitaires Data Detective
npm run build    # build de production dans dist/
npm run preview  # sert le build
```

Node 20 ou plus.

## Stack et choix techniques

- **Vite + React 19 + TypeScript** : application statique, rapide, sans serveur, hébergée gratuitement sur **Vercel** (déploiement automatique à chaque push).
- **React Router** (URLs lisibles, liens profonds ; réécriture SPA dans `vercel.json`).
- Contenu du musée dans des fichiers TypeScript typés (`src/data/`).
- CSS écrit à la main (variables, propriétés logiques pour le RTL), polices libres auto-hébergées (Fraunces, Inter via Fontsource), illustrations en SVG et emoji : aucune image protégée.
- Aucune dépendance payante, aucun traceur, aucune clé d’API.

## Structure

```
src/
  data/        rooms.ts, exhibits.ts (30 œuvres), tours.ts, slots.ts (créneaux + réservations initiales)
  lib/         detective.ts (+ .test.ts), store.ts (état + localStorage), i18n.ts (FR/EN/AR)
  components/  Layout (en-tête, accessibilité, pied de page), ExhibitCard, Trust (badges)
  pages/       Home, Museum (salles, œuvre, frise, à propos), Tours, Reservations, Verifier
```

## Accessibilité

Navigation entièrement au clavier, lien « Aller au contenu », focus toujours visible, titres hiérarchisés, tableaux avec en-têtes et légende, régions `aria-live` pour les résultats, couleurs jamais seules porteuses de sens (icône + texte), contraste AA (mode contraste élevé en plus), `prefers-reduced-motion` respecté (et bouton dédié), conception mobile d’abord (testé à 360-380 px). Lighthouse : Accessibilité 100, Bonnes pratiques 100, SEO 100, Performance ≥ 98.

## Contenu

Les œuvres datées de 2006 à 2025 sont des **faits réels**. Toutes les œuvres postérieures à 2026 sont des **souvenirs du futur** : inventées, plausibles, et leurs auteurs sont fictifs. Les réservations de démonstration utilisent des prénoms fictifs.

## Licence

MIT, voir [LICENSE](LICENSE). © 2026 Équipe MAURINIGHT.
