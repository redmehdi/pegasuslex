/**
 * MCP server (Model Context Protocol, Streamable HTTP transport) — read-only.
 *
 * Stateless: every POST carries one JSON-RPC message (or a batch) and gets a JSON
 * answer. No sessions, no server-sent events, no writes. Tools: src/lib/server/agent-tools.ts.
 * Described for discovery at /.well-known/mcp/server-card.json.
 */
import type { APIRoute } from 'astro';
import { TOOLS, ToolInputError, callTool } from '../lib/server/agent-tools';
import { MCP_SERVER } from '../lib/mcp-card';

export const prerender = false;

const SUPPORTED_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const MAX_BODY = 64 * 1024;

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'POST, OPTIONS',
  'access-control-allow-headers': 'content-type, accept, mcp-protocol-version, mcp-session-id',
  'access-control-max-age': '86400',
};

type Id = string | number | null;
interface RpcRequest { jsonrpc?: unknown; id?: Id; method?: unknown; params?: Record<string, unknown> }

const ok = (id: Id, result: unknown) => ({ jsonrpc: '2.0', id, result });
const fail = (id: Id, code: number, message: string) => ({ jsonrpc: '2.0', id, error: { code, message } });

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...CORS },
  });

/** Handles one message. Returns null for notifications (no reply). */
async function handle(msg: RpcRequest): Promise<object | null> {
  const isNotification = msg === null || typeof msg !== 'object' || !('id' in msg);
  const id: Id = isNotification ? null : (msg.id ?? null);
  if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    return isNotification ? null : fail(id, -32600, 'Invalid request');
  }
  if (isNotification) return null; // notifications/initialized, notifications/cancelled…

  const params = msg.params && typeof msg.params === 'object' ? msg.params : {};
  switch (msg.method) {
    case 'initialize': {
      const asked = typeof params.protocolVersion === 'string' ? params.protocolVersion : '';
      return ok(id, {
        protocolVersion: SUPPORTED_VERSIONS.includes(asked) ? asked : SUPPORTED_VERSIONS[0],
        capabilities: MCP_SERVER.capabilities,
        serverInfo: MCP_SERVER.serverInfo,
        instructions: MCP_SERVER.instructions,
      });
    }
    case 'ping':
      return ok(id, {});
    case 'tools/list':
      return ok(id, { tools: TOOLS });
    case 'tools/call': {
      const name = typeof params.name === 'string' ? params.name : '';
      if (!TOOLS.some((t) => t.name === name)) return fail(id, -32602, `Unknown tool: ${name}`);
      const args = params.arguments && typeof params.arguments === 'object' ? (params.arguments as Record<string, unknown>) : {};
      try {
        return ok(id, { content: [{ type: 'text', text: await callTool(name, args) }], isError: false });
      } catch (e) {
        const text = e instanceof ToolInputError ? e.message : 'The data is temporarily unavailable. Try again later.';
        return ok(id, { content: [{ type: 'text', text }], isError: true });
      }
    }
    case 'resources/list':
      return ok(id, { resources: [] });
    case 'prompts/list':
      return ok(id, { prompts: [] });
    default:
      return fail(id, -32601, `Method not found: ${msg.method}`);
  }
}

export const POST: APIRoute = async ({ request }) => {
  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > MAX_BODY) return json(fail(null, -32600, 'Request too large'), 413);
  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return json(fail(null, -32600, 'Request too large'), 413);
    body = JSON.parse(text);
  } catch {
    return json(fail(null, -32700, 'Parse error'), 400);
  }
  if (Array.isArray(body)) {
    if (!body.length || body.length > 20) return json(fail(null, -32600, 'Invalid batch'), 400);
    const replies = (await Promise.all(body.map((m) => handle(m as RpcRequest)))).filter(Boolean);
    return replies.length ? json(replies) : new Response(null, { status: 202, headers: CORS });
  }
  const reply = await handle(body as RpcRequest);
  return reply ? json(reply) : new Response(null, { status: 202, headers: CORS });
};

/** This server does not open a server-to-client event stream. */
export const GET: APIRoute = () =>
  new Response('This MCP server answers JSON-RPC over POST. See /.well-known/mcp/server-card.json', {
    status: 405,
    headers: { allow: 'POST, OPTIONS', 'content-type': 'text/plain; charset=utf-8', ...CORS },
  });

export const OPTIONS: APIRoute = () => new Response(null, { status: 204, headers: CORS });
