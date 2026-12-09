// Seeds sourced news items (idempotent by slug). Run after deploying: npm run db:seed
// Every item links its original source; see docs/sources.md.
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import mysql from 'mysql2/promise';
import { dbConfig } from '../src/lib/server/db-config.mjs';

if (existsSync('.env')) process.loadEnvFile('.env');
const cfg = dbConfig();
if (!cfg) {
  console.error('Missing DB_HOST, DB_NAME or DB_USER.');
  process.exit(1);
}

const ITEMS = [
  {
    slug: '2026-02-15-barcelona-sanction-annulled',
    type: 'case_update',
    territory: 'Barcelona, Spain',
    source_name: 'El País',
    source_url: 'https://elpais.com/espana/catalunya/2026-02-15/los-audios-que-evidencian-el-racismo-en-el-alquiler-de-pisos-el-propietario-no-quiere-a-nadie-de-fuera.html',
    published_at: '2026-02-15',
    original_lang: 'es',
    org_key: null,
    related_case: 'redouane',
    tr: {
      en: { title: 'Court annulled Barcelona’s 2021 sanction in Redouane’s case, El País reports', summary: 'El País reported in February 2026 that a court had annulled the €45,000 municipal sanction. Redouane told the newspaper that the city had not submitted the audio recordings he provided with his complaint, and that the criminal route he pursued had not advanced.' },
      fr: { title: 'Un tribunal a annulé la sanction de 2021 dans l’affaire de Redouane, selon El País', summary: 'El País a rapporté en février 2026 qu’un tribunal avait annulé la sanction municipale de 45 000 €. Redouane a déclaré au journal que la mairie n’avait pas transmis les enregistrements audio fournis avec sa plainte et que la voie pénale qu’il avait engagée n’avait pas avancé.' },
      es: { title: 'Un juzgado anuló la sanción de 2021 en el caso de Redouane, según El País', summary: 'El País informó en febrero de 2026 de que un juzgado había anulado la sanción municipal de 45.000 €. Redouane dijo al periódico que el Ayuntamiento no aportó las grabaciones de audio que entregó con su denuncia y que la vía penal a la que acudió no había prosperado.' },
      ar: { title: 'محكمة ألغت جزاء 2021 في قضية رضوان، بحسب إل باييس', summary: 'أفادت صحيفة إل باييس في فبراير 2026 بأن محكمة ألغت الجزاء البلدي البالغ 45 ألف يورو. وقال رضوان للصحيفة إن البلدية لم تقدّم التسجيلات الصوتية التي أرفقها بشكواه، وإن المسار الجنائي الذي سلكه لم يحرز تقدّمًا.' },
    },
  },
  {
    slug: '2026-02-09-desca-mataro-sanction',
    type: 'case_update',
    territory: 'Mataró, Catalonia',
    source_name: 'Observatori DESCA',
    source_url: 'https://observatoridesca.org/ca/noticies/fi-de-la-impunitat-del-racisme-immobiliari-primera-multa-de-la-generalitat-a-una-immobiliaria-per-practiques-discriminatories',
    published_at: '2026-02-09',
    original_lang: 'es',
    org_key: 'desca',
    related_case: 'hamid',
    tr: {
      en: { title: 'Catalonia’s equality office fines a Mataró estate agency €10,001', summary: 'Observatori DESCA made public a €10,001 sanction imposed by the Generalitat’s Office for Equal Treatment and Non-Discrimination on an estate agency in Mataró, in Hamid’s case, with a one-year ban on public aid and public contracts.' },
      fr: { title: 'L’office catalan de l’égalité inflige 10 001 € d’amende à une agence de Mataró', summary: 'L’Observatori DESCA a rendu publique une sanction de 10 001 € infligée par l’Office pour l’égalité de traitement et la non-discrimination de la Generalitat à une agence immobilière de Mataró, dans l’affaire de Hamid, assortie d’une interdiction d’un an d’aides et de contrats publics.' },
      es: { title: 'La oficina catalana de igualdad multa con 10.001 € a una inmobiliaria de Mataró', summary: 'El Observatori DESCA hizo pública una sanción de 10.001 € impuesta por la Oficina de Igualdad de Trato y No Discriminación de la Generalitat a una inmobiliaria de Mataró, en el caso de Hamid, con un año sin ayudas ni contratos públicos.' },
      ar: { title: 'مكتب المساواة في كتالونيا يغرّم وكالة عقارية في ماتارو 10001 يورو', summary: 'أعلن «Observatori DESCA» جزاءً بقيمة 10001 يورو فرضه مكتب المساواة في المعاملة وعدم التمييز التابع لحكومة كتالونيا على وكالة عقارية في ماتارو، في قضية حميد، مع منعها من الدعم والعقود العمومية لمدة عام.' },
    },
  },
  {
    slug: '2024-10-23-provivienda-voces-report',
    type: 'research',
    territory: 'Spain',
    source_name: 'Provivienda',
    source_url: 'https://provivienda.org/nodiscriminacion/conoce-nuestro-informe-voces-contra-el-racismo-inmobiliario/',
    published_at: '2024-10-23',
    original_lang: 'es',
    org_key: 'provivienda',
    related_case: 'redouane',
    tr: {
      en: { title: 'Provivienda report: complainants learned of Redouane’s case through the media', summary: 'Provivienda’s report Voces contra el racismo inmobiliario tells the stories of eight people who experienced racist housing discrimination. On page 28, it says the four who started complaints learned of Redouane Mehdi’s story through press articles and social media.' },
      fr: { title: 'Rapport de Provivienda : des plaignants ont connu le cas de Redouane par les médias', summary: 'Le rapport Voces contra el racismo inmobiliario de Provivienda raconte l’histoire de huit personnes victimes de discrimination raciste au logement. À la page 28, il indique que les quatre personnes ayant porté plainte ont connu l’histoire de Redouane Mehdi par la presse et les réseaux sociaux.' },
      es: { title: 'Informe de Provivienda: denunciantes conocieron el caso de Redouane por los medios', summary: 'El informe Voces contra el racismo inmobiliario de Provivienda recoge las historias de ocho personas que sufrieron racismo inmobiliario. En la página 28 señala que las cuatro que denunciaron conocieron la historia de Redouane Mehdi por artículos de prensa y redes sociales.' },
      ar: { title: 'تقرير Provivienda: مشتكون عرفوا قضية رضوان من وسائل الإعلام', summary: 'يروي تقرير «Voces contra el racismo inmobiliario» الصادر عن Provivienda قصص ثمانية أشخاص تعرّضوا لتمييز عنصري في السكن. ويذكر في الصفحة 28 أن الأربعة الذين قدّموا شكاوى عرفوا قصة رضوان مهدي من المقالات الصحفية ووسائل التواصل الاجتماعي.' },
    },
  },
];

const conn = await mysql.createConnection({ ...cfg, charset: 'utf8mb4', multipleStatements: true });
try {
  await conn.query(await readFile('db/schema.sql', 'utf8'));
  for (const item of ITEMS) {
    const [rows] = await conn.execute('SELECT id FROM news_items WHERE slug = ?', [item.slug]);
    if (rows.length) {
      console.log(`exists  ${item.slug}`);
      continue;
    }
    const [res] = await conn.execute(
      `INSERT INTO news_items (slug, type, territory, source_name, source_url, published_at, original_lang, editor, org_key, related_case, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'Pegasus Justice', ?, ?, 'published')`,
      [item.slug, item.type, item.territory, item.source_name, item.source_url, item.published_at, item.original_lang, item.org_key, item.related_case],
    );
    for (const [lang, t] of Object.entries(item.tr)) {
      await conn.execute('INSERT INTO news_translations (news_id, lang, title, summary) VALUES (?, ?, ?, ?)', [res.insertId, lang, t.title, t.summary]);
    }
    console.log(`seeded  ${item.slug}`);
  }
} finally {
  await conn.end();
}
