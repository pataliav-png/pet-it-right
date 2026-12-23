/** Talks to the pet-chat backend. The AI key lives only on the server; nothing secret is in this file. */
export type Situation = 'owner' | 'carer' | 'thinking';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** The live site shows the chat only after its backend is set up (see supabase/CHAT-SETUP.md). */
export const isChatEnabled =
  import.meta.env.DEV || (import.meta.env.VITE_PET_CHAT === 'on' && Boolean(SUPABASE_URL && SUPABASE_KEY));

const SORRY = 'Sorry, I couldn’t reach the assistant. Please check your connection and try again.';

export async function askPetChat(input: {
  messages: ChatMessage[];
  petId?: string;
  situation?: Situation;
}): Promise<string> {
  const url = import.meta.env.DEV ? '/api/pet-chat' : `${SUPABASE_URL}/functions/v1/pet-chat`;
  let data: { reply?: string; error?: string };
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(SUPABASE_KEY ? { apikey: SUPABASE_KEY } : {}) },
      body: JSON.stringify({ ...input, messages: input.messages.slice(-15) }),
      signal: AbortSignal.timeout(90_000),
    });
    data = await res.json();
  } catch {
    throw new Error(SORRY);
  }
  if (!data.reply) throw new Error(data.error || SORRY);
  return data.reply;
}
