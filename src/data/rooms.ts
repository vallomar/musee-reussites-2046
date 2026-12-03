export type RoomId = 'sante' | 'energie' | 'espace' | 'numerique' | 'alimentation' | 'insolites';

export interface Room {
  id: RoomId;
  name: string;
  emoji: string;
  color: string; // accent colour (used on dark background, contrast-checked)
  intro: string;
  floor: string;
}

export const rooms: Room[] = [
  {
    id: 'sante',
    name: 'Santé et médecine',
    emoji: '🩺',
    color: '#ff8fa3',
    floor: 'Aile Est · niveau 1',
    intro:
      "Des vaccins imprimés au village aux pansements qui préviennent avant l'infection : ici, on a appris à soigner plus tôt, plus près et pour tout le monde.",
  },
  {
    id: 'energie',
    name: 'Énergie et climat',
    emoji: '☀️',
    color: '#ffd166',
    floor: 'Aile Sud · niveau 1',
    intro:
      "Le soleil du Sahel, le vent de l'Atlantique et beaucoup d'entêtement : la salle raconte comment l'humanité a fini par faire la paix avec son thermomètre.",
  },
  {
    id: 'espace',
    name: 'Espace',
    emoji: '🚀',
    color: '#9ad1ff',
    floor: 'Coupole · niveau 3',
    intro:
      "Fusées réutilisables, base lunaire, satellites qui nettoient l'orbite : l'espace est devenu un chantier commun plutôt qu'une course.",
  },
  {
    id: 'numerique',
    name: 'Intelligence artificielle et numérique',
    emoji: '🧠',
    color: '#b8a4ff',
    floor: 'Aile Ouest · niveau 2',
    intro:
      "Des machines qui traduisent toutes les langues, y compris le hassaniya, et des règles pour qu'elles restent au service des humains. Attention : certaines œuvres de cette salle se souviennent de vous.",
  },
  {
    id: 'alimentation',
    name: 'Alimentation et agriculture',
    emoji: '🌾',
    color: '#8be0a4',
    floor: 'Serre · niveau 0',
    intro:
      "Faire pousser des tomates dans le désert, sauver la pêche artisanale, nourrir dix milliards de personnes sans épuiser la Terre : la serre du musée garde les traces de ces victoires très concrètes.",
  },
  {
    id: 'insolites',
    name: 'Inventions insolites',
    emoji: '🦆',
    color: '#ffb385',
    floor: 'Sous-sol · cabinet des curiosités',
    intro:
      "Hommage au Concours Lépine et aux bricoleurs de génie. Elles n'ont pas toutes changé le monde, mais elles l'ont rendu nettement plus drôle.",
  },
];

export const roomById = (id: string) => rooms.find((r) => r.id === id);
