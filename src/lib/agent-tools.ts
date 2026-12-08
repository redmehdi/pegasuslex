/**
 * Definitions of the read-only agent tools (names, descriptions, input schemas).
 * Shared by the MCP endpoint and the browser (WebMCP), so it imports nothing
 * server-only. The tools themselves run in src/lib/server/agent-tools.ts.
 */
import { LOCALES } from '../i18n/config';

const localeProp = {
  type: 'string',
  enum: [...LOCALES],
  description: 'Language of the answer and of the links: en, fr, es or ar. Default en.',
} as const;

export interface ToolDef {
  name: string;
  title: string;
  description: string;
  inputSchema: Record<string, unknown>;
}

export const TOOLS: ToolDef[] = [
  {
    name: 'get_site_overview',
    title: 'Site overview',
    description: 'Summary of Pegasus Justice (what it is, who runs it, how to contact it) with links to its key pages.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'list_news',
    title: 'News & reports',
    description: 'Latest sourced news, case updates, research and events about discrimination published on Pegasus Justice, newest first.',
    inputSchema: {
      type: 'object',
      properties: {
        locale: localeProp,
        limit: { type: 'integer', minimum: 1, maximum: 50, description: 'How many items to return. Default 10.' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'list_organisations',
    title: 'Organisations directory',
    description: 'Anti-discrimination offices, NGOs, migrant-led associations, housing and research groups that can help, with where they work and how to reach them.',
    inputSchema: {
      type: 'object',
      properties: {
        locale: localeProp,
        country: { type: 'string', description: 'Only organisations in this country (ISO 3166-1 alpha-2 code, e.g. ES or FR).' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'list_open_requests',
    title: 'Requests for help',
    description: 'Open requests from organisations and activists looking for volunteers, translators, lawyers or workshop hosts.',
    inputSchema: { type: 'object', properties: { locale: localeProp }, additionalProperties: false },
  },
];
