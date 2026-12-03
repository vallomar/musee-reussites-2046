# Script de la vidéo de démo (3 minutes) · Frugal AI Challenge

Préparation : Chrome sur téléphone (ou fenêtre étroite), https://musee-reussites-2046.vercel.app/assistant ouvert **une fois avec Internet** jusqu’au badge « Prêt hors ligne ». DevTools prêts (onglet Network) si vous filmez sur ordinateur. Thème clair pour la lisibilité.

| Temps | À l’écran | Voix off (proposée) |
|---|---|---|
| **0:00 – 0:30** Problème | Une visiteuse devant l’accueil du musée, réseau faible (icône 1 barre, puis mode avion). | « À Nouakchott comme ailleurs, Internet est souvent lent ou coupé. Une visiteuse veut savoir quelles œuvres voir, en français ou en arabe. Un chatbot dans le cloud ne lui répondra pas. » |
| **0:30 – 1:00** Solution | Page `/assistant` : badges « En ligne » et « Prêt hors ligne », note « Vos questions restent sur votre appareil ». | « Notre guide n’utilise pas de gros modèle. Il cherche dans une petite base locale de 34 Ko, construite à partir des données du musée, et compose une réponse avec ses sources. Tout se passe sur l’appareil. » |
| **1:00 – 1:30** Intégration au musée | Montrer le lien « Guide » du menu, le bouton « Demander au guide » sur une fiche d’œuvre, puis cliquer une source d’une réponse : elle ouvre la vraie page de l’œuvre. | « Le guide fait partie du musée : il cite les vraies œuvres, les salles et les visites guidées, et chaque source ouvre la page correspondante. » |
| **1:30 – 2:00** Démo en ligne | Taper : **« Quelles œuvres parlent de l’eau potable ? »** → serres à rosée de l’Adrar, eau douce de Nouadhibou, confiance élevée. Puis **« Que visiter en 20 minutes ? »** → parcours de 4 œuvres. Activer « Texte simple », cliquer « Lire à voix haute ». | « Réponse en moins de 5 millisecondes, avec la confiance affichée. En texte simple, les phrases sont plus courtes, et le guide peut lire la réponse à voix haute. » |
| **2:00 – 2:45** Hors ligne + mesures | **Mode avion** (ou DevTools › Network › Offline), recharger : badge « Hors ligne ». Taper en arabe : **« ما المعروضات التي تتحدث عن ماء الشرب؟ »** → réponse en arabe, de droite à gauche. Puis **« Où réserver une visite guidée ? »** → « Réservation indisponible hors ligne ». Puis **« Quel temps fera-t-il demain à Rosso ? »** → confiance faible, « Je ne suis pas sûr ». Ouvrir le panneau « Mesures ». | « Sans réseau, tout fonctionne pareil, en arabe aussi. La réservation, qui a besoin du serveur, le dit clairement. Hors sujet, le guide avoue qu’il ne sait pas au lieu d’inventer. Nos mesures : 12,6 Ko de code, 0 octet réseau par question, 29 bonnes premières réponses sur 30. » |
| **2:45 – 3:00** Limites et conclusion | Écran de fin : URL de la démo et du dépôt GitHub. | « Limites : le guide ne connaît que le musée, et le hassaniya reste expérimental. Faire mieux avec moins : une IA utile, privée et accessible, même sans Internet. » |

Questions exactes à taper, dans l’ordre :
1. Quelles œuvres parlent de l’eau potable ?
2. Que visiter en 20 minutes ?
3. *(hors ligne)* ما المعروضات التي تتحدث عن ماء الشرب؟
4. *(hors ligne)* Où réserver une visite guidée ?
5. *(hors ligne)* Quel temps fera-t-il demain à Rosso ?

Conseils : filmer en 1080p, police agrandie (A+), durée totale ≤ 3:00, mettre la vidéo sur YouTube en « non répertoriée ».
