// A promise to customers: change it here if the office can no longer keep it.
const SOON = { ar: 'خلال ساعة في أوقات العمل (من السبت إلى الخميس، 9:00 إلى 17:30)', fr: "dans l'heure, aux heures d'ouverture (du samedi au jeudi, 9h00 à 17h30)" };

const ar = {
  dir: 'rtl', locale: 'ar-DZ-u-nu-latn', other: 'fr', otherName: 'Français', and: ' و',
  tagline: 'برامج العمرة من الجزائر', description: 'برامج العمرة من الجزائر: الفنادق والمواعيد والأسعار حسب الغرفة، مع التسجيل عبر الموقع.',
  skip: 'انتقل إلى المحتوى', menu: 'القائمة الرئيسية',
  nav: { programs: 'البرامج', visas: 'التأشيرات', rites: 'مناسك العمرة', prepare: 'التحضير', faq: 'أسئلة', contact: 'اتصل بنا' },
  registerNow: 'سجّل الآن', seePrograms: 'شاهد البرامج', register: 'سجّل', details: 'الفنادق والأسعار', allPrograms: 'كل البرامج', homePage: 'الصفحة الرئيسية',
  heroTitle: 'عمرتك من الجزائر، برحلة مباشرة', heroText: 'اختر الموعد والفندق والغرفة المناسبة لك، وشاهد السعر قبل أن تسجّل.',
  artLabel: 'رسم للكعبة المشرفة والمعتمرين يطوفون حولها',
  programsTitle: 'برامج العمرة', noPrograms: 'نحضّر البرامج القادمة. عد قريباً للاطلاع عليها.',
  from: 'ابتداءً من', perPerson: 'للشخص', departure: 'الذهاب', dateTbc: 'الموعد قيد التأكيد مع شركة الطيران', closes: 'آخر أجل للتسجيل', closesAt: (d, h) => `${d}، ${h}`, interest: 'سجّل اهتمامك', interestHint: 'سجّل اهتمامك الآن ونتصل بك فور تأكيد موعد الطيران. هذا الطلب لا يلزمك بالحجز.', duration: 'المدة',
  days: (n) => (n === 1 ? 'يوم واحد' : n === 2 ? 'يومان' : n <= 10 ? `${n} أيام` : `${n} يوماً`),
  flight: 'الطيران', direct: 'رحلة مباشرة', indirect: 'رحلة مع توقف', route: 'المسار', madinahHotel: 'فندق المدينة', makkahHotels: 'فنادق مكة', makkahHotel: 'فندق مكة',
  hotelCount: (n) => (n === 1 ? 'فندق واحد' : n === 2 ? 'فندقان للاختيار' : `${n} فنادق للاختيار`),
  rooms: { quint: 'غرفة خماسية', quad: 'غرفة رباعية', triple: 'غرفة ثلاثية', double: 'غرفة ثنائية' },
  meals: { none: 'بدون إطعام', breakfast: 'شامل فطور الصباح بمكة', iftar_or_suhoor: 'شامل إفطار أو سحور بمكة', half_board: 'نصف إقامة', full_board: 'إقامة كاملة' },
  hotelsTitle: 'اختر فندق مكة', hotelsHint: 'الأسعار للشخص الواحد. اضغط على سعر الغرفة لتسجّل فيها.',
  tripTitle: 'مراحل الرحلة', included: 'السعر يشمل', excluded: 'لا يشمل', left: (n) => `المقاعد المتبقية: ${n}`, full: 'اكتملت المقاعد', closed: 'انتهى التسجيل',
  ritesTitle: 'كيف تؤدى العمرة', ritesLead: 'أربعة أعمال بالترتيب.',
  rites: [
    ['الإحرام', 'يغتسل المعتمر ويلبس ثياب الإحرام، ثم ينوي العمرة عند الميقات ويقول: «لبيك اللهم عمرة»، ويكثر من التلبية حتى يبدأ الطواف.'],
    ['الطواف', 'سبعة أشواط حول الكعبة، تبدأ من الحجر الأسود وتنتهي عنده، والكعبة على يسار الطائف. ثم يصلي ركعتين خلف مقام إبراهيم إن تيسّر.'],
    ['السعي', 'سبعة أشواط بين الصفا والمروة، تبدأ من الصفا وتنتهي بالمروة. الذهاب شوط والرجوع شوط.'],
    ['الحلق أو التقصير', 'يحلق الرجل رأسه أو يقصّره، وتقصّر المرأة من شعرها قدر أنملة. وبذلك تتم العمرة ويتحلل المعتمر من إحرامه.'],
  ],
  talbiyahMeaning: '',
  prepareTitle: 'ما تحضّره قبل السفر', documents: 'الوثائق', luggage: 'الحقيبة', documentsHint: 'الشروط قد تتغير، ونؤكد لك القائمة النهائية عند الاتصال.',
  documentList: ['جواز سفر صالح لأكثر من 6 أشهر'],
  luggageList: ['ثياب الإحرام للرجال، ولباس ساتر مريح للنساء', 'حذاء مريح للمشي الطويل', 'أدويتك المعتادة مع الوصفة الطبية', 'مستلزمات نظافة بلا عطر أثناء الإحرام'],
  seo: {
    program: (name, price) => `${name} من الجزائر، ابتداءً من ${price}`, closed: (name) => `${name} من الجزائر`, dates: (d) => `الذهاب: ${d}.`, agency: 'وكالة عداش للأسفار، بئر توتة.',
    visa: (name) => `${name} من الجزائر: الوثائق والطلب`,
  },
  faqTitle: 'أسئلة متكررة',
  faq: (max) => [
    ['ماذا يحدث بعد التسجيل؟', `يظهر لك رقم الطلب على الشاشة، ثم نتصل بك ${SOON.ar} لتأكيد الحجز وشرح الوثائق وطريقة الدفع. إذا كان موعد الرحلة قيد التأكيد نتصل بك فور تأكيده.`],
    ['كيف أدفع؟', 'تدفع تسبيقاً لتأكيد الحجز، والباقي قبل السفر. نؤكد لك المبلغ وآخر أجل عند الاتصال. لا يوجد أي دفع عبر الموقع.'],
    ['هل يمكنني تسجيل عائلتي كلها في طلب واحد؟', `نعم، اكتب عدد الأشخاص في الطلب (إلى غاية ${max} شخصاً)، ونأخذ معلومات كل فرد عند الاتصال.`],
    ['لماذا يختلف السعر حسب الغرفة؟', 'السعر للشخص الواحد. كلما قلّ عدد المقيمين في الغرفة ارتفع السعر للشخص.'],
    ['من أين يُحرم المعتمر؟', 'رحلاتنا تبدأ بالمدينة المنورة، فيكون الإحرام من ميقات أهل المدينة، ذي الحليفة (أبيار علي)، في الطريق إلى مكة.'],
  ],
  mapTitle: 'أين تجدنا', mapHours: 'من السبت إلى الخميس، من 9:00 إلى 17:30', directions: 'الطريق إلى الوكالة', mapLabel: 'موقع عداش للأسفار على خريطة غوغل',
  ctaTitle: 'جاهز لاختيار موعدك؟', ctaText: `سجّل ونتصل بك ${SOON.ar}.`, photosTitle: 'من رحلاتنا ومكتبنا', reviewsTitle: 'ماذا قال المعتمرون', rating: (avg, n) => `${avg} من 5 على غوغل. عدد التقييمات: ${n}.`, reviewsAll: 'كل التقييمات على غوغل', termsTitle: 'الدفع والإلغاء', license: 'ترخيص العمرة رقم', agrement: 'اعتماد رقم', iata: 'رقم IATA', phone: 'الهاتف', whatsapp: 'واتساب', email: 'الإيميل', address: 'العنوان', follow: 'تابعونا', social: { facebook: 'فيسبوك', instagram: 'إنستغرام', google: 'غوغل' },
  waText: 'السلام عليكم، أريد معلومات عن برامج العمرة.', waRef: (ref) => `السلام عليكم، سجّلت في الموقع. رقم طلبي ${ref}.`,
  formTitle: 'سجّل طلب العمرة', formIntro: `املأ الطلب ونتصل بك ${SOON.ar} لتأكيد الحجز. لا يوجد أي دفع عبر الموقع.`, interestIntro: 'املأ الطلب ونتصل بك فور تأكيد موعد الطيران. لا يلزمك بالحجز، ولا يوجد أي دفع عبر الموقع.', chooseProgram: 'اختر البرنامج أولاً', changeProgram: 'تغيير البرنامج',
  tripLegend: 'الرحلة', youLegend: 'معلوماتك', choose: 'اختر',
  fields: { departure: 'تاريخ الذهاب', hotel: 'فندق مكة', room: 'نوع الغرفة', people: 'عدد الأشخاص', name: 'الاسم الكامل', phone: 'رقم الهاتف', city: 'الولاية أو المدينة', passport: 'حالة جواز السفر', notes: 'ملاحظات (اختياري)' },
  passport: { valid: 'صالح لأكثر من 6 أشهر', renewing: 'في طور التجديد', none: 'ليس لدي جواز بعد' },
  consent: 'أوافق على أن تستعمل الوكالة هذه المعلومات للاتصال بي بخصوص طلب العمرة.', leaveEmpty: 'اترك هذه الخانة فارغة',
  submit: 'أرسل الطلب', sending: 'جارٍ الإرسال…', total: 'المجموع التقديري', each: 'السعر للشخص:', alert: 'راجع الخانات المؤشر عليها ثم أعد الإرسال.',
  errors: {
    departure: 'اختر تاريخ الذهاب', hotel: 'اختر الفندق', room: 'اختر نوع الغرفة', roomMissing: 'هذه الغرفة غير متوفرة في هذا الفندق', people: (max) => `أدخل عدداً بين 1 و${max}`, left: (n) => `عدد المقاعد المتبقية: ${n}`,
    name: 'أدخل الاسم الكامل', phone: 'أدخل رقم هاتف صحيحاً', city: 'أدخل الولاية أو المدينة', passport: 'اختر حالة الجواز', consent: 'نحتاج موافقتك حتى نتصل بك',
  },
  noneOpen: ['التسجيل مغلق حالياً', 'لا يوجد برنامج مفتوح للتسجيل الآن. عد قريباً للاطلاع على المواعيد الجديدة.'],
  programClosed: ['التسجيل في هذا البرنامج مغلق', 'اختر برنامجاً آخر من الصفحة الرئيسية.'],
  thanks: ['تم استلام طلبك', `احتفظ برقم الطلب، وسنتصل بك ${SOON.ar} لتأكيد الحجز.`], thanksInterest: 'احتفظ برقم الطلب، وسنتصل بك فور تأكيد موعد الطيران.', thanksWa: 'راسلنا على واتساب', thanksPrepare: 'ماذا أحضّر للسفر؟',
  visa: {
    private: 'عداش للأسفار وكالة خاصة ولا تمثل أي حكومة أو سفارة. قرار منح التأشيرة يعود لسلطات البلد المقصود.', title: 'التأشيرات', lead: 'نحضّر معك ملف التأشيرة ونتابعه. اختر الوجهة لترى الوثائق، ثم أرسل طلبك ونتصل بك.',
    description: 'تحضير ملفات التأشيرة من الجزائر: الوثائق المطلوبة وطلب التأشيرة عبر الموقع.', none: 'لا توجد تأشيرات معروضة الآن. اتصل بنا لمعرفة المتوفر.',
    all: 'كل التأشيرات', see: 'الوثائق والطلب', price: 'السعر', ask: 'اتصل بنا', stay: 'مدة الإقامة', delay: 'مدة المعالجة', documents: 'الوثائق المطلوبة', note: 'معلومة مهمة',
    hint: 'هذه قائمة أولية. السفارة قد تطلب وثائق أخرى وقد تغيّر شروطها، ونؤكد لك القائمة والسعر عند الاتصال. قرار منح التأشيرة يعود للسفارة وحدها.',
    formTitle: 'اطلب التأشيرة', formIntro: 'املأ الطلب ونتصل بك. لا يوجد أي دفع عبر الموقع.',
    files: 'أرفق الوثائق (اختياري)', filesHint: (n, mb, total, days) => `صور JPG أو PNG أو ملفات PDF: إلى غاية ${n} ملفات، ${mb} ميغا لكل ملف و${total} ميغا في المجموع. تراها الوكالة فقط، وتُحذف تلقائياً بعد ${days} يوماً.`,
    fileErrors: { many: 'عدد الملفات كبير', size: 'أحد الملفات كبير أو المجموع كبير', type: 'نقبل صور JPG وPNG وملفات PDF فقط', stored: 'لا يمكن استقبال الوثائق الآن. أرسل الطلب بدونها ونتصل بك.', again: 'اختر الوثائق من جديد' }, travelDate: 'تاريخ السفر التقريبي (اختياري)', dateError: 'أدخل تاريخاً صحيحاً لم يمض بعد',
    consent: 'أوافق على أن تستعمل الوكالة هذه المعلومات والوثائق المرفقة لتحضير طلب التأشيرة والاتصال بي.', thanks: ['تم استلام طلبك', 'احتفظ برقم الطلب، وسنتصل بك على الهاتف لتأكيد الوثائق والسعر.'],
    waText: (name) => `السلام عليكم، أريد معلومات عن ${name}.`,
  },
  app: {
    title: 'تطبيق الوكالة', text: 'ثبّته في هاتفك لتجد البرامج والتأشيرات بضغطة واحدة، ودليل العمرة حتى بدون إنترنت.', button: 'ثبّت التطبيق',
    android: ['على هاتف أندرويد', ['افتح الموقع في متصفح Chrome', 'افتح قائمة المتصفح (النقاط الثلاث)', 'اختر «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق»']],
    iphone: ['على آيفون', ['افتح الموقع في متصفح Safari', 'اضغط زر المشاركة (مربع فيه سهم إلى الأعلى)', 'اختر «إضافة إلى الشاشة الرئيسية»']],
    inApp: 'إذا فتحت الموقع من فيسبوك أو إنستغرام، افتحه أولاً في Chrome أو Safari.',
    offlineForm: 'لا يوجد اتصال بالإنترنت. لم يُرسل الطلب. أعد المحاولة عند عودة الاتصال.',
    tabs: { programs: 'البرامج', visas: 'التأشيرات', guide: 'الدليل', contact: 'اتصل بنا' },
  },
  guide: {
    title: 'دليل المعتمر', description: 'دليل المعتمر: كيف تؤدى العمرة، التلبية، ما تحضّره قبل السفر وأرقام الوكالة.', lead: 'مناسك العمرة وأرقام الوكالة. يبقى هذا الدليل في هاتفك بعد تثبيت التطبيق، ويفتح بدون إنترنت.',
    offline: 'لا يوجد اتصال بالإنترنت. هذا الدليل محفوظ في هاتفك.', retry: 'أعد المحاولة', call: 'اتصل بالوكالة', callHint: 'هذه الأرقام تعمل من السعودية ومن الجزائر.',
  },
  privacy: {
    title: 'سياسة الخصوصية', updated: 'آخر تحديث: 2 جانفي 2027', description: 'ما نجمعه من معلومات في الموقع والتطبيق، ولماذا، وكيف تطلب حذفه.',
    sections: (days) => [
      ['من نحن', ['عداش للأسفار وكالة سياحة وأسفار خاصة في بئر توتة، الجزائر. لا نمثل أي حكومة أو سفارة أو قنصلية. تشمل هذه السياسة موقع addechevoyages.com وتطبيق الوكالة.']],
      ['ما نجمعه', ['عند التسجيل في العمرة: الاسم، الهاتف، الولاية، البرنامج والفندق والغرفة، عدد الأشخاص، حالة جواز السفر (صالح أو لا، دون رقمه)، وملاحظاتك.', 'عند طلب تأشيرة: الاسم، الهاتف، الولاية، عدد الأشخاص، تاريخ السفر، ملاحظاتك، والوثائق التي تختار إرفاقها مثل صورة الجواز.', 'لا نطلب إنشاء حساب، ولا نجمع موقعك الجغرافي ولا جهات الاتصال، ولا نعرض إعلانات في الموقع ولا نستعمل أدوات تتبّع خارجية.', 'نعدّ الزيارات بأنفسنا كأرقام إجمالية لكل يوم: المصدر (مثل فيسبوك أو غوغل) والخطوة التي وصل إليها الزائر. لا نستعمل الكوكيز لذلك ولا نسجّل اسمك أو عنوان جهازك مع هذه الأرقام. يحفظ متصفحك المصدر مؤقتاً حتى تغلق الصفحة.', 'الصفحة الرئيسية تعرض خريطة من Google Maps. عند ظهورها يتصل متصفحك بغوغل، وتطبّق غوغل سياستها على ذلك.']],
      ['لماذا نستعمله', ['للاتصال بك وتحضير ملف العمرة أو التأشيرة الذي طلبته، لا غير. لا نبيع معلوماتك.']],
      ['مع من نشاركه', ['مع الجهات اللازمة لتنفيذ طلبك فقط، مثل السفارة أو مركز التأشيرات وشركة الطيران والفندق.', 'تُحفظ الطلبات عند Hostinger التي تستضيف الموقع، ويصلنا إشعار بكل طلب عبر البريد الإلكتروني (Gmail وOutlook). الوثائق المرفقة لا تُرسل في هذا الإشعار.']],
      ['مدة الحفظ والحماية', [`تُحذف الوثائق المرفقة من الموقع تلقائياً بعد ${days} يوماً. أما معلومات الطلب فنحفظها حتى تطلب حذفها.`, 'تنتقل المعلومات عبر اتصال مشفّر (HTTPS)، ولا يطّلع عليها في الموقع إلا من يملك كلمة سر الإدارة.']],
      ['حذف معلوماتك', ['اتصل بنا أو راسلنا مع رقم طلبك أو رقم هاتفك، ونحذف معلوماتك ووثائقك. يمكنك كذلك طلب نسخة منها أو تصحيحها.']],
    ],
  },
  notFound: ['الصفحة غير موجودة', 'ربما تغيّر الرابط أو انتهى البرنامج.'], refused: ['طلب مرفوض', 'أعد المحاولة من داخل الموقع.'], failure: ['حدث خطأ', 'لم يُحفظ الطلب. أعد المحاولة بعد قليل.'],
};

