export type InitiativeStatus = 'en-curso' | 'en-preparacion' | 'propuesta';

export interface Initiative {
  slug: string;
  number: string;
  title: string;
  summary: string;
  status: InitiativeStatus;
  statusLabel: string;
}

export const INITIATIVES: Initiative[] = [
  {
    slug: 'memoria-y-tierra-oujda',
    number: '01',
    title: 'Memoria y tierra en Oujda',
    summary:
      'Recoger los relatos de nuestros mayores y construir un archivo público de documentos, explicando qué prueba cada fuente y qué sigue abierto.',
    status: 'en-curso',
    statusLabel: 'En curso: recopilación',
  },
  {
    slug: 'red-de-migrantes-y-diasporas',
    number: '02',
    title: 'Red de migrantes y diásporas',
    summary:
      'Conectar a las personas con asociaciones, intérpretes y servicios según país, ciudad e idioma. Oujda y Melilla, posible primer piloto.',
    status: 'en-preparacion',
    statusLabel: 'En preparación',
  },
  {
    slug: 'ia-para-defender-derechos',
    number: '03',
    title: 'IA para defender derechos',
    summary:
      'Aplicaciones futuras que explican cartas oficiales en lenguaje claro, señalan decisiones y plazos y enlazan a fuentes oficiales revisadas.',
    status: 'en-preparacion',
    statusLabel: 'En diseño',
  },
  {
    slug: 'asociacion-pegasus',
    number: '04',
    title: 'Asociación Pegasus',
    summary:
      'Una asociación que reúna a familias, defensores de derechos, juristas, traductores, organizaciones comunitarias y desarrolladores.',
    status: 'propuesta',
    statusLabel: 'Propuesta en desarrollo',
  },
];

export const statusClass = (s: InitiativeStatus) =>
  s === 'en-curso' ? 'status status--progress' : 'status status--planned';
