import type { Locale } from '../i18n/config';

type Localized = Record<Locale, string>;

interface Source {
  publisher: string;
  title: string;
  published: string;
  url: string;
  lang: 'es' | 'ca';
  kind: 'article' | 'audio' | 'video';
  status: 'published' | 'draft';
  programme?: string;
  sectionTitle?: string;
  videoId?: string;
  summary: Localized;
}

/** Add a source once, with its original metadata and a caption for each edition. */
export const BARCELONA_SOURCES = {
  'el-intermedio': {
    publisher: 'laSexta',
    programme: 'El Intermedio',
    title: 'El drama de Redouane Mehdi, víctima del racismo inmobiliario - El Intermedio',
    published: '2021-09-22',
    url: 'https://www.youtube.com/watch?v=PLtR_wQKRC0',
    lang: 'es',
    kind: 'video',
    status: 'published',
    videoId: 'PLtR_wQKRC0',
    summary: {
      en: 'Andrea Ropero interviews Redouane about the flat, his friend’s inquiry and his decision to gather evidence. This is the verified laSexta channel’s upload of the interview aired on 15 September.',
      fr: 'Andrea Ropero interroge Redouane sur l’appartement, la démarche de son ami et sa décision de réunir des preuves. La chaîne YouTube vérifiée de laSexta a mis en ligne cet entretien diffusé le 15 septembre.',
      es: 'Andrea Ropero entrevista a Redouane sobre el piso, la consulta de su amigo y su decisión de reunir pruebas. La cuenta oficial verificada de laSexta en YouTube publicó esta entrevista, emitida el 15 de septiembre.',
      ar: 'تحاور أندريا روبيرو رضوان بشأن الشقة، واستفسار صديقه، وقراره جمع الأدلة. نشرت قناة لا سيكستا الموثّقة على يوتيوب هذه المقابلة التي بُثّت في 15 سبتمبر.',
    },
  },
  'la-vanguardia': {
    publisher: 'La Vanguardia',
    title: 'Sanción de 45.000 euros a un propietario de un piso de Barcelona por no alquilárselo a un marroquí',
    published: '2021-08-06',
    url: 'https://www.lavanguardia.com/local/barcelona/20210806/7648051/sancion-45-000-euros-propietario-piso-barcelona-alquilarselo-marroqui.html',
    lang: 'es',
    kind: 'article',
    status: 'published',
    summary: {
      en: 'The original report on Barcelona’s announcement, including the city’s account of the application and Redouane’s account of his flatmate’s visit.',
      fr: 'L’article paru lors de l’annonce de la mairie de Barcelone rapporte le récit municipal de la candidature et celui de Redouane sur la visite de son colocataire.',
      es: 'La crónica del anuncio del Ayuntamiento de Barcelona recoge la versión municipal sobre la solicitud y el relato de Redouane sobre la visita de su compañero de piso.',
      ar: 'تغطية إعلان بلدية برشلونة، وفيها رواية البلدية عن طلب الاستئجار ورواية رضوان عن زيارة زميله في السكن للشقة.',
    },
  },
  'el-pais-2021': {
    publisher: 'El País',
    title: 'Barcelona multa con 45.000 euros a los dueños de un piso por no alquilarlo a un marroquí',
    published: '2021-08-06',
    url: 'https://elpais.com/espana/catalunya/2021-08-06/no-alquilamos-el-piso-a-marroquies.html',
    lang: 'es',
    kind: 'article',
    status: 'published',
    summary: {
      en: 'Reporting from the day of the municipal announcement. The video below the headline features Redouane Mehdi speaking about his experience.',
      fr: 'Un article publié le jour de l’annonce municipale. Dans la vidéo sous le titre, Redouane Mehdi raconte son expérience.',
      es: 'La cobertura del día del anuncio municipal. En el vídeo bajo el titular, Redouane Mehdi habla de su experiencia.',
      ar: 'تغطية نُشرت يوم إعلان البلدية. يظهر رضوان مهدي في الفيديو أسفل العنوان ويتحدث عن تجربته.',
    },
  },
  rtve: {
    publisher: 'RTVE',
    programme: 'Por tres razones',
    title: 'El racismo inmobiliario se paga muy caro',
    published: '2021-08-25',
    url: 'https://www.rtve.es/play/audios/por-tres-razones/racismo-inmobiliario-se-paga-muy-caro-25-08-2021/6076639/',
    lang: 'es',
    kind: 'audio',
    status: 'published',
    summary: {
      en: 'Radio Nacional de España interviews Redouane about rental discrimination in Barcelona. His interview is one segment of the full programme.',
      fr: 'Radio Nacional de España interroge Redouane sur les discriminations à la location à Barcelone. Son entretien constitue une partie de l’émission complète.',
      es: 'Radio Nacional de España entrevista a Redouane sobre la discriminación en el alquiler en Barcelona. La entrevista es uno de los segmentos del programa completo.',
      ar: 'تحاور الإذاعة الوطنية الإسبانية رضوان عن التمييز في استئجار السكن في برشلونة. المقابلة إحدى فقرات الحلقة الكاملة.',
    },
  },
  'el-intermedio-broadcast': {
    publisher: 'laSexta',
    programme: 'El Intermedio',
    title: 'El drama de Redouane Mehdi, víctima del racismo inmobiliario: "Llevo tres años en Barcelona y luché desde el principio por encontrar piso"',
    published: '2021-09-15',
    url: 'https://www.lasexta.com/programas/el-intermedio/andrea-ropero/drama-redouane-mehdi-victima-racismo-inmobiliario-llevo-tres-anos-barcelona-luche-principio-encontrar-piso_20210915614255d90429420001934cd4.html',
    lang: 'es',
    kind: 'video',
    status: 'published',
    summary: {
      en: 'The broadcaster’s original page for Andrea Ropero’s September 2021 interview, with a video and a written account.',
      fr: 'La page originale du diffuseur pour l’entretien d’Andrea Ropero de septembre 2021, avec la vidéo et un compte rendu écrit.',
      es: 'La página original de la entrevista de Andrea Ropero de septiembre de 2021, con el vídeo y una crónica escrita.',
      ar: 'صفحة البثّ الأصلية لمقابلة أندريا روبيرو في سبتمبر 2021، وفيها الفيديو وتغطية مكتوبة.',
    },
  },
  'lasexta-xplica': {
    publisher: 'laSexta',
    programme: 'laSexta Xplica',
    title: 'La denuncia de Redouane, víctima de racismo inmobiliario: "Cuando escuchan tu acento los caseros ya no te responden"',
    published: '2023-05-27',
    url: 'https://www.lasexta.com/programas/sexta-noche/denuncia-redouane-victima-racismo-inmobiliario-cuando-escuchan-acento-caseros-responden_20230527647276496cbd630001ca63a9.html',
    lang: 'es',
    kind: 'video',
    status: 'published',
    summary: {
      en: 'Redouane describes what happened when landlords heard his accent and how Carlos helped him document unequal treatment.',
      fr: 'Redouane décrit les réactions des propriétaires à son accent et explique comment Carlos l’a aidé à consigner les différences de traitement.',
      es: 'Redouane cuenta cómo reaccionaban los caseros al oír su acento y cómo Carlos le ayudó a documentar el trato desigual.',
      ar: 'يصف رضوان ردود فعل المؤجّرين عند سماع لكنته، وكيف ساعده كارلوس على توثيق المعاملة غير المتكافئة.',
    },
  },
  publico: {
    publisher: 'Público',
    sectionTitle: 'Las víctimas de racismo inmobiliario se apoyan en TikTok',
    title: '"No alquilamos el piso a moras": la lucha de la población migrante contra el racismo inmobiliario',
    published: '2025-05-07',
    url: 'https://www.publico.es/economia/vivienda/alquilamos-piso-moras-lucha-poblacion-migrante-racismo-inmobiliario.html',
    lang: 'es',
    kind: 'article',
    status: 'published',
    summary: {
      en: 'Redouane explains why he posts in Arabic and Spanish to reach people with similar experiences.',
      fr: 'Redouane explique pourquoi il publie en arabe et en espagnol pour toucher les personnes qui ont vécu des situations similaires.',
      es: 'Redouane explica por qué publica en árabe y castellano para llegar a personas que han vivido situaciones similares.',
      ar: 'يشرح رضوان سبب نشره بالعربية والإسبانية للوصول إلى أشخاص مرّوا بتجارب مماثلة.',
    },
  },
  'el-pais-2026': {
    publisher: 'El País',
    title: 'Los audios que evidencian el racismo en el alquiler de pisos: “El propietario no quiere a nadie de fuera”',
    published: '2026-02-15',
    url: 'https://elpais.com/espana/catalunya/2026-02-15/los-audios-que-evidencian-el-racismo-en-el-alquiler-de-pisos-el-propietario-no-quiere-a-nadie-de-fuera.html',
    lang: 'es',
    kind: 'article',
    status: 'published',
    summary: {
      en: 'The final two paragraphs of this report cover Redouane’s case and the annulment of the municipal sanction. The article profiles three people. Its lead image shows Yahya Aaboud in Irún.',
      fr: 'Les deux derniers paragraphes de l’article reviennent sur le cas de Redouane et l’annulation de la sanction municipale. Le reportage présente trois personnes. La photo principale montre Yahya Aaboud à Irún.',
      es: 'Los dos últimos párrafos del reportaje abordan el caso de Redouane y la anulación de la sanción municipal. El artículo recoge tres testimonios. La imagen de portada muestra a Yahya Aaboud en Irún.',
      ar: 'تتناول الفقرتان الأخيرتان من التقرير قضية رضوان وإلغاء الجزاء البلدي. يعرض المقال تجارب ثلاثة أشخاص، ويظهر في صورته الرئيسية يحيى عبود في مدينة إيرون.',
    },
  },
} satisfies Record<string, Source>;