const fr = {
  dir: 'ltr', locale: 'fr-FR', other: 'ar', otherName: 'العربية', and: ' et ',
  tagline: "Programmes Omra au départ d'Alger", description: "Programmes Omra au départ d'Alger : hôtels, dates et prix par chambre, avec inscription en ligne.",
  skip: 'Aller au contenu', menu: 'Menu principal',
  nav: { programs: 'Programmes', visas: 'Visas', rites: 'Les rites', prepare: 'Préparation', faq: 'Questions', contact: 'Contact' },
  registerNow: "S'inscrire", seePrograms: 'Voir les programmes', register: "S'inscrire", details: 'Hôtels et prix', allPrograms: 'Tous les programmes', homePage: "Page d'accueil",
  heroTitle: "Votre Omra au départ d'Alger, en vol direct", heroText: "Choisissez la date, l'hôtel et la chambre qui vous conviennent, et voyez le prix avant de vous inscrire.",
  artLabel: 'Illustration de la Kaaba et des pèlerins accomplissant le tawaf',
  programsTitle: 'Nos programmes Omra', noPrograms: 'Les prochains programmes sont en préparation. Revenez bientôt.',
  from: 'À partir de', perPerson: 'par personne', departure: 'Départ', dateTbc: 'Date en cours de confirmation avec la compagnie', closes: "Fin des inscriptions", closesAt: (d, h) => `${d} à ${h}`, interest: 'Être prévenu', interestHint: "Laissez-nous votre demande : nous vous appelons dès que la date du vol est confirmée. Elle ne vous engage pas à réserver.", duration: 'Durée',
  days: (n) => (n === 1 ? '1 jour' : `${n} jours`),
  flight: 'Vol', direct: 'Vol direct', indirect: 'Vol avec escale', route: 'Itinéraire', madinahHotel: 'Hôtel à Médine', makkahHotels: 'La Mecque', makkahHotel: 'Hôtel à La Mecque',
  hotelCount: (n) => (n === 1 ? '1 hôtel' : `${n} hôtels au choix`),
  rooms: { quint: 'Chambre quintuple', quad: 'Chambre quadruple', triple: 'Chambre triple', double: 'Chambre double' },
  meals: { none: 'Sans repas', breakfast: 'Petit-déjeuner inclus à La Mecque', iftar_or_suhoor: 'Iftar ou shour inclus à La Mecque', half_board: 'Demi-pension', full_board: 'Pension complète' },
  hotelsTitle: 'Choisissez votre hôtel à La Mecque', hotelsHint: "Prix par personne. Cliquez sur le prix d'une chambre pour vous y inscrire.",
  tripTitle: 'Les étapes du voyage', included: 'Le prix comprend', excluded: 'Non compris', left: (n) => `Places restantes : ${n}`, full: 'Complet', closed: 'Inscriptions closes',
  ritesTitle: "Comment s'accomplit la Omra", ritesLead: "Quatre rites, dans l'ordre.",
  rites: [
    ["L'ihram", "Le pèlerin fait ses grandes ablutions, revêt la tenue d'ihram, puis formule l'intention au miqat en disant « Labbayka Allahoumma Omra ». Il répète la talbiya jusqu'au début du tawaf."],
    ['Le tawaf', "Sept tours autour de la Kaaba, commencés et terminés à la Pierre noire, en gardant la Kaaba à sa gauche. Suivent deux rakaas derrière le Maqam Ibrahim, si possible."],
    ['Le saï', "Sept trajets entre Safa et Marwa, en commençant par Safa et en finissant à Marwa. L'aller compte pour un trajet, le retour pour un autre."],
    ['Le rasage ou la coupe', "L'homme se rase ou se coupe les cheveux, la femme en coupe la longueur d'une phalange. La Omra est alors accomplie et l'état d'ihram prend fin."],
  ],
  talbiyahMeaning: "Me voici, ô Allah, me voici. Me voici, Tu n'as pas d'associé, me voici. La louange, la grâce et la royauté T'appartiennent. Tu n'as pas d'associé.",
  prepareTitle: 'À préparer avant le départ', documents: 'Documents', luggage: 'Bagages', documentsHint: 'Les conditions peuvent changer : nous vous confirmons la liste définitive par téléphone.',
  documentList: ['Passeport valable plus de 6 mois'],
  luggageList: ["Tenue d'ihram pour les hommes, vêtements amples et couvrants pour les femmes", 'Chaussures confortables pour la marche', "Vos médicaments habituels avec l'ordonnance", "Produits d'hygiène sans parfum pour la période d'ihram"],
  seo: {
    program: (name, price) => `${name} depuis Alger, dès ${price}`, closed: (name) => `${name} depuis Alger`, dates: (d) => `Départ : ${d}.`, agency: 'Agence Addeche Voyages, Birtouta.',
    visa: (name) => `${name} depuis l'Algérie : documents et demande`,
  },
  faqTitle: 'Questions fréquentes',
  faq: (max) => [
    ["Que se passe-t-il après l'inscription ?", `Votre numéro de demande s'affiche à l'écran, puis nous vous appelons ${SOON.fr} pour confirmer la réservation et expliquer les documents et le paiement. Si la date du voyage reste à confirmer, nous vous appelons dès qu'elle l'est.`],
    ['Comment payer ?', "Un acompte confirme la réservation, et le reste se règle avant le départ. Nous vous confirmons le montant et la date limite par téléphone. Aucun paiement ne se fait sur le site."],
    ['Puis-je inscrire toute ma famille en une seule demande ?', `Oui. Indiquez le nombre de personnes (jusqu'à ${max}) ; nous prendrons les informations de chacun par téléphone.`],
    ['Pourquoi le prix change-t-il selon la chambre ?', 'Le prix est par personne. Moins il y a de personnes dans la chambre, plus le prix par personne augmente.'],
    ["Où se met-on en état d'ihram ?", "Nos voyages commencent par Médine. L'ihram se prend donc au miqat de Médine, Dhoul Houlayfa (Abyar Ali), sur la route de La Mecque."],
  ],
  mapTitle: 'Où nous trouver', mapHours: 'Du samedi au jeudi, de 9h00 à 17h30', directions: "Itinéraire vers l'agence", mapLabel: 'Addeche Voyages sur Google Maps',
  ctaTitle: 'Prêt à choisir votre date ?', ctaText: `Inscrivez-vous et nous vous appelons ${SOON.fr}.`, photosTitle: 'Nos voyages et notre agence', reviewsTitle: 'Ce que disent les pèlerins', rating: (avg, n) => `${avg.toLocaleString('fr-FR')} sur 5 sur Google, ${n} avis.`, reviewsAll: 'Tous les avis sur Google', termsTitle: 'Paiement et annulation', license: 'Licence Omra n°', agrement: 'Agrément n°', iata: 'Code IATA', phone: 'Téléphone', whatsapp: 'WhatsApp', email: 'E-mail', address: 'Adresse', follow: 'Suivez-nous', social: { facebook: 'Facebook', instagram: 'Instagram', google: 'Google' },
  waText: 'Bonjour, je souhaite des informations sur vos programmes Omra.', waRef: (ref) => `Bonjour, je me suis inscrit(e) sur le site. Mon numéro de demande est ${ref}.`,
  formTitle: 'Inscription à la Omra', formIntro: `Remplissez la demande et nous vous appelons ${SOON.fr} pour confirmer la réservation. Aucun paiement ne se fait sur le site.`, interestIntro: "Remplissez la demande et nous vous appelons dès que la date du vol est confirmée. Elle ne vous engage pas, et aucun paiement ne se fait sur le site.", chooseProgram: "Choisissez d'abord le programme", changeProgram: 'Changer de programme',
  tripLegend: 'Le voyage', youLegend: 'Vos informations', choose: 'Choisir',
  fields: { departure: 'Date de départ', hotel: 'Hôtel à La Mecque', room: 'Type de chambre', people: 'Nombre de personnes', name: 'Nom et prénom', phone: 'Téléphone', city: 'Wilaya ou ville', passport: 'Passeport', notes: 'Remarques (facultatif)' },
  passport: { valid: 'Valable plus de 6 mois', renewing: 'En cours de renouvellement', none: "Je n'ai pas encore de passeport" },
  consent: "J'accepte que l'agence utilise ces informations pour me contacter au sujet de ma demande de Omra.", leaveEmpty: 'Laissez ce champ vide',
  submit: 'Envoyer la demande', sending: 'Envoi…', total: 'Total estimé', each: 'Prix par personne :', alert: 'Vérifiez les champs signalés, puis renvoyez la demande.',
  errors: {
    departure: 'Choisissez la date de départ', hotel: "Choisissez l'hôtel", room: 'Choisissez le type de chambre', roomMissing: "Cette chambre n'est pas proposée dans cet hôtel", people: (max) => `Indiquez un nombre entre 1 et ${max}`, left: (n) => `Places restantes : ${n}`,
    name: 'Indiquez votre nom complet', phone: 'Indiquez un numéro de téléphone valide', city: 'Indiquez votre wilaya ou ville', passport: "Indiquez l'état de votre passeport", consent: 'Nous avons besoin de votre accord pour vous contacter',
  },
  noneOpen: ['Les inscriptions sont fermées', "Aucun programme n'est ouvert pour le moment. Revenez bientôt pour les nouvelles dates."],
  programClosed: ['Ce programme est fermé aux inscriptions', "Choisissez un autre programme sur la page d'accueil."],
  thanks: ['Votre demande est enregistrée', `Conservez ce numéro. Nous vous appelons ${SOON.fr} pour confirmer la réservation.`], thanksInterest: 'Conservez ce numéro. Nous vous appelons dès que la date du vol est confirmée.', thanksWa: 'Nous écrire sur WhatsApp', thanksPrepare: 'Que préparer pour le voyage ?',
  visa: {
    private: "Addeche Voyages est une agence privée et ne représente aucun gouvernement ni ambassade. La décision revient aux autorités du pays de destination.", title: 'Visas', lead: 'Nous préparons et suivons votre dossier de visa. Choisissez la destination pour voir les documents, puis envoyez votre demande : nous vous rappelons.',
    description: "Préparation de dossiers de visa depuis l'Algérie : documents demandés et demande en ligne.", none: 'Aucun visa affiché pour le moment. Contactez-nous pour connaître les disponibilités.',
    all: 'Tous les visas', see: 'Documents et demande', price: 'Prix', ask: 'Nous consulter', stay: 'Durée du séjour', delay: 'Délai de traitement', documents: 'Documents demandés', note: 'À savoir',
    hint: "Liste indicative. L'ambassade peut demander d'autres pièces ou changer ses conditions ; nous vous confirmons la liste et le prix par téléphone. La décision d'accorder le visa appartient à l'ambassade seule.",
    formTitle: 'Demander le visa', formIntro: "Remplissez la demande et nous vous appelons. Aucun paiement ne se fait sur le site.",
    files: 'Joindre les documents (facultatif)', filesHint: (n, mb, total, days) => `Photos JPG ou PNG, ou fichiers PDF : ${n} fichiers au plus, ${mb} Mo chacun et ${total} Mo au total. Seule l'agence les voit ; ils sont supprimés automatiquement après ${days} jours.`,
    fileErrors: { many: 'Trop de fichiers', size: 'Un fichier ou le total est trop volumineux', type: 'Seuls les fichiers JPG, PNG et PDF sont acceptés', stored: 'Les documents ne peuvent pas être reçus pour le moment. Envoyez la demande sans eux et nous vous appelons.', again: 'Sélectionnez de nouveau vos documents' }, travelDate: 'Date de voyage approximative (facultatif)', dateError: 'Indiquez une date valide et à venir',
    consent: "J'accepte que l'agence utilise ces informations et les documents joints pour préparer ma demande de visa et me contacter.", thanks: ['Votre demande est enregistrée', 'Conservez ce numéro. Nous vous appellerons pour confirmer les documents et le prix.'],
    waText: (name) => `Bonjour, je souhaite des informations sur : ${name}.`,
  },
  app: {
    title: "L'application de l'agence", text: "Installez-la sur votre téléphone : les programmes et les visas en un geste, et le guide de la Omra même sans internet.", button: "Installer l'application",
    android: ['Sur Android', ['Ouvrez le site dans Chrome', 'Ouvrez le menu du navigateur (les trois points)', "Choisissez « Ajouter à l'écran d'accueil » ou « Installer l'application »"]],
    iphone: ['Sur iPhone', ['Ouvrez le site dans Safari', 'Touchez le bouton de partage (un carré avec une flèche vers le haut)', "Choisissez « Sur l'écran d'accueil »"]],
    inApp: "Si vous avez ouvert le site depuis Facebook ou Instagram, ouvrez-le d'abord dans Chrome ou Safari.",
    offlineForm: "Pas de connexion internet. La demande n'a pas été envoyée. Réessayez quand la connexion revient.",
    tabs: { programs: 'Programmes', visas: 'Visas', guide: 'Guide', contact: 'Contact' },
  },
  guide: {
    title: 'Guide du pèlerin', description: "Guide du pèlerin : les rites de la Omra, la talbiya, la préparation du voyage et les numéros de l'agence.", lead: "Les rites de la Omra et les numéros de l'agence. Une fois l'application installée, ce guide reste sur votre téléphone et s'ouvre sans internet.",
    offline: 'Pas de connexion internet. Ce guide est enregistré sur votre téléphone.', retry: 'Réessayer', call: "Appeler l'agence", callHint: "Ces numéros fonctionnent depuis l'Arabie saoudite et depuis l'Algérie.",
  },
  privacy: {
    title: 'Politique de confidentialité', updated: 'Mise à jour : 2 janvier 2027', description: "Les informations recueillies sur le site et dans l'application, leur usage et comment demander leur suppression.",
    sections: (days) => [
      ['Qui sommes-nous', ["Addeche Voyages est une agence de voyages privée située à Birtouta, Alger. Elle ne représente aucun gouvernement, ambassade ou consulat. Cette politique couvre le site addechevoyages.com et l'application de l'agence."]],
      ['Ce que nous recueillons', ["Inscription à la Omra : nom, téléphone, wilaya, programme, hôtel et chambre, nombre de personnes, état du passeport (valable ou non, sans son numéro) et vos remarques.", "Demande de visa : nom, téléphone, wilaya, nombre de personnes, date de voyage, vos remarques et les documents que vous choisissez de joindre, comme une photo du passeport.", "Aucun compte n'est demandé. Nous ne recueillons ni votre position ni vos contacts, n'affichons pas de publicité sur le site et n'utilisons aucun outil de suivi externe.", "Nous comptons nous-mêmes les visites, sous forme de totaux par jour : la provenance (Facebook ou Google, par exemple) et l'étape atteinte. Ce comptage n'utilise pas de cookie et n'enregistre ni votre nom ni l'adresse de votre appareil. Votre navigateur garde la provenance jusqu'à la fermeture de la page.", "La page d'accueil affiche une carte Google Maps. Quand elle s'affiche, votre navigateur contacte Google, qui applique sa propre politique."]],
      ['Pourquoi', ["Uniquement pour vous contacter et préparer le dossier de Omra ou de visa demandé. Nous ne vendons pas vos informations."]],
      ['Avec qui nous les partageons', ["Seulement avec les organismes nécessaires à votre demande : ambassade ou centre de visas, compagnie aérienne, hôtel.", "Les demandes sont conservées chez Hostinger, qui héberge le site, et chacune nous est signalée par e-mail (Gmail et Outlook). Les documents joints ne figurent pas dans cet e-mail."]],
      ['Durée et protection', [`Les documents joints sont supprimés du site automatiquement après ${days} jours. Les informations de la demande sont conservées jusqu'à ce que vous demandiez leur suppression.`, "Les informations transitent par une connexion chiffrée (HTTPS) et ne sont visibles sur le site qu'avec le mot de passe de l'administration."]],
      ['Supprimer vos informations', ["Appelez-nous ou écrivez-nous avec votre numéro de demande ou de téléphone, et nous supprimerons vos informations et vos documents. Vous pouvez aussi en demander une copie ou une correction."]],
    ],
  },
  notFound: ['Page introuvable', 'Le lien a peut-être changé ou le programme est terminé.'], refused: ['Demande refusée', 'Réessayez depuis le site.'], failure: ['Une erreur est survenue', "La demande n'a pas été enregistrée. Réessayez dans un instant."],
};

export const L = { ar, fr };

/** Text in the visitor's language; Arabic when the agency left the French empty. */
export const tr = (v, lang) => v?.[lang] || v?.ar || '';

export const money = (n, lang, currency) => `${n.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')} ${currency[lang]}`;

/** "9 و10 فيفري 2027": the month is written once when every date shares it. */
export function dateList(dates, lang) {
  const fmt = (d, o) => new Intl.DateTimeFormat(L[lang].locale, { ...o, timeZone: 'UTC' }).format(new Date(d));
  const whole = { day: 'numeric', month: 'long', year: 'numeric' };
  if (dates.length > 1 && dates.every((d) => d.slice(0, 7) === dates[0].slice(0, 7))) {
    return `${dates.map((d) => Number(d.slice(8))).join(L[lang].and)} ${fmt(dates[0], { month: 'long', year: 'numeric' })}`;
  }
  return dates.map((d) => fmt(d, whole)).join(L[lang].and);
}
