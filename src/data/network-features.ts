/**
 * Editorial features in the organisations directory (PJ-11).
 * Every fact is checked against the source linked next to it — see docs/sources.md.
 * These start as "External resource". They show "Network member" only once an
 * authorised representative registers (claiming the feature key) and is approved.
 */
import type { Locale } from '../i18n/config';

type L = Record<Locale, string>;
type LP = Record<Locale, readonly string[]>;

export interface Source { label: string; url: string; date: string; lang: string }
export interface TimelineEvent { date: string; dateLabel?: L; title: L; text: L; source: Source }

export interface Feature {
  key: string;
  slug: string;
  name: string;
  type: 'ond' | 'ngo' | 'migrant_led' | 'housing' | 'research';
  country: string;
  region?: string;
  /** BCP 47 codes, displayed with Intl.DisplayNames in the visitor's language. */
  languages: readonly string[];
  website: string;
  serviceArea: L;
  eligibility: L;
  services: L;
  howToAsk: L;
  contact: { phone?: string; whatsapp?: string; email?: string; url?: string; address?: string };
  checked: string;
  feature?: { title: L; paragraphs: LP; sources: readonly Source[] };
  resources?: readonly { title: L; url: string; lang: string }[];
  timeline?: { title: L; events: readonly TimelineEvent[] };
  relatedRedouane?: boolean;
}

const PROVIVIENDA_REPORT = 'https://provivienda.org/nodiscriminacion/wp-content/uploads/2025/07/Voces-contra-el-racismo-inmobiliario-2024.pdf';
export const PROVIVIENDA_PASSAGE = `${PROVIVIENDA_REPORT}#page=28`;
const DESCA_JAN = 'https://observatoridesca.org/ca/noticies/lobservatori-desca-acompanyem-el-hamid-en-la-seva-denuncia-a-diverses-agencies-immobiliaries-per-racisme-a-mataro';
const DESCA_FEB = 'https://observatoridesca.org/ca/noticies/fi-de-la-impunitat-del-racisme-immobiliari-primera-multa-de-la-generalitat-a-una-immobiliaria-per-practiques-discriminatories';
const DESCA_OCT = 'https://observatoridesca.org/ca/noticies/una-agencia-immobiliaria-porta-el-hamid-als-tribunals-com-a-represalia-despres-duna-denuncia-per-racisme';

export const CEDRE_URL = 'https://igualdadynodiscriminacion.igualdad.gob.es/servicio-de-asistencia-a-victimas-de-discriminacion/';
const LEAFLET = (n: string) => `https://igualdadynodiscriminacion.igualdad.gob.es/wp-content/uploads/2024/05/diptico_FSG_diciembre2023_${n}.pdf`;
export const CEDRE_LEAFLETS = [
  { lang: 'ar', label: 'العربية', url: LEAFLET('arabe') },
  { lang: 'fr', label: 'Français', url: LEAFLET('frances') },
  { lang: 'en', label: 'English', url: LEAFLET('ingles') },
  { lang: 'es', label: 'Español', url: LEAFLET('espanol') },
] as const;
export const PROVIVIENDA_GUIDE = 'https://provivienda.org/nodiscriminacion/te-han-discriminado-al-buscar-o-mantener-una-vivienda/';
export const PROVIVIENDA_BUZON = 'https://provivienda.org/nodiscriminacion/te-han-discriminado/';
export const OND_URL = 'https://ajuntament.barcelona.cat/oficina-no-discriminacio/en';

