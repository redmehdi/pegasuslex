/**
 * Identity of the MCP server (/mcp) and its Server Card (SEP-1649), published at
 * /.well-known/mcp/server-card.json so agents can find the server without connecting.
 */
import pkg from '../../package.json';
import { SITE } from '../config/site';
import { MCP_PATH } from './agent';
import { TOOLS } from './agent-tools';

export const MCP_SERVER = {
  serverInfo: { name: 'eu.pegasuslex/pegasus-justice', title: 'Pegasus Justice', version: pkg.version },
  capabilities: { tools: { listChanged: false } },
  instructions:
    'Read-only access to Pegasus Justice, a multilingual site that helps people facing discrimination find support. ' +
    'Use list_organisations to find offices, NGOs and associations that can help, list_news for sourced news and case updates, ' +
    'list_open_requests for requests for volunteers, and get_site_overview for links to every key page. ' +
    'Answers can be in English, French, Spanish or Arabic (locale argument). Pegasus Justice does not give legal advice.',
} as const;

export function serverCard() {
  return {
    $schema: 'https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json',
    version: '1.0',
    protocolVersion: '2025-11-25',
    serverInfo: MCP_SERVER.serverInfo,
    description: 'Read-only tools to search the Pegasus Justice network: organisations that help people facing discrimination, sourced news and requests for help.',
    iconUrl: new URL('/favicon.svg', SITE.url).href,
    documentationUrl: new URL('/llms.txt', SITE.url).href,
    transport: { type: 'streamable-http', endpoint: new URL(MCP_PATH, SITE.url).href },
    capabilities: MCP_SERVER.capabilities,
    authentication: { required: false, schemes: [] },
    instructions: MCP_SERVER.instructions,
    tools: TOOLS,
    resources: [],
    prompts: [],
  };
}
