/**
 * Traductions courtes (EN / AR) utilisées par le guide hors ligne.
 * Les textes complets des œuvres restent en français (comme sur le site) ;
 * le guide compose ses réponses anglaises et arabes avec ces titres et résumés.
 * Écrites à la main, une fois, au moment du build : aucune traduction automatique à l'exécution.
 */
export const exhibitI18n: Record<string, { en: [string, string]; ar: [string, string] }> = {
  crispr: {
    en: ['CRISPR gene scissors', 'Two researchers show that a bacterial protein can cut DNA at a chosen place, opening the way to treatments for inherited diseases.'],
    ar: ['المقص الجيني كريسبر', 'باحثتان تثبتان أن بروتينًا بكتيريًا يستطيع قص الحمض النووي في موضع محدد، فيفتح الطريق لعلاج أمراض وراثية.'],
  },
  arnm: {
    en: ['Messenger RNA vaccines', 'After decades of overlooked research, mRNA made it possible to design a vaccine in a few weeks during the Covid-19 pandemic.'],
    ar: ['لقاحات الحمض النووي الريبي المرسال', 'بعد عقود من البحث المهمل، سمحت تقنية الحمض الريبي المرسال بتصميم لقاح في أسابيع خلال جائحة كوفيد-19.'],
  },
  toux: {
    en: ['Screening by cough', 'A free app listens to ten seconds of coughing and flags a tuberculosis risk. It works offline on basic phones.'],
    ar: ['الكشف عن طريق السعال', 'تطبيق مجاني يستمع إلى عشر ثوانٍ من السعال وينبه إلى خطر السل، ويعمل دون إنترنت على أبسط الهواتف.'],
  },
  'vaccin-village': {
    en: ['The vaccine printed in the village', 'A shipping container, solar panels and a bio-printer make vaccines on site, without a cold chain.'],
    ar: ['اللقاح المطبوع في القرية', 'حاوية وألواح شمسية وطابعة حيوية تصنع اللقاحات في عين المكان دون سلسلة تبريد.'],
  },
  pansement: {
    en: ['The bandage that warns', 'A bandage changes colour twelve hours before an infection becomes visible. It costs almost nothing and is compostable.'],
    ar: ['الضمادة التي تُنذر', 'ضمادة يتغير لونها قبل اثنتي عشرة ساعة من ظهور العدوى، تكلفتها زهيدة وقابلة للتحلل.'],
  },
  'muraille-verte': {
    en: ['The Great Green Wall', 'The African Union launches a belt of vegetation across the Sahel, from Dakar to Djibouti, to stop the desert. Mauritania takes part from the start.'],
    ar: ['السور الأخضر العظيم', 'الاتحاد الإفريقي يطلق حزامًا نباتيًا عبر الساحل من داكار إلى جيبوتي لوقف التصحر، وموريتانيا مشاركة منذ البداية.'],
  },
  'accord-paris': {
    en: ['The Paris Agreement', 'At COP21 almost every country commits to keeping warming well below 2 °C.'],
    ar: ['اتفاق باريس', 'في مؤتمر COP21 تلتزم كل دول العالم تقريبًا بإبقاء الاحترار دون درجتين مئويتين بوضوح.'],
  },
  'toits-nouakchott': {
    en: ['The solar roofs of Nouakchott', 'Neighbourhood cooperatives cover roofs with panels and share electricity between neighbours; the midday surplus powers schools.'],
    ar: ['الأسطح الشمسية في نواكشوط', 'تعاونيات الأحياء تغطي الأسطح بالألواح وتتبادل الكهرباء بين الجيران، وفائض الظهيرة يغذي المدارس.'],
  },
  'dessalement-nouadhibou': {
    en: ['Fresh water in Nouadhibou', 'A desalination plant powered by Atlantic wind and sun; the brine is no longer dumped at sea.'],
    ar: ['الماء العذب في نواذيبو', 'محطة لتحلية مياه البحر تعمل بالرياح والشمس، ولم يعد المحلول الملحي يُرمى في البحر.'],
  },
  'ciment-respire': {
    en: ['The breathing cement', 'A concrete that absorbs CO₂ from the air as it hardens; buildings slowly become carbon sinks.'],
    ar: ['الإسمنت الذي يتنفس', 'خرسانة تمتص ثاني أكسيد الكربون من الهواء أثناء تصلبها، فتصبح المباني مخازن للكربون.'],
  },
  webb: {
    en: ['The James Webb Space Telescope', 'Launched from Kourou, it unfolds a 6.5-metre golden mirror 1.5 million km from Earth and photographs the first galaxies.'],
    ar: ['تلسكوب جيمس ويب الفضائي', 'أُطلق من كورو، وفتح مرآة ذهبية قطرها 6.5 أمتار على بعد 1.5 مليون كيلومتر، وصوّر أولى المجرات.'],
  },
  'chinguetti-1': {
    en: ['Chinguetti-1, the student satellite', 'A shoebox-sized CubeSat built by students in Nouakchott tracks moving dunes and the seagrass of the Banc d’Arguin.'],
    ar: ['شنقيط-1، القمر الصناعي الطلابي', 'قمر صناعي صغير بحجم علبة أحذية صممه طلاب من نواكشوط، يتابع زحف الكثبان وأعشاب حوض آرغين.'],
  },
  'balai-orbital': {
    en: ['The orbital broom', 'A fleet of small satellites catches space debris with a net and burns it up in the atmosphere; forty countries share the bill.'],
    ar: ['المكنسة المدارية', 'أسطول من الأقمار الصغيرة يلتقط الحطام الفضائي بشبكة ويحرقه في الغلاف الجوي، وتتقاسم أربعون دولة التكلفة.'],
  },
  'base-lunaire': {
    en: ['The shared Moon base', 'Near the Moon’s south pole, the first permanently inhabited base is run jointly; every crew has at least five nationalities.'],
    ar: ['القاعدة القمرية المشتركة', 'قرب القطب الجنوبي للقمر، أول قاعدة مأهولة دائمًا تُدار بشكل مشترك، وكل طاقم يضم خمس جنسيات على الأقل.'],
  },
  'orge-mars': {
    en: ['The first barley field on Mars', 'In a robotic greenhouse on Mars, controlled from Earth, a patch of barley ripens.'],
    ar: ['أول حقل شعير على المريخ', 'في دفيئة آلية على المريخ يُتحكم فيها من الأرض، ينضج مربع من الشعير.'],
  },
  mpesa: {
    en: ['M-Pesa, payment by SMS', 'In Kenya, sending money becomes as easy as sending a text, even without a bank account.'],
    ar: ['إم-بيسا، الدفع عبر الرسائل القصيرة', 'في كينيا أصبح إرسال المال سهلًا كإرسال رسالة قصيرة، حتى دون حساب مصرفي.'],
  },
  alphago: {
    en: ['AlphaGo and move 37', 'A program beats a world Go champion with a move nobody would have played.'],
    ar: ['ألفاغو والنقلة 37', 'برنامج يهزم بطل العالم في لعبة غو بنقلة لم يكن أحد ليلعبها.'],
  },
  'mille-langues': {
    en: ['The translator of a thousand languages', 'A free translator for rarely written languages: Hassaniya, Pulaar, Soninke, Wolof… Elders record tales, children read them in their own language.'],
    ar: ['مترجم الألف لغة', 'مترجم حر للغات قليلة الكتابة: الحسانية والبولارية والسوننكية والولفية… يسجل الكبار الحكايات ويقرؤها الأطفال بلغتهم.'],
  },
  'bouton-pourquoi': {
    en: ['The “Why?” button', 'A law requires every app to show a “Why?” button next to any number: where the data comes from, which rule, who validated it.'],
    ar: ['زر «لماذا؟»', 'قانون يلزم كل تطبيق بعرض زر «لماذا؟» بجانب كل رقم: مصدر البيانات وقاعدة الحساب ومن صادق عليها.'],
  },
  'puce-ampoule': {
    en: ['The computer that uses as much as a light bulb', 'A brain-inspired chip runs a complete AI on 10 watts.'],
    ar: ['الحاسوب الذي يستهلك كمصباح', 'شريحة مستوحاة من الدماغ تشغّل ذكاءً اصطناعيًا كاملًا بعشرة واط فقط.'],
  },
  'serres-brouillard': {
    en: ['The dew greenhouses of Adrar', 'Nets capture the morning dew and earthen greenhouses keep things cool; tomatoes and strawberries grow at the foot of the dunes near Atar.'],
    ar: ['دفيئات الندى في آدرار', 'شباك تلتقط ندى الصباح ودفيئات من الطين تحفظ البرودة، فتنمو الطماطم والفراولة عند الكثبان قرب أطار.'],
  },
  'lait-chamelle': {
    en: ['Travelling camel milk', 'Herders’ cooperatives sun-dry camel milk into powder that travels without a fridge to hospitals worldwide.'],
    ar: ['حليب الإبل المسافر', 'تعاونيات المنمّين تجفف حليب الإبل بالشمس ليصبح مسحوقًا يسافر دون ثلاجة إلى مستشفيات العالم.'],
  },
  'filet-nouadhibou': {
    en: ['The smart net of Nouadhibou', 'A net whose meshes open to let young fish escape, designed with the Imraguen fishermen of the Banc d’Arguin.'],
    ar: ['الشبكة الذكية في نواذيبو', 'شبكة تنفتح عيونها لتترك صغار السمك تفلت، صُممت مع صيادي إيمراغن في حوض آرغين.'],
  },
  'riz-sobre': {
    en: ['The rice that drinks little', 'A rice variety bred in the Senegal River valley tolerates drought and salty water, without GMOs.'],
    ar: ['الأرز قليل الماء', 'صنف من الأرز انتُقي في وادي نهر السنغال يتحمل الجفاف والماء المالح دون تعديل وراثي.'],
  },
  'frigo-argile': {
    en: ['The clay fridge 2.0', 'Two jars, wet sand and a sensor that says when to add water: vegetables keep for three weeks.'],
    ar: ['ثلاجة الطين 2.0', 'جرتان ورمل مبلل ومستشعر ينبه عند الحاجة إلى السقي، فتبقى الخضر ثلاثة أسابيع.'],
  },
  'parapluie-sable': {
    en: ['The sand umbrella', 'An umbrella that blows a light curtain of air to deflect sandstorms; awarded at the Concours Lépine.'],
    ar: ['مظلة الرمل', 'مظلة تنفخ ستارًا خفيفًا من الهواء لتبعد رياح الرمل، فازت بجائزة في مسابقة ليبين.'],
  },
  chaussette: {
    en: ['The sock that finds its twin', 'A slightly magnetic thread in the heel: after the dryer, pairs gather by themselves.'],
    ar: ['الجورب الذي يجد توأمه', 'خيط مغناطيسي خفيف في الكعب يجعل الأزواج تجتمع وحدها بعد المجفف.'],
  },
  'canard-pollution': {
    en: ['The sentinel rubber duck', 'A rubber duck that changes colour when it touches microplastics; schools release thousands in rivers to map pollution.'],
    ar: ['البطة الحارسة', 'بطة مطاطية يتغير لونها عند ملامسة الجسيمات البلاستيكية، تطلقها المدارس في الأنهار لرسم خريطة التلوث.'],
  },
  'velo-lessive': {
    en: ['The washing-machine bicycle', 'Twenty minutes of pedalling, a recycled plastic drum, and the laundry is done.'],
    ar: ['الدراجة الغسالة', 'عشرون دقيقة من التبديل وأسطوانة من البلاستيك المعاد تدويره، فيكتمل الغسيل.'],
  },
  'prompt-obscur': {
    en: ['The obscure prompt', 'The museum’s most mysterious piece: the AI that sent us twenty years into the future. Nobody knows who invented it.'],
    ar: ['الموجّه الغامض', 'أكثر قطع المتحف غموضًا: الذكاء الاصطناعي الذي نقلنا عشرين عامًا إلى المستقبل، ولا أحد يعرف مخترعه.'],
  },
};

