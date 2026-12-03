export interface TourStep {
  exhibitId: string;
  narration: string;
}

export interface Tour {
  id: string;
  title: string;
  emoji: string;
  duration: string;
  audience: string;
  pitch: string;
  guide: string;
  steps: TourStep[];
}

export const tours: Tour[] = [
  {
    id: 'inventions-2030',
    title: 'Les inventions de 2030',
    emoji: '🕰️',
    duration: '45 min',
    audience: 'Tout public, dès 8 ans',
    guide: 'Aïcha, guide du musée',
    pitch:
      "Une décennie charnière : celle où les idées des labos sont sorties dans la rue, dans les villages et même dans les chaussettes.",
    steps: [
      { exhibitId: 'serres-brouillard', narration: "Commençons par une tomate. Oui, une tomate, mais cueillie au pied d'une dune, en 2028. Regardez les filets : ils boivent la rosée du matin." },
      { exhibitId: 'toits-nouakchott', narration: "Levez les yeux vers les toits de Nouakchott. En 2029, des voisins ont décidé de s'échanger le soleil. Le surplus de midi allume les écoles." },
      { exhibitId: 'chinguetti-1', narration: "Ce petit cube a été construit par des étudiants. Depuis l'orbite, il surveille les dunes et les herbiers du Banc d'Arguin." },
      { exhibitId: 'vaccin-village', narration: "Un conteneur, du soleil, une imprimante. Le vaccin n'a plus besoin de voyager : c'est le laboratoire qui vient au village." },
      { exhibitId: 'balai-orbital', narration: "Pendant ce temps, là-haut, quarante pays passent le balai. L'orbite devient un bien commun." },
      { exhibitId: 'chaussette', narration: "Et pour finir sur une note légère : la chaussette qui retrouve sa jumelle. Toutes les révolutions ne font pas de bruit." },
    ],
  },
  {
    id: 'afrique-invente',
    title: "Sahara vert : l'Afrique invente",
    emoji: '🌍',
    duration: '40 min',
    audience: 'Tout public',
    guide: 'Moussa, guide du musée',
    pitch:
      "Du Sahel à l'Atlantique, un parcours à travers les réussites nées en Afrique de l'Ouest, souvent avec trois fois rien et beaucoup d'intelligence collective.",
    steps: [
      { exhibitId: 'muraille-verte', narration: "Tout commence en 2007 avec une idée immense : une muraille verte à travers le continent. La Mauritanie en est dès le départ." },
      { exhibitId: 'mpesa', narration: "La même année, au Kenya, l'argent se met à voyager par SMS. L'Afrique invente la banque mobile avant le reste du monde." },
      { exhibitId: 'filet-nouadhibou', narration: "Direction Nouadhibou. Avec les pêcheurs imraguen, on invente un filet qui laisse partir les jeunes poissons." },
      { exhibitId: 'lait-chamelle', narration: "Le lait de chamelle séché au soleil voyage désormais jusqu'aux hôpitaux du monde entier." },
      { exhibitId: 'mille-langues', narration: "Écoutez : un conte en hassaniya, traduit en direct. Plus aucune langue n'est trop petite pour Internet." },
      { exhibitId: 'dessalement-nouadhibou', narration: "Nous terminons au bord de l'eau, une eau douce produite par le vent et le soleil, sans rien rejeter en mer." },
    ],
  },
  {
    id: 'curiosites',
    title: 'Le cabinet des curiosités',
    emoji: '🦆',
    duration: '25 min',
    audience: 'Familles et esprits curieux',
    guide: 'Le canard sentinelle (en personne)',
    pitch:
      "Une visite courte et joyeuse au sous-sol, chez les inventeurs du dimanche et les génies du Concours Lépine.",
    steps: [
      { exhibitId: 'parapluie-sable', narration: "Ouvrez le parapluie… et le sable passe à côté. Merci, monsieur le professeur." },
      { exhibitId: 'canard-pollution', narration: "C'est moi ! Lâché dans une rivière, je change de couleur si l'eau contient du plastique." },
      { exhibitId: 'velo-lessive', narration: "Vingt minutes de pédalage, une lessive propre et des mollets en acier." },
      { exhibitId: 'prompt-obscur', narration: "Et voici la pièce la plus mystérieuse : l'IA qui nous a envoyés en 2046. Son inventeur ? Donnée manquante. À vérifier…" },
    ],
  },
];

export const tourById = (id: string) => tours.find((t) => t.id === id);
