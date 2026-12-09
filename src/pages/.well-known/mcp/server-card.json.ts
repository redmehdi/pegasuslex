import type { APIRoute } from 'astro';
import { serverCard } from '../../../lib/mcp-card';

export const prerender = true;

export const GET: APIRoute = () =>
  new Response(JSON.stringify(serverCard(), null, 2), {
    headers: { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*' },
  });