export const FEATURES: readonly Feature[] = [
  {
    key: 'provivienda',
    slug: 'provivienda',
    name: 'Provivienda',
    type: 'housing',
    country: 'ES',
    languages: ['es'],
    website: 'https://provivienda.org/nodiscriminacion/',
    checked: '2026-12-06',
    serviceArea: {
      en: 'Spain. Its reports cover cases in several autonomous communities.',
      fr: 'Espagne. Ses rapports couvrent des cas dans plusieurs communautés autonomes.',
      es: 'España. Sus informes recogen casos en varias comunidades autónomas.',
      ar: 'إسبانيا. تغطي تقاريرها حالات في عدّة مجتمعات مستقلّة.',
    },
    eligibility: {
      en: 'Anyone who has experienced housing discrimination can use its online form (the Buzón) to report it, and can ask for advice on whether to file a complaint.',
      fr: 'Toute personne ayant subi une discrimination au logement peut utiliser son formulaire en ligne (le Buzón) pour la signaler et demander conseil sur l’opportunité de porter plainte.',
      es: 'Cualquier persona que haya sufrido discriminación en la vivienda puede usar su formulario en línea (el Buzón) para comunicarla y pedir asesoramiento sobre si denunciar.',
      ar: 'يمكن لأي شخص تعرّض للتمييز في السكن استخدام استمارتها على الإنترنت (Buzón) للإبلاغ عنه وطلب المشورة بشأن تقديم شكوى.',
    },
    services: {
      en: 'Reporting form, advice on complaints, a practical guide to recognising housing discrimination and what evidence to keep, research reports.',
      fr: 'Formulaire de signalement, conseils pour porter plainte, guide pratique pour reconnaître la discrimination au logement et savoir quelles preuves conserver, rapports de recherche.',
      es: 'Formulario de comunicación, asesoramiento para denunciar, una guía práctica para reconocer la discriminación en la vivienda y saber qué pruebas conservar, informes de investigación.',
      ar: 'استمارة للإبلاغ، ومشورة بشأن الشكاوى، ودليل عملي للتعرّف على التمييز في السكن ومعرفة الأدلة التي ينبغي الاحتفاظ بها، وتقارير بحثية.',
    },
    howToAsk: {
      en: 'Use the online Buzón form. It asks for an email address and a phone number; you can attach up to five files.',
      fr: 'Utilisez le formulaire en ligne du Buzón. Il demande une adresse électronique et un numéro de téléphone ; vous pouvez joindre jusqu’à cinq fichiers.',
      es: 'Usa el formulario en línea del Buzón. Pide un correo y un teléfono; puedes adjuntar hasta cinco archivos.',
      ar: 'استخدم استمارة Buzón على الإنترنت. تطلب بريدًا إلكترونيًا ورقم هاتف، ويمكنك إرفاق خمسة ملفات كحدّ أقصى.',
    },
    contact: { url: PROVIVIENDA_BUZON },
    feature: {
      title: {
        en: 'When one housing complaint reaches other tenants',
        fr: 'Quand une plainte pour discrimination au logement atteint d’autres locataires',
        es: 'Cuando una denuncia por discriminación en la vivienda llega a otros inquilinos',
        ar: 'حين تصل شكوى تمييز في السكن إلى مستأجرين آخرين',
      },
      paragraphs: {
        en: [
          'In its 2024 report Voces contra el racismo inmobiliario, Provivienda tells the stories of eight people who experienced racist housing discrimination in different parts of Spain and came to its programme to file complaints.',
          'On page 28, the report says that the four people who eventually started a complaint procedure learned of Redouane Mehdi’s story through press articles and social media. It names Yahya, Kawtar, Mehdi and Hamid among the people for whom contact with Redouane had “a very important impact”, and says he encouraged them to contact Provivienda and file complaints.',
          'Provivienda’s practical guide explains which situations may amount to housing discrimination, how to identify signs of it and what evidence is worth keeping.',
        ],
        fr: [
          'Dans son rapport de 2024 Voces contra el racismo inmobiliario, Provivienda raconte l’histoire de huit personnes ayant subi une discrimination raciste au logement dans différentes régions d’Espagne et venues à son programme pour porter plainte.',
          'À la page 28, le rapport indique que les quatre personnes qui ont finalement engagé une procédure ont connu l’histoire de Redouane Mehdi par des articles de presse et les réseaux sociaux. Il cite Yahya, Kawtar, Mehdi et Hamid parmi les personnes pour qui le contact avec Redouane a eu « un impact très important », et précise qu’il les a encouragées à contacter Provivienda et à porter plainte.',
          'Le guide pratique de Provivienda explique quelles situations peuvent constituer une discrimination au logement, comment en repérer les signes et quelles preuves conserver.',
        ],
        es: [
          'En su informe de 2024 Voces contra el racismo inmobiliario, Provivienda recoge las historias de ocho personas que sufrieron racismo inmobiliario en distintas comunidades autónomas y acudieron a su programa para denunciar.',
          'En la página 28, el informe señala que las cuatro personas que finalmente iniciaron un procedimiento de denuncia conocieron la historia de Redouane Mehdi por artículos de prensa y redes sociales. Cita a Yahya, Kawtar, Mehdi y Hamid entre las personas en cuya vida el contacto con Redouane tuvo «un impacto muy importante», y explica que él los animó a contactar con Provivienda y a denunciar.',
          'La guía práctica de Provivienda explica qué situaciones pueden constituir discriminación residencial, cómo identificar sus indicios y qué pruebas conviene conservar.',
        ],
        ar: [
          'في تقريرها الصادر عام 2024 بعنوان «Voces contra el racismo inmobiliario»، تروي Provivienda قصص ثمانية أشخاص تعرّضوا لتمييز عنصري في السكن في مناطق مختلفة من إسبانيا ولجؤوا إلى برنامجها لتقديم شكاوى.',
          'وفي الصفحة 28، يذكر التقرير أن الأشخاص الأربعة الذين بدأوا في النهاية إجراءات الشكوى عرفوا قصة رضوان مهدي من خلال المقالات الصحفية ووسائل التواصل الاجتماعي. ويذكر يحيى وكوثر ومهدي وحميد ضمن الأشخاص الذين كان للتواصل مع رضوان «أثر بالغ الأهمية» في حياتهم، ويقول إنه شجّعهم على التواصل مع Provivienda وتقديم شكاوى.',
          'ويشرح الدليل العملي لـ Provivienda الحالات التي قد تُعدّ تمييزًا في السكن، وكيفية التعرّف على مؤشّراته، والأدلة التي يُستحسن الاحتفاظ بها.',
        ],
      },
      sources: [
        { label: 'Provivienda — Voces contra el racismo inmobiliario (2024), p. 28', url: PROVIVIENDA_PASSAGE, date: '2024-10-23', lang: 'es' },
        { label: 'Provivienda — ¿Te han discriminado al buscar o mantener una vivienda?', url: PROVIVIENDA_GUIDE, date: '2026-12-04', lang: 'es' },
      ],
    },
    resources: [
      {
        title: { en: 'Report: Voces contra el racismo inmobiliario (2024)', fr: 'Rapport : Voces contra el racismo inmobiliario (2024)', es: 'Informe: Voces contra el racismo inmobiliario (2024)', ar: 'تقرير: Voces contra el racismo inmobiliario ‏(2024)' },
        url: PROVIVIENDA_REPORT,
        lang: 'es',
      },
      {
        title: { en: 'Practical guide: recognising housing discrimination and keeping evidence', fr: 'Guide pratique : reconnaître la discrimination au logement et conserver les preuves', es: 'Guía práctica: reconocer la discriminación en la vivienda y conservar pruebas', ar: 'دليل عملي: التعرّف على التمييز في السكن والاحتفاظ بالأدلة' },
        url: PROVIVIENDA_GUIDE,
        lang: 'es',
      },
    ],
    relatedRedouane: true,
  },
  {
    key: 'desca',
    slug: 'observatori-desca',
    name: 'Observatori DESCA',
    type: 'research',
    country: 'ES',
    region: 'Catalonia',
    languages: ['ca', 'es'],
    website: 'https://observatoridesca.org/',
    checked: '2026-12-06',
    serviceArea: {
      en: 'Catalonia (the case featured here is in Mataró).',
      fr: 'Catalogne (le cas présenté ici se situe à Mataró).',
      es: 'Cataluña (el caso que presentamos es de Mataró).',
      ar: 'كتالونيا (القضية المعروضة هنا في ماتارو).',
    },
    eligibility: {
      en: 'Not stated on the pages we checked. Contact the organisation to ask whether it can help in your case.',
      fr: 'Non précisé sur les pages consultées. Contactez l’organisation pour savoir si elle peut vous aider.',
      es: 'No se indica en las páginas que consultamos. Contacta con la organización para saber si puede ayudarte.',
      ar: 'غير مذكور في الصفحات التي اطّلعنا عليها. تواصل مع المنظمة لتعرف إن كان بإمكانها مساعدتك.',
    },
    services: {
      en: 'Accompanies people in discrimination complaints, including legal support, and publishes research and public statements.',
      fr: 'Accompagne des personnes dans leurs plaintes pour discrimination, y compris sur le plan juridique, et publie des recherches et des prises de position.',
      es: 'Acompaña a personas en denuncias por discriminación, también con apoyo jurídico, y publica investigaciones y posicionamientos.',
      ar: 'ترافق الأشخاص في شكاوى التمييز، بما في ذلك الدعم القانوني، وتنشر أبحاثًا ومواقف علنية.',
    },
    howToAsk: {
      en: 'Contact it through its website.',
      fr: 'Contactez-la via son site web.',
      es: 'Contacta a través de su web.',
      ar: 'تواصل معها عبر موقعها الإلكتروني.',
    },
    contact: { url: 'https://observatoridesca.org/' },
    feature: {
      title: {
        en: 'How Hamid found support in Mataró',
        fr: 'Comment Hamid a trouvé du soutien à Mataró',
        es: 'Cómo Hamid encontró apoyo en Mataró',
        ar: 'كيف وجد حميد الدعم في ماتارو',
      },
      paragraphs: {
        en: [
          'Observatori DESCA describes accompanying Hamid, a Mataró resident, in complaints against several estate agencies for racism. According to DESCA, he filed up to 13 complaints with Mataró City Council, which archived them after two years. The complaints then passed to the Catalan Housing Agency and the Catalan Consumer Agency, which both said they lacked competence. At the request of the Catalan Ombudsman, they reached the Generalitat’s Office for Equal Treatment and Non-Discrimination (OITND), which found most of them time-barred. Three files remained.',
          'In one test, a co-worker asked about a flat that Hamid had been told was already rented, and the agency called the co-worker straight away. On 9 February 2026, DESCA made public a €10,001 sanction imposed by the OITND on an estate agency in Mataró — the first sanction by the Generalitat against an estate agency for discriminatory practices, according to DESCA. The resolution also bans the agency from public aid and from contracting with the Generalitat for a year, and recognises the damage caused to Hamid.',
          'In October 2026, DESCA reported that an agency had taken Hamid to court for alleged coercion. He was acquitted by a Mataró investigating court; the Barcelona Provincial Court ordered a retrial for 26 October 2026. We had not seen a published outcome when we last checked.',
        ],
        fr: [
          'L’Observatori DESCA raconte avoir accompagné Hamid, habitant de Mataró, dans ses plaintes contre plusieurs agences immobilières pour racisme. Selon DESCA, il a déposé jusqu’à 13 plaintes auprès de la mairie de Mataró, qui les a classées au bout de deux ans. Les plaintes ont ensuite été transmises à l’Agence catalane du logement puis à l’Agence catalane de la consommation, qui se sont toutes deux déclarées incompétentes. À la demande de la Défenseure des droits de Catalogne, elles sont arrivées à l’Office pour l’égalité de traitement et la non-discrimination (OITND) de la Generalitat, qui en a jugé la plupart prescrites. Trois dossiers sont restés ouverts.',
          'Lors d’un test, un collègue a demandé un appartement que l’on avait dit à Hamid déjà loué, et l’agence a rappelé le collègue aussitôt. Le 9 février 2026, DESCA a rendu publique une sanction de 10 001 € infligée par l’OITND à une agence immobilière de Mataró — la première sanction de la Generalitat contre une agence immobilière pour pratiques discriminatoires, selon DESCA. La décision interdit aussi à l’agence d’accéder aux aides publiques et de contracter avec la Generalitat pendant un an, et reconnaît le préjudice subi par Hamid.',
          'En octobre 2026, DESCA a indiqué qu’une agence avait poursuivi Hamid pour de prétendues contraintes. Il a été relaxé par un tribunal d’instruction de Mataró ; l’Audience provinciale de Barcelone a ordonné un nouveau procès pour le 26 octobre 2026. Nous n’avions pas vu d’issue publiée lors de notre dernière vérification.',
        ],
        es: [
          'El Observatori DESCA explica que acompañó a Hamid, vecino de Mataró, en sus denuncias por racismo contra varias inmobiliarias. Según DESCA, presentó hasta 13 denuncias ante el Ayuntamiento de Mataró, que las archivó al cabo de dos años. Después pasaron a la Agència de l’Habitatge de Catalunya y a la Agència Catalana de Consum, que se declararon sin competencia. A petición de la Síndica de Greuges, llegaron a la Oficina de Igualdad de Trato y No Discriminación (OITND) de la Generalitat, que consideró prescritas la mayoría. Quedaron tres expedientes.',
          'En una prueba, un compañero de trabajo preguntó por un piso que a Hamid le habían dicho que ya estaba alquilado, y la inmobiliaria llamó al compañero enseguida. El 9 de febrero de 2026, DESCA hizo pública una sanción de 10.001 € impuesta por la OITND a una inmobiliaria de Mataró: la primera de la Generalitat a una inmobiliaria por prácticas discriminatorias, según DESCA. La resolución también prohíbe a la agencia recibir ayudas públicas y contratar con la Generalitat durante un año, y reconoce los daños causados a Hamid.',
          'En octubre de 2026, DESCA informó de que una inmobiliaria había llevado a Hamid a juicio por supuestas coacciones. Un juzgado de instrucción de Mataró lo absolvió; la Audiencia Provincial de Barcelona ordenó repetir el juicio el 26 de octubre de 2026. En nuestra última comprobación no habíamos visto publicado el resultado.',
        ],
        ar: [
          'يروي «Observatori DESCA» أنه رافق حميد، أحد سكان ماتارو، في شكاواه ضد عدّة وكالات عقارية بسبب العنصرية. وبحسب DESCA، قدّم حميد ما يصل إلى 13 شكوى إلى بلدية ماتارو، فحفظتها بعد عامين. ثم أُحيلت إلى وكالة السكن الكتالونية ثم إلى الوكالة الكتالونية للاستهلاك، وأعلنت كلتاهما عدم اختصاصها. وبطلب من مؤسسة أمين المظالم في كتالونيا، وصلت الشكاوى إلى مكتب المساواة في المعاملة وعدم التمييز (OITND) التابع لحكومة كتالونيا، الذي اعتبر معظمها متقادمًا. وبقيت ثلاثة ملفات.',
          'وفي أحد الاختبارات، سأل زميل في العمل عن شقة قيل لحميد إنها أُجّرت، فاتصلت الوكالة بالزميل فورًا. وفي 9 فبراير 2026، أعلن DESCA جزاءً بقيمة 10001 يورو فرضه مكتب OITND على وكالة عقارية في ماتارو، وهو بحسب DESCA أول جزاء تفرضه حكومة كتالونيا على وكالة عقارية بسبب ممارسات تمييزية. كما يمنع القرار الوكالة من الاستفادة من الدعم العمومي ومن التعاقد مع حكومة كتالونيا لمدة عام، ويعترف بالضرر الذي لحق بحميد.',
          'وفي أكتوبر 2026، أفاد DESCA بأن وكالة رفعت دعوى على حميد بتهمة إكراه مزعوم. وقد برّأته محكمة تحقيق في ماتارو، ثم أمرت المحكمة الإقليمية في برشلونة بإعادة المحاكمة في 26 أكتوبر 2026. ولم نجد نتيجة منشورة عند آخر تحقّق أجريناه.',
        ],
      },
      sources: [
        { label: 'Observatori DESCA — 8 Jan 2026', url: DESCA_JAN, date: '2026-01-08', lang: 'ca' },
        { label: 'Observatori DESCA — 9 Feb 2026', url: DESCA_FEB, date: '2026-02-09', lang: 'ca' },
        { label: 'Observatori DESCA — 19 Oct 2026', url: DESCA_OCT, date: '2026-10-19', lang: 'ca' },
      ],
    },
    timeline: {
      title: {
        en: 'Hamid’s procedure in Mataró',
        fr: 'La procédure de Hamid à Mataró',
        es: 'El procedimiento de Hamid en Mataró',
        ar: 'إجراءات حميد في ماتارو',
      },
      events: [
        {
          date: '2026-01-08',
          title: { en: 'Complaints and referrals', fr: 'Plaintes et renvois', es: 'Denuncias y derivaciones', ar: 'الشكاوى والإحالات' },
          text: {
            en: 'DESCA reports up to 13 complaints to Mataró City Council, archived after two years, then referrals to two Catalan agencies and the OITND; three files remain open.',
            fr: 'DESCA fait état de 13 plaintes déposées à la mairie de Mataró, classées au bout de deux ans, puis de renvois vers deux agences catalanes et l’OITND ; trois dossiers restent ouverts.',
            es: 'DESCA informa de hasta 13 denuncias ante el Ayuntamiento de Mataró, archivadas tras dos años, y de su paso por dos agencias catalanas y la OITND; quedan tres expedientes abiertos.',
            ar: 'يفيد DESCA بتقديم ما يصل إلى 13 شكوى إلى بلدية ماتارو حُفظت بعد عامين، ثم إحالتها إلى وكالتين كتالونيتين وإلى مكتب OITND، مع بقاء ثلاثة ملفات مفتوحة.',
          },
          source: { label: 'Observatori DESCA', url: DESCA_JAN, date: '2026-01-08', lang: 'ca' },
        },
        {
          date: '2026-02-09',
          title: { en: '€10,001 sanction made public', fr: 'Sanction de 10 001 € rendue publique', es: 'Se hace pública la sanción de 10.001 €', ar: 'إعلان جزاء بقيمة 10001 يورو' },
          text: {
            en: 'DESCA announces the OITND’s €10,001 sanction against a Mataró estate agency, with a one-year ban on public aid and public contracts.',
            fr: 'DESCA annonce la sanction de 10 001 € infligée par l’OITND à une agence de Mataró, assortie d’une interdiction d’un an d’aides et de contrats publics.',
            es: 'DESCA anuncia la sanción de 10.001 € de la OITND a una inmobiliaria de Mataró, con un año sin ayudas ni contratos públicos.',
            ar: 'يعلن DESCA جزاءً بقيمة 10001 يورو فرضه مكتب OITND على وكالة عقارية في ماتارو، مع منعها من الدعم والعقود العمومية لمدة عام.',
          },
          source: { label: 'Observatori DESCA', url: DESCA_FEB, date: '2026-02-09', lang: 'ca' },
        },
        {
          date: '2026-10-19',
          title: { en: 'Retrial ordered in a separate criminal case', fr: 'Nouveau procès ordonné dans une affaire pénale distincte', es: 'Se ordena repetir un juicio penal distinto', ar: 'الأمر بإعادة محاكمة في قضية جنائية منفصلة' },
          text: {
            en: 'An agency’s coercion complaint against Hamid: acquitted in Mataró; the Barcelona Provincial Court ordered a retrial for 26 October 2026.',
            fr: 'Plainte d’une agence contre Hamid pour contraintes : relaxe à Mataró ; l’Audience provinciale de Barcelone a ordonné un nouveau procès pour le 26 octobre 2026.',
            es: 'Denuncia de una inmobiliaria contra Hamid por coacciones: absuelto en Mataró; la Audiencia Provincial de Barcelona ordenó repetir el juicio el 26 de octubre de 2026.',
            ar: 'شكوى وكالة ضد حميد بتهمة الإكراه: بُرّئ في ماتارو، ثم أمرت المحكمة الإقليمية في برشلونة بإعادة المحاكمة في 26 أكتوبر 2026.',
          },
          source: { label: 'Observatori DESCA', url: DESCA_OCT, date: '2026-10-19', lang: 'ca' },
        },
      ],
    },
    relatedRedouane: true,
  },
  {
    key: 'ond-barcelona',
    slug: 'ond-barcelona',
    name: 'Oficina per la No Discriminació (OND) — Ajuntament de Barcelona',
    type: 'ond',
    country: 'ES',
    region: 'Catalonia',
    languages: ['ca', 'es', 'en'],
    website: OND_URL,
    checked: '2026-12-06',
    serviceArea: { en: 'City of Barcelona.', fr: 'Ville de Barcelone.', es: 'Ciudad de Barcelona.', ar: 'مدينة برشلونة.' },
    eligibility: {
      en: 'A municipal office for people who experience discrimination in Barcelona. It handled Redouane’s complaint.',
      fr: 'Un bureau municipal pour les personnes victimes de discrimination à Barcelone. Il a traité la plainte de Redouane.',
      es: 'Una oficina municipal para personas que sufren discriminación en Barcelona. Tramitó la denuncia de Redouane.',
      ar: 'مكتب بلدي للأشخاص الذين يتعرّضون للتمييز في برشلونة، وقد تولّى شكوى رضوان.',
    },
    services: {
      en: 'Attention and advice on discrimination; it can examine complaints with other municipal services.',
      fr: 'Accueil et conseil en matière de discrimination ; il peut examiner les plaintes avec d’autres services municipaux.',
      es: 'Atención y asesoramiento sobre discriminación; puede examinar denuncias con otros servicios municipales.',
      ar: 'استقبال وإرشاد بشأن التمييز، ويمكنه دراسة الشكاوى بالتعاون مع مصالح بلدية أخرى.',
    },
    howToAsk: {
      en: 'Visit or call. Check current opening hours on its website before going.',
      fr: 'Rendez-vous sur place ou appelez. Vérifiez les horaires sur son site avant de vous déplacer.',
      es: 'Acude o llama. Consulta el horario en su web antes de ir.',
      ar: 'تفضّل بزيارته أو الاتصال به، وتحقّق من مواعيد العمل على موقعه قبل الذهاب.',
    },
    contact: { phone: '+34 93 413 20 00', address: 'C/ Ferran 32, 08002 Barcelona', url: OND_URL },
  },
  {
    key: 'cedre',
    slug: 'cedre',
    name: 'CEDRE — Servicio de asistencia a víctimas de discriminación racial o étnica',
    type: 'ond',
    country: 'ES',
    languages: ['es', 'ar', 'fr', 'en', 'ca', 'ro', 'zh'],
    website: CEDRE_URL,
    checked: '2026-12-06',
    serviceArea: {
      en: 'All of Spain, with offices in every autonomous community and in Ceuta and Melilla.',
      fr: 'Toute l’Espagne, avec des bureaux dans chaque communauté autonome ainsi qu’à Ceuta et Melilla.',
      es: 'Toda España, con oficinas en todas las comunidades autónomas y en Ceuta y Melilla.',
      ar: 'إسبانيا كلّها، مع مكاتب في كل المجتمعات المستقلّة وفي سبتة ومليلية.',
    },
    eligibility: {
      en: 'A free state service for victims of racial or ethnic discrimination and for people who know of such situations.',
      fr: 'Un service public gratuit pour les victimes de discrimination raciale ou ethnique et pour les personnes témoins de telles situations.',
      es: 'Un servicio estatal y gratuito para víctimas de discriminación racial o étnica y para personas que conozcan estas situaciones.',
      ar: 'خدمة حكومية مجانية لضحايا التمييز العنصري أو الإثني وللأشخاص الذين يعلمون بمثل هذه الحالات.',
    },
    services: {
      en: 'Independent assistance with complaints, advice from equality professionals, information leaflets in several languages.',
      fr: 'Assistance indépendante pour les réclamations, conseils de professionnels de l’égalité, dépliants d’information en plusieurs langues.',
      es: 'Asistencia independiente para tramitar reclamaciones, asesoramiento de profesionales en igualdad, folletos en varios idiomas.',
      ar: 'مساعدة مستقلّة في تقديم الشكاوى، ومشورة من مختصّين في المساواة، ومطويات إعلامية بعدّة لغات.',
    },
    howToAsk: {
      en: 'Call 021 (free), message 628 860 507 on WhatsApp, email asistenciavictimasracismo@igualdad.gob.es, or visit one of its offices.',
      fr: 'Appelez le 021 (gratuit), écrivez au 628 860 507 sur WhatsApp, à asistenciavictimasracismo@igualdad.gob.es, ou rendez-vous dans l’un de ses bureaux.',
      es: 'Llama al 021 (gratuito), escribe al 628 860 507 por WhatsApp o a asistenciavictimasracismo@igualdad.gob.es, o acude a una de sus oficinas.',
      ar: 'اتصل بالرقم 021 (مجانًا)، أو راسل 628 860 507 عبر واتساب، أو asistenciavictimasracismo@igualdad.gob.es، أو تفضّل بزيارة أحد مكاتبه.',
    },
    contact: { phone: '021', whatsapp: '628 860 507', email: 'asistenciavictimasracismo@igualdad.gob.es', url: CEDRE_URL },
  },
];

export const featureBySlug = (slug: string) => FEATURES.find((f) => f.slug === slug) ?? null;
export const featureByKey = (key: string) => FEATURES.find((f) => f.key === key) ?? null;
