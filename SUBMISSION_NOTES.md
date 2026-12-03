# Ce qu'il faut coller dans les formulaires (nuitdelinfo.com)

> Rappel : une seule URL et un seul fichier (10 Mo max) par dépôt. Un dépôt peut être remplacé jusqu'à la clôture (vendredi 4 décembre, 07:01 GMT).
> Ne jamais mettre d'identifiant personnel : l'application n'en demande aucun.

---

## 1) Sujet national : « Musée des réussites de l'Humanité » (À DÉPOSER EN PREMIER)

**Champ « Adresse » :**

```
https://musee-reussites-2046.vercel.app
```

**Champ « Document » :** `data-detective-rendu.pdf` (optionnel ici, mais il présente aussi le projet et contient le lien du code). Si tu préfères, ne mets rien.

**Texte de présentation (si le formulaire a un champ texte) :**

```
Musée des réussites de l'Humanité (2006-2046), équipe MAURINIGHT (FST, Université de Nouakchott).
Application web sans compte : 6 salles thématiques, 30 œuvres (faits réels avant 2026, « souvenirs du futur » après, dont beaucoup venant de Mauritanie et d'Afrique), frise 2006-2046 filtrable, 3 visites guidées pas à pas avec narration audio, billetterie avec places limitées.
Accessibilité : clavier, focus visible, 3 tailles de texte, contraste élevé, mode sans animation, Lighthouse accessibilité 100, mobile d'abord. Interface FR, EN et AR (droite à gauche).
Code source (MIT) : https://github.com/vallomar/musee-reussites-2046
```

---

## 2) Défi Data Detective (BGH Experts & Conseils)

**Champ « Adresse » :**

```
https://musee-reussites-2046.vercel.app/reservations/S-2030-SAM-14/verifier
```

**Champ « Document » :** `data-detective-rendu.pdf` (2 pages, liens application + code, chemin du contrôle, étapes de rejeu, 3 captures légendées).

**Texte (si le formulaire a un champ texte) :**

```
Application : https://musee-reussites-2046.vercel.app (aucun compte)
Code source : https://github.com/vallomar/musee-reussites-2046 (logique : src/lib/detective.ts, tests : src/lib/detective.test.ts)
Où est le contrôle : Réservations → « Les inventions de 2030, samedi 14:00 » → bouton « Vérifier ce résultat ».
Rejouer : ① voir la règle (40 − 28 = 12) et la table, où R-0412 apparaît deux fois (L04, L06) ; ② « Rejouer le cas » : avant 12, après correction 13, écart +1 ; ③ « Accepter la correction » ou « Laisser à vérifier » avec un motif ; ④ la décision reste visible dans le journal, même après rechargement. Le bouton « Réinitialiser la démo » permet de recommencer.
```
