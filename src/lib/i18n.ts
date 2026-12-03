import { useStore, type Lang } from './store';

const fr = {
  skip: 'Aller au contenu',
  museum: 'Musée des réussites de l’Humanité',
  years: '2006 – 2046',
  navHome: 'Accueil',
  navRooms: 'Salles',
  navTimeline: 'Frise',
  navTours: 'Visites guidées',
  navBookings: 'Réservations',
  navAbout: 'À propos',
  navAi: 'Concierge IA',
  navGuide: 'Guide',
  askGuide: 'Demander au guide',
  mainNav: 'Navigation principale',
  a11yTools: 'Options d’accessibilité',
  textSize: 'Taille du texte',
  contrast: 'Contraste élevé',
  motion: 'Réduire les animations',
  language: 'Langue',
  heroKicker: 'Souvenirs du futur · 20e Nuit de l’Info',
  heroTitle: 'Nous avons vu 2046. Vite, avant d’oublier…',
  heroText:
    'En tapant n’importe quoi dans le prompt d’une IA obscure, nous avons été projetés vingt ans dans le futur. Nous y avons vu ce que l’humanité a réussi. Nos souvenirs s’effacent : voici le musée que nous avons construit pour les garder.',
  heroCta: 'Entrer dans le musée',
  heroCta2: 'Suivre une visite guidée',
  demoHint: 'Mode démo jury · Data Detective',
  demoHintText: 'Ouvrez Réservations → « Les inventions de 2030, samedi 14:00 » → cliquez sur « Vérifier ce résultat ».',
  demoHintCta: 'Aller directement au contrôle',
  footerFiction:
    'Les œuvres datées après 2026 sont des souvenirs du futur : elles sont imaginées. Les faits antérieurs à 2026 sont réels et signalés comme tels.',
  footerTeam: 'Équipe MAURINIGHT · FST, Université de Nouakchott · Nuit de l’Info 2026',
  contentInFrench: '',
};

type Dict = typeof fr;

const en: Dict = {
  skip: 'Skip to content',
  museum: 'Museum of Humanity’s Successes',
  years: '2006 – 2046',
  navHome: 'Home',
  navRooms: 'Rooms',
  navTimeline: 'Timeline',
  navTours: 'Guided tours',
  navBookings: 'Bookings',
  navAbout: 'About',
  navAi: 'AI Concierge',
  navGuide: 'Guide',
  askGuide: 'Ask the guide',
  mainNav: 'Main navigation',
  a11yTools: 'Accessibility options',
  textSize: 'Text size',
  contrast: 'High contrast',
  motion: 'Reduce motion',
  language: 'Language',
  heroKicker: 'Memories of the future · 20th Nuit de l’Info',
  heroTitle: 'We saw 2046. Quick, before we forget…',
  heroText:
    'By typing anything into an obscure AI prompt, we were thrown twenty years into the future and saw what humanity achieved. Our memories are fading: here is the museum we built to keep them.',
  heroCta: 'Enter the museum',
  heroCta2: 'Take a guided tour',
  demoHint: 'Jury demo mode · Data Detective',
  demoHintText: 'Open Bookings → “Les inventions de 2030, samedi 14:00” → click “Vérifier ce résultat”.',
  demoHintCta: 'Go straight to the check',
  footerFiction:
    'Exhibits dated after 2026 are memories of the future: they are imagined. Facts before 2026 are real and labelled as such.',
  footerTeam: 'Team MAURINIGHT · FST, University of Nouakchott · Nuit de l’Info 2026',
  contentInFrench: 'Exhibit texts are in French.',
};

const ar: Dict = {
  skip: 'انتقل إلى المحتوى',
  museum: 'متحف إنجازات البشرية',
  years: '2006 – 2046',
  navHome: 'الرئيسية',
  navRooms: 'القاعات',
  navTimeline: 'الخط الزمني',
  navTours: 'الجولات المصحوبة',
  navBookings: 'الحجوزات',
  navAbout: 'حول المتحف',
  navAi: 'مرشد الذكاء الاصطناعي',
  navGuide: 'المرشد',
  askGuide: 'اسأل المرشد',
  mainNav: 'التنقل الرئيسي',
  a11yTools: 'خيارات سهولة الوصول',
  textSize: 'حجم النص',
  contrast: 'تباين عالٍ',
  motion: 'تقليل الحركة',
  language: 'اللغة',
  heroKicker: 'ذكريات من المستقبل · ليلة المعلوماتية العشرون',
  heroTitle: 'رأينا عام 2046. بسرعة، قبل أن ننسى…',
  heroText:
    'كتبنا أي شيء في واجهة ذكاء اصطناعي غامض، فوجدنا أنفسنا بعد عشرين عامًا في المستقبل، ورأينا ما حققته البشرية. ذكرياتنا تتلاشى: هذا هو المتحف الذي بنيناه لنحفظها.',
  heroCta: 'ادخل المتحف',
  heroCta2: 'ابدأ جولة مصحوبة',
  demoHint: 'وضع العرض للجنة التحكيم · Data Detective',
  demoHintText: 'افتح الحجوزات ← « Les inventions de 2030, samedi 14:00 » ← اضغط « Vérifier ce résultat ».',
  demoHintCta: 'انتقل مباشرة إلى التحقق',
  footerFiction: 'المعروضات المؤرخة بعد 2026 ذكريات من المستقبل، أي أنها متخيَّلة. أما الوقائع السابقة لـ2026 فهي حقيقية ومشار إليها.',
  footerTeam: 'فريق MAURINIGHT · كلية العلوم والتقنيات، جامعة نواكشوط · ليلة المعلوماتية 2026',
  contentInFrench: 'نصوص المعروضات باللغة الفرنسية.',
};

const dicts: Record<Lang, Dict> = { fr, en, ar };

export function useT() {
  const { settings } = useStore();
  const d = dicts[settings.lang] ?? fr;
  return { t: (k: keyof Dict) => d[k], lang: settings.lang };
}