export type BarcelonaSourceId = keyof typeof BARCELONA_SOURCES;
export const FEATURED_BARCELONA_SOURCE = 'el-intermedio' satisfies BarcelonaSourceId;
export const BARCELONA_SUPPORT_URL = 'https://provivienda.org/nodiscriminacion/te-han-discriminado/';

interface TimelineEntry {
  id: string;
  when: { period: 'early'; year: string } | { year: string } | { dates: readonly string[] } | { reportedBy: BarcelonaSourceId };
  sources: readonly [BarcelonaSourceId, ...BarcelonaSourceId[]];
  related?: { id: string; label: Localized };
  copy: Record<Locale, { title: string; text: string }>;
}

/** Dates here refer to events, except for entries explicitly dated by publication. */
export const BARCELONA_TIMELINE: readonly TimelineEntry[] = [
  {
    id: 'application',
    when: { period: 'early', year: '2020' },
    sources: ['la-vanguardia'],
    copy: {
      en: { title: 'The application', text: 'Redouane looked for a flat in Barceloneta, close to work. According to the municipal account reported by La Vanguardia, he showed that he had enough income to rent it. The agency said it had selected someone else. The flat was still empty and available weeks later.' },
      fr: { title: 'La candidature', text: 'Redouane cherchait un appartement à la Barceloneta, près de son travail. Selon la version de la mairie rapportée par La Vanguardia, il avait justifié de revenus suffisants. L’agence lui a dit avoir choisi une autre personne. Plusieurs semaines plus tard, l’appartement était toujours vide et disponible.' },
      es: { title: 'La solicitud', text: 'Redouane buscó un piso en la Barceloneta, cerca de su trabajo. Según la versión municipal recogida por La Vanguardia, acreditó ingresos suficientes. La inmobiliaria dijo que había elegido a otra persona. Semanas después, el piso seguía vacío y disponible.' },
      ar: { title: 'طلب الاستئجار', text: 'بحث رضوان عن شقة في برشلونيتا بالقرب من عمله. وبحسب رواية البلدية التي نشرتها لا فانغوارديا، أثبت أن دخله يكفي للاستئجار. قالت الوكالة إنها اختارت شخصاً آخر. وبعد أسابيع ظلت الشقة شاغرة ومتاحة للإيجار.' },
    },
  },
  {
    id: 'second-inquiry',
    when: { period: 'early', year: '2020' },
    sources: ['la-vanguardia', 'el-intermedio', 'lasexta-xplica'],
    copy: {
      en: { title: 'A second inquiry', text: 'His Argentine flatmate, whom Redouane later publicly identified as Carlos, contacted the agency without mentioning their connection. The agency showed Carlos the flat and was willing to rent it to him, Redouane said. The two responses gave him a concrete comparison. In his later television interviews, he described deciding to collect evidence and explained how Carlos helped him gather audio and video recordings.' },
      fr: { title: 'Une seconde demande', text: 'Son colocataire argentin, que Redouane a ensuite présenté publiquement sous le prénom de Carlos, a contacté l’agence sans évoquer leur lien. Selon Redouane, l’agence lui a fait visiter l’appartement et s’est dite prête à le lui louer. Redouane avait désormais deux réponses à comparer. Dans ses entretiens télévisés, il a expliqué sa décision de réunir des preuves et le rôle de Carlos dans la collecte d’enregistrements audio et vidéo.' },
      es: { title: 'Una segunda consulta', text: 'Su compañero de piso argentino, a quien Redouane identificó después públicamente como Carlos, contactó con la agencia sin mencionar la relación entre ambos. Según Redouane, le enseñaron el piso y se mostraron dispuestos a alquilárselo. Las dos respuestas le dieron una comparación concreta. En sus entrevistas televisivas, explicó por qué decidió reunir pruebas y cómo Carlos le ayudó a conseguir grabaciones de audio y vídeo.' },
      ar: { title: 'استفسار ثانٍ', text: 'تواصل زميله الأرجنتيني في السكن مع الوكالة من دون أن يفصح عن صلته به. وذكر رضوان لاحقاً على الملأ أن اسمه كارلوس، وقال إن الوكالة أطلعته على الشقة وأبدت استعدادها لتأجيرها له. أصبح لدى رضوان ردّان يمكنه المقارنة بينهما. وفي مقابلات تلفزيونية لاحقة، شرح قراره جمع الأدلة وكيف ساعده كارلوس في الحصول على تسجيلات صوتية ومرئية.' },
    },
  },
  {
    id: 'complaint',
    when: { year: '2020' },
    sources: ['la-vanguardia'],
    copy: {
      en: { title: 'The complaint', text: 'Redouane took the case to Barcelona’s municipal Office for Non-Discrimination. The office examined his complaint with the municipal housing institute’s anti-harassment and enforcement unit. That referral brought his experience into a formal municipal investigation.' },
      fr: { title: 'Le signalement', text: 'Redouane a saisi le Bureau municipal pour la non-discrimination de Barcelone. Le bureau a examiné sa plainte avec l’unité chargée de la lutte contre le harcèlement et du contrôle au sein de l’institut municipal du logement. Cette démarche a conduit à une enquête municipale.' },
      es: { title: 'La denuncia', text: 'Redouane llevó el caso a la Oficina para la No Discriminación del Ayuntamiento de Barcelona. La oficina examinó su denuncia junto con la Unidad de Disciplina y Antiacoso del Instituto Municipal de la Vivienda y Rehabilitación. Así, su experiencia dio lugar a una investigación municipal.' },
      ar: { title: 'الشكوى', text: 'رفع رضوان قضيته إلى المكتب البلدي لمناهضة التمييز في برشلونة. ودرس المكتب شكواه بالتعاون مع وحدة الرقابة ومكافحة المضايقات في المعهد البلدي للإسكان وإعادة التأهيل. وبهذه الخطوة أصبحت تجربته موضوع تحقيق بلدي.' },
    },
  },
  {
    id: 'sanction',
    when: { dates: ['2021-08-06'] },
    sources: ['la-vanguardia', 'el-pais-2021'],
    related: {
      id: 'judicial-follow-up',
      label: {
        en: 'See the later annulment',
        fr: 'Voir l’annulation ultérieure',
        es: 'Consultar la anulación posterior',
        ar: 'اقرأ عن إلغاء الجزاء لاحقاً',
      },
    },
    copy: {
      en: { title: 'The municipal sanction becomes public', text: 'Barcelona announced a €45,000 administrative sanction involving the owner and the agency. The city described it as its first sanction for direct racial discrimination in the rental process. A court later annulled it, El País reported in February 2026.' },
      fr: { title: 'La mairie rend la sanction publique', text: 'Barcelone a annoncé une sanction administrative de 45 000 € visant le propriétaire et l’agence. La mairie l’a présentée comme sa première sanction pour discrimination raciale directe lors d’une mise en location. El País a rapporté en février 2026 qu’un tribunal l’avait ensuite annulée.' },
      es: { title: 'Se hace pública la sanción municipal', text: 'Barcelona anunció una sanción administrativa de 45.000 euros que afectaba a la propiedad y a la inmobiliaria. El Ayuntamiento la presentó como su primera sanción por discriminación racial directa en el proceso de alquiler. El País informó en febrero de 2026 de que un juzgado la había anulado.' },
      ar: { title: 'إعلان الجزاء البلدي', text: 'أعلنت بلدية برشلونة جزاءً إدارياً بقيمة 45 ألف يورو شمل المالك والوكالة. وقالت البلدية إنه أول جزاء تفرضه بسبب تمييز عنصري مباشر في إجراءات الإيجار. وأفادت إل باييس في فبراير 2026 بأن محكمة ألغته لاحقاً.' },
    },
  },
  {
    id: 'first-interviews',
    when: { dates: ['2021-08-25', '2021-09-15'] },
    sources: ['rtve', 'el-intermedio-broadcast', 'el-intermedio'],
    copy: {
      en: { title: 'Redouane speaks publicly', text: 'RTVE’s Por tres razones interviewed him in August. In September, he spoke with Andrea Ropero on El Intermedio about the flat, his friend’s inquiry and his decision to collect evidence.' },
      fr: { title: 'Redouane prend la parole', text: 'RTVE l’a interrogé en août dans Por tres razones. En septembre, il a parlé avec Andrea Ropero dans El Intermedio de l’appartement, de la démarche de son ami et de sa décision de réunir des preuves.' },
      es: { title: 'Redouane habla públicamente', text: 'Por tres razones, de RTVE, lo entrevistó en agosto. En septiembre habló con Andrea Ropero en El Intermedio sobre el piso, la consulta de su amigo y su decisión de reunir pruebas.' },
      ar: { title: 'رضوان يتحدث علناً', text: 'أُجريت معه مقابلة في أغسطس في برنامج «بور تريس راثونيس» على الإذاعة الإسبانية. وفي سبتمبر، تحدث إلى أندريا روبيرو في برنامج «إل إنترميديو» عن الشقة واستفسار صديقه وقراره جمع الأدلة.' },
    },
  },
  {
    id: 'returning-to-the-story',
    when: { dates: ['2023-05-27'] },
    sources: ['lasexta-xplica'],
    copy: {
      en: { title: 'Returning to the story', text: 'On laSexta Xplica, Redouane recalled how landlords’ attitudes changed after they heard his accent. He spoke about the role Carlos played and how difficult it can be to document unequal treatment.' },
      fr: { title: 'Revenir sur son expérience', text: 'Dans laSexta Xplica, Redouane a raconté comment l’attitude des propriétaires changeait quand ils entendaient son accent. Il a évoqué le rôle de Carlos et la difficulté de documenter les différences de traitement.' },
      es: { title: 'Una nueva mirada al caso', text: 'En laSexta Xplica, Redouane recordó cómo cambiaba la actitud de los caseros al oír su acento. Habló del papel de Carlos y de lo difícil que puede ser documentar el trato desigual.' },
      ar: { title: 'العودة إلى القصة', text: 'استعاد رضوان في برنامج «لا سيكستا إكسبليكا» كيف كانت مواقف المؤجّرين تتغيّر بعد سماع لكنته. وتحدث عن دور كارلوس وعن صعوبة توثيق المعاملة غير المتكافئة.' },
    },
  },
  {
    id: 'judicial-follow-up',
    when: { reportedBy: 'el-pais-2026' },
    sources: ['el-pais-2026'],
    copy: {
      en: { title: 'Judicial follow-up', text: 'El País reported that a court had annulled the municipal sanction. Redouane told the newspaper that the city had failed to submit the audio recordings he had provided with his complaint. The report also says he pursued the criminal route and that it had yet to advance when the article was published.' },
      fr: { title: 'Suivi judiciaire', text: 'El País a rapporté qu’un tribunal avait annulé la sanction municipale. Redouane a expliqué au journal que la mairie n’avait pas transmis les enregistrements audio qu’il avait fournis avec sa plainte. L’article indique aussi qu’il avait engagé une démarche au pénal, qui n’avait pas abouti à la date de publication.' },
      es: { title: 'Seguimiento judicial', text: 'El País informó de que un juzgado había anulado la sanción municipal. Redouane dijo al periódico que el Ayuntamiento no había aportado las grabaciones de audio que él había entregado con su denuncia. El reportaje también señala que acudió a la vía penal y que esta no había prosperado en la fecha de publicación.' },
      ar: { title: 'المتابعة القضائية', text: 'أفادت إل باييس بأن محكمة ألغت الجزاء البلدي. وقال رضوان للصحيفة إن البلدية لم تقدّم التسجيلات الصوتية التي أرفقها بشكواه. وذكر التقرير أيضاً أنه لجأ إلى المسار الجنائي، وأن هذا المسار لم يحرز تقدّماً حتى تاريخ النشر.' },
    },
  },
];

export const publishedBarcelonaSources: Partial<Record<BarcelonaSourceId, Source>> = Object.fromEntries(
  Object.entries(BARCELONA_SOURCES).filter(([, source]) => source.status === 'published'),
);
