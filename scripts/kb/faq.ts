/**
 * Informations pratiques du musée, écrites à la main dans les trois langues.
 * Uniquement des faits déjà présents sur le site (rien d'inventé : pas d'horaires, pas de prix).
 */
export interface FaqEntry {
  id: string;
  url: string;
  /** mots-clés (FR normalisables) qui aident la recherche, quelle que soit la langue de la question */
  keywords: string;
  fr: [string, string];
  en: [string, string];
  ar: [string, string];
}

export const faq: FaqEntry[] = [
  {
    id: 'faq-reserver',
    url: '/reservations',
    keywords: 'reserver reservation reserve billet place creneau visite guidee inscrire prenom gratuit',
    fr: ['Réserver une visite guidée', "Les visites guidées se réservent sur la page Réservations : choisissez un créneau, indiquez un prénom ou un pseudonyme et le nombre de places (6 au maximum par réservation). Aucun paiement, aucun compte. La réservation a besoin d'Internet."],
    en: ['Booking a guided tour', 'Guided tours are booked on the Bookings page: pick a slot, give a first name or nickname and the number of places (6 at most per booking). No payment, no account. Booking needs an Internet connection.'],
    ar: ['حجز جولة مصحوبة', 'تُحجز الجولات المصحوبة من صفحة الحجوزات: اختر موعدًا واكتب اسمًا أولًا أو اسمًا مستعارًا وعدد الأماكن (6 على الأكثر في الحجز الواحد). لا دفع ولا حساب. الحجز يحتاج إلى الإنترنت.'],
  },
  {
    id: 'faq-verifier',
    url: '/reservations/S-2030-SAM-14/verifier',
    keywords: 'verifier verification places libres chiffre confiance data detective doublon anomalie calcul',
    fr: ['Vérifier le nombre de places libres (Data Detective)', "Chaque nombre de places libres peut être vérifié : on voit les réservations utilisées, la règle de calcul, et on peut rejouer une anomalie (une réservation comptée deux fois)."],
    en: ['Checking the number of free places (Data Detective)', 'Every free-places number can be checked: you see the bookings used, the calculation rule, and you can replay an anomaly (a booking counted twice).'],
    ar: ['التحقق من عدد الأماكن الشاغرة (Data Detective)', 'يمكن التحقق من كل رقم للأماكن الشاغرة: ترى الحجوزات المستعملة وقاعدة الحساب، ويمكنك إعادة عرض خلل (حجز محسوب مرتين).'],
  },
  {
    id: 'faq-fiction',
    url: '/a-propos',
    keywords: 'vrai faux reel fiction imagine invente souvenir futur fait reel 2026 apropos',
    fr: ['Ce qui est vrai, ce qui est imaginé', "Les œuvres datées de 2006 à 2025 sont des faits réels (étiquette « Fait réel »). Les œuvres postérieures sont des « Souvenirs du futur » : inventées mais plausibles, avec des personnes et collectifs fictifs."],
    en: ['What is real, what is imagined', 'Exhibits dated 2006 to 2025 are real facts (label “Fait réel”). Later exhibits are “memories of the future”: invented but plausible, with fictional people and groups.'],
    ar: ['ما هو حقيقي وما هو متخيَّل', 'المعروضات المؤرخة من 2006 إلى 2025 وقائع حقيقية (بطاقة «Fait réel»). أما اللاحقة فهي «ذكريات من المستقبل»: متخيَّلة لكنها معقولة، وأشخاصها وجماعاتها خياليون.'],
  },
  {
    id: 'faq-accessibilite',
    url: '/a-propos',
    keywords: 'accessibilite handicap clavier contraste taille texte animation lecture audio voix langue arabe anglais malvoyant',
    fr: ['Accessibilité du musée', "Navigation complète au clavier, trois tailles de texte, contraste élevé, mode sans animation, interface en français, anglais et arabe, et narration audio des visites guidées par la synthèse vocale du navigateur."],
    en: ['Museum accessibility', 'Full keyboard navigation, three text sizes, high contrast, a no-animation mode, French, English and Arabic interface, and audio narration of guided tours using the browser’s speech synthesis.'],
    ar: ['سهولة الوصول في المتحف', 'تنقل كامل بلوحة المفاتيح، وثلاثة أحجام للنص، وتباين عالٍ، ووضع بلا حركة، وواجهة بالفرنسية والإنجليزية والعربية، وسرد صوتي للجولات عبر قارئ المتصفح.'],
  },
  {
    id: 'faq-donnees',
    url: '/a-propos',
    keywords: 'donnees personnelles vie privee confidentialite traceur compte publicite question stocke',
    fr: ['Données personnelles', "Le musée ne demande aucun compte et n'a ni publicité ni traceur. Les questions posées au guide restent sur votre appareil : elles ne sont ni envoyées, ni enregistrées."],
    en: ['Personal data', 'The museum needs no account and has no ads or trackers. Questions asked to the guide stay on your device: they are neither sent nor stored.'],
    ar: ['البيانات الشخصية', 'لا يطلب المتحف أي حساب، ولا إعلانات ولا متتبعات. الأسئلة التي تطرحها على المرشد تبقى على جهازك: لا تُرسل ولا تُحفظ.'],
  },
  {
    id: 'faq-hors-ligne',
    url: '/assistant',
    keywords: 'hors ligne internet connexion reseau sans mode avion offline guide assistant fonctionne',
    fr: ['Utiliser le guide sans Internet', "Après une première visite en ligne, le guide et les pages principales du musée fonctionnent sans connexion. Seules la réservation et le Concierge IA ont besoin du réseau."],
    en: ['Using the guide without Internet', 'After one online visit, the guide and the main museum pages work without a connection. Only booking and the AI Concierge need the network.'],
    ar: ['استعمال المرشد دون إنترنت', 'بعد زيارة أولى متصلة، يعمل المرشد وصفحات المتحف الرئيسية دون اتصال. الحجز ومرشد الذكاء الاصطناعي وحدهما يحتاجان إلى الشبكة.'],
  },
  {
    id: 'faq-concierge',
    url: '/mcp',
    keywords: 'concierge ia mcp serveur claude chatgpt agent outil intelligence artificielle',
    fr: ['Le Concierge IA (serveur MCP)', "Le musée expose un serveur MCP : un assistant comme Claude ou ChatGPT peut chercher des œuvres, lister les visites et réserver avec confirmation. Il a besoin d'Internet."],
    en: ['The AI Concierge (MCP server)', 'The museum exposes an MCP server: an assistant such as Claude or ChatGPT can search exhibits, list tours and book with confirmation. It needs the Internet.'],
    ar: ['مرشد الذكاء الاصطناعي (خادم MCP)', 'يوفر المتحف خادم MCP: يستطيع مساعد مثل Claude أو ChatGPT البحث في المعروضات وعرض الجولات والحجز مع تأكيد. يحتاج إلى الإنترنت.'],
  },
  {
    id: 'faq-frise',
    url: '/frise',
    keywords: 'frise chronologique annee date quand chronologie periode epoque',
    fr: ['La frise chronologique', 'La frise présente toutes les œuvres de 2006 à 2046, filtrables par salle et par période.'],
    en: ['The timeline', 'The timeline shows every exhibit from 2006 to 2046, filterable by room and period.'],
    ar: ['الخط الزمني', 'يعرض الخط الزمني كل المعروضات من 2006 إلى 2046، مع تصفية حسب القاعة والفترة.'],
  },
  {
    id: 'faq-musee',
    url: '/',
    keywords: 'musee virtuel ouvert horaire adresse ou entrer visiter acces nuit info maurinight',
    fr: ['Le musée', "C'est un musée virtuel : il se visite depuis un navigateur, à tout moment, sans billet. Six salles, une frise de 2006 à 2046 et trois visites guidées."],
    en: ['The museum', 'It is a virtual museum: you visit it in a browser, at any time, without a ticket. Six rooms, a 2006–2046 timeline and three guided tours.'],
    ar: ['المتحف', 'إنه متحف افتراضي: يُزار من المتصفح في أي وقت ودون تذكرة. ست قاعات وخط زمني من 2006 إلى 2046 وثلاث جولات مصحوبة.'],
  },
];
