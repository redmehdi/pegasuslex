/**
 * WebMCP: exposes the site's read-only tools to AI agents running in the browser
 * (navigator.modelContext) as soon as the page loads. Each tool calls the same MCP
 * endpoint as remote agents, so answers are identical. Does nothing in browsers without WebMCP.
 */
import { TOOLS } from '../lib/agent-tools';

type ToolResult = { content: { type: 'text'; text: string }[]; isError?: boolean };
interface WebMcpTool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: { readOnlyHint?: boolean };
  execute: (args: Record<string, unknown>) => Promise<ToolResult>;
}
interface ModelContext {
  registerTool?: (tool: WebMcpTool) => unknown;
  provideContext?: (ctx: { tools: WebMcpTool[] }) => unknown;
}

const pageLocale = (): string => {
  const l = document.documentElement.lang;
  return ['en', 'fr', 'es', 'ar'].includes(l) ? l : 'en';
};

async function rpc(method: string, params: Record<string, unknown> = {}) {
  const res = await fetch('/mcp', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: Date.now(), method, params }),
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data.result;
}

function register() {
  const mc = (navigator as Navigator & { modelContext?: ModelContext }).modelContext;
  if (!mc || (!mc.registerTool && !mc.provideContext)) return;

  const tools: WebMcpTool[] = TOOLS.map((d) => ({
    name: d.name,
    description: d.description,
    inputSchema: d.inputSchema,
    annotations: { readOnlyHint: true },
    execute: async (args) => {
      const props = (d.inputSchema.properties ?? {}) as Record<string, unknown>;
      const input = args ?? {};
      const withLocale = 'locale' in props && !input.locale ? { ...input, locale: pageLocale() } : input;
      try {
        return (await rpc('tools/call', { name: d.name, arguments: withLocale })) as ToolResult;
      } catch (e) {
        return { content: [{ type: 'text', text: e instanceof Error ? e.message : 'Request failed' }], isError: true };
      }
    },
  }));

  if (mc.registerTool) {
    for (const tool of tools) {
      try {
        mc.registerTool(tool);
      } catch {
        /* already registered (e.g. page restored from the back-forward cache) */
      }
    }
  } else {
    mc.provideContext!({ tools });
  }
}

register();