export const roomI18n: Record<string, { en: string; ar: string }> = {
  sante: { en: 'Health and medicine', ar: 'الصحة والطب' },
  energie: { en: 'Energy and climate', ar: 'الطاقة والمناخ' },
  espace: { en: 'Space', ar: 'الفضاء' },
  numerique: { en: 'Artificial intelligence and digital', ar: 'الذكاء الاصطناعي والرقمنة' },
  alimentation: { en: 'Food and agriculture', ar: 'الغذاء والزراعة' },
  insolites: { en: 'Unusual inventions', ar: 'اختراعات طريفة' },
};

export const tourI18n: Record<string, { en: [string, string]; ar: [string, string] }> = {
  'inventions-2030': {
    en: ['The inventions of 2030', 'A pivotal decade, when lab ideas reached the streets, villages and even socks.'],
    ar: ['اختراعات 2030', 'عقد حاسم خرجت فيه أفكار المختبرات إلى الشوارع والقرى وحتى إلى الجوارب.'],
  },
  'afrique-invente': {
    en: ['Green Sahara: Africa invents', 'From the Sahel to the Atlantic, successes born in West Africa, often with very little and much collective intelligence.'],
    ar: ['الصحراء الخضراء: إفريقيا تبتكر', 'من الساحل إلى الأطلسي، نجاحات وُلدت في غرب إفريقيا بإمكانات بسيطة وذكاء جماعي كبير.'],
  },
  curiosites: {
    en: ['The cabinet of curiosities', 'A short, cheerful basement tour of Sunday inventors and Concours Lépine geniuses.'],
    ar: ['خزانة الطرائف', 'جولة قصيرة ومرحة في الطابق السفلي بين مخترعي العطل وعباقرة مسابقة ليبين.'],
  },
};
