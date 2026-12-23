/**
 * Supabase Edge Function: keeps the AI key on the server and limits messages per visitor.
 * Setup steps are in supabase/CHAT-SETUP.md.
 */
import Anthropic from '@anthropic-ai/sdk';
import { createClient } from '@supabase/supabase-js';
import { type ChatProfile, handleChat } from './core.ts';
import profiles from './profiles.json' with { type: 'json' };

const env = (name: string) => Deno.env.get(name) ?? '';
const VISITOR_LIMIT = Number(env('CHAT_VISITOR_DAILY_LIMIT')) || 20;
const SITE_LIMIT = Number(env('CHAT_SITE_DAILY_LIMIT')) || 300;
const ORIGINS = ['https://petitright.com', 'https://www.petitright.com', 'http://localhost:5173'];

const anthropic = new Anthropic({ apiKey: env('ANTHROPIC_API_KEY'), timeout: 40_000, maxRetries: 1 });
const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });

/** A one-way code for counting messages. The visitor's IP address itself is never stored. */
async function visitorHash(req: Request): Promise<string> {
  const ip = req.headers.get('cf-connecting-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown';
  const day = new Date().toISOString().slice(0, 10);
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(env('SUPABASE_SERVICE_ROLE_KEY')),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${day}|${ip}`));
  return Array.from(new Uint8Array(sig).slice(0, 16), (b) => b.toString(16).padStart(2, '0')).join('');
}

Deno.serve(async (req) => {
  const origin = req.headers.get('origin') ?? '';
  const headers = {
    'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0],
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json',
    Vary: 'Origin',
  };
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (req.method !== 'POST' || !ORIGINS.includes(origin)) {
    return new Response(JSON.stringify({ error: 'Not allowed.' }), { status: 403, headers });
  }

  const text = await req.text();
  let raw: unknown = null;
  if (text.length < 60_000) {
    try {
      raw = JSON.parse(text);
    } catch {
      // handled below as an invalid request
    }
  }

  const { status, body } = await handleChat(raw, {
    client: anthropic,
    profiles: profiles as ChatProfile[],
    model: env('CHAT_MODEL') || undefined,
    checkLimit: async () => {
      const { data, error } = await db.rpc('count_chat_message', {
        p_visitor: await visitorHash(req),
        p_visitor_limit: VISITOR_LIMIT,
        p_site_limit: SITE_LIMIT,
      });
      // No working counter means no spending control, so stop rather than answer without limits.
      if (error) throw new Error(`limit check failed: ${error.message}`);
      return data as 'ok' | 'visitor' | 'site';
    },
  });
  return new Response(JSON.stringify(body), { status, headers });
});
