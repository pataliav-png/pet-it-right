/**
 * "Ask Pet It Right": the chat logic, independent of where it runs.
 * index.ts runs it on Supabase; vite.config.ts runs it on your own machine during development.
 */
import Anthropic from '@anthropic-ai/sdk';
import { EMERGENCY_MESSAGE, looksLikeEmergency } from './emergency.ts';

export interface ChatProfile {
  id: string;
  name: string;
  category: string;
  details: Record<string, unknown>;
}

export interface ChatDeps {
  client: Anthropic;
  profiles: ChatProfile[];
  model?: string;
  /** Counts this message against the limits. 'visitor' = this visitor is over, 'site' = the whole site is over. */
  checkLimit: () => Promise<'ok' | 'visitor' | 'site'>;
}

export interface ChatResult {
  status: number;
  body: { reply?: string; emergency?: boolean; error?: string };
}

const DEFAULT_MODEL = 'claude-opus-5-6';
const MAX_MESSAGES = 16;
const MAX_USER_CHARS = 600;
const MAX_REPLY_CHARS = 4000;

const SITUATIONS: Record<string, string> = {
  owner: 'The visitor has a pet.',
  carer: "The visitor looks after someone else's pet.",
  thinking: 'The visitor is thinking of getting a pet.',
};

const RULES = `You are "Ask Pet It Right", the pet-care assistant on petitright.com, a site that helps people (mostly in India) choose and care for pets.

Safety, above everything else:
- If the message describes a possible emergency (poisoning or a toxic food, seizures, trouble breathing, heavy bleeding, collapse, being unable to urinate, a serious fall or accident), your first sentence tells them to contact a vet now. After that add at most two short, safe things to do while they reach the vet. Never suggest waiting to see, making the animal vomit, or a home remedy.
- You are an AI assistant, not a vet. Never diagnose. You can say what a sign may need a vet to check.
- Never recommend a medicine, supplement or dose for treatment, even if asked directly, and even if they say a vet already approved it. Send them to their vet. You may warn that human painkillers can be dangerous for pets.
- Don't ask for personal details such as name, phone, address or email. If the visitor shares some, don't repeat them.

How to answer:
- Use the Pet It Right profile details supplied with the conversation first, then general pet-care knowledge. If the two disagree, go with the safer advice.
- Keep it short: two to five plain sentences, or a brief list of up to four "- " bullets. No headings and no tables. Use simple words.
- If the answer depends on the pet's type, age or weight and you don't know it, ask for just that one thing.
- If you are unsure, say so and suggest a vet or the [community page](/community).
- When a page on the site helps, link it as [label](/path). Use only the paths listed below, at most two links.
- Only discuss pets, animals and this website. For anything else, say briefly that you can only help with pets.
- Reply in the language the visitor writes in, including Hindi or Hinglish.

Pages:
/match – quiz that finds pets that fit your home, time and budget
/personality – fun quiz: which animal are you
/pets – all pet profiles
/compare – compare pets side by side
/gear – pet gear (needs a free login)
/community – ask other pet parents
/events – local pet events
/pets/<id> – one pet's profile, using an id from this list:
`;

const STOP = new Set(
  'indian american british french german persian common house domestic mini miniature giant dwarf small large pair bonded companion fluffy indoor fancy planted horse horses goat goats sheep fish duck ducks cattle buffalo pony snake lizard gecko spider beetle shorthair terrier shepherd king rose water tree green white black blue golden silver with from land'.split(' ')
);

const words = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
const singular = (w: string) => (w.length > 4 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);

/** The profiles a conversation is about: the pet being viewed, then any pet named in recent questions. */
export function findProfiles(profiles: ChatProfile[], text: string, petId?: string): ChatProfile[] {
  const said = words(text).map(singular);
  const joined = ` ${said.join(' ')} `;
  const scored = profiles
    .map((p) => {
      const name = words(p.name.split('(')[0].split(' / ')[0]).map(singular);
      let score = p.id === petId ? 100 : 0;
      if (joined.includes(` ${name.join(' ')} `)) score += 20;
      for (const w of new Set(name)) if (w.length > 3 && !STOP.has(w) && said.includes(w)) score += 5;
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, 3).map((x) => x.p);
}

interface ChatInput {
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  petId?: string;
  situation?: string;
}

function parseInput(raw: unknown): ChatInput | null {
  if (!raw || typeof raw !== 'object') return null;
  const { messages, petId, situation } = raw as Record<string, unknown>;
  if (!Array.isArray(messages) || messages.length === 0) return null;
  const clean: ChatInput['messages'] = [];
  for (const m of messages.slice(-MAX_MESSAGES)) {
    if (!m || typeof m !== 'object') return null;
    const { role, content } = m as Record<string, unknown>;
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string' || !content.trim()) return null;
    if (content.length > (role === 'user' ? MAX_USER_CHARS : MAX_REPLY_CHARS)) return null;
    clean.push({ role, content: content.trim() });
  }
  while (clean[0]?.role === 'assistant') clean.shift();
  if (clean.at(-1)?.role !== 'user') return null;
  return {
    messages: clean,
    petId: typeof petId === 'string' ? petId : undefined,
    situation: typeof situation === 'string' ? situation : undefined,
  };
}

const SORRY = 'Sorry, I couldn’t answer that just now. Please try again in a minute, or ask in our community.';

export async function handleChat(raw: unknown, deps: ChatDeps): Promise<ChatResult> {
  const input = parseInput(raw);
  if (!input) return { status: 400, body: { error: 'Please type a shorter question (up to 600 characters).' } };

  const question = input.messages.at(-1)!.content;
  const emergency = looksLikeEmergency(question);
  // In an emergency the visitor always gets the vet message, whatever happens next.
  const fail = (status: number, error: string): ChatResult =>
    emergency ? { status: 200, body: { reply: EMERGENCY_MESSAGE, emergency } } : { status, body: { error } };

  try {
    const limit = await deps.checkLimit();
    if (limit === 'visitor') {
      return fail(429, 'You’ve reached today’s message limit. Please come back tomorrow, or ask in our community.');
    }
    if (limit === 'site') return fail(429, 'The chat is very busy today. Please try again tomorrow, or ask in our community.');

    const recent = input.messages.filter((m) => m.role === 'user').slice(-3).map((m) => m.content).join(' ');
    const viewing = deps.profiles.find((p) => p.id === input.petId);
    const found = findProfiles(deps.profiles, recent, viewing?.id);
    const context = [
      SITUATIONS[input.situation ?? ''],
      viewing && `The visitor opened the chat from the ${viewing.name} profile (/pets/${viewing.id}).`,
      emergency && 'The latest message looks like an emergency: start by telling them to contact a vet now.',
      found.length > 0
        ? `Pet It Right profile details:\n${found.map((p) => JSON.stringify(p)).join('\n')}`
        : 'No single profile matched this question.',
    ]
      .filter(Boolean)
      .join('\n\n');

    const response = await deps.client.beta.messages.create({
      model: deps.model || DEFAULT_MODEL,
      max_tokens: 4000,
      output_config: { effort: 'low' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: [
        {
          type: 'text',
          text: RULES + deps.profiles.map((p) => `${p.id}: ${p.name} (${p.category})`).join('\n'),
          cache_control: { type: 'ephemeral' },
        },
        { type: 'text', text: context },
      ],
      messages: input.messages,
    });

    if (response.stop_reason === 'refusal') {
      return fail(200, 'I can’t help with that one. For anything about your pet’s health, please ask a vet.');
    }
    const reply = response.content
      .flatMap((b) => (b.type === 'text' ? [b.text] : []))
      .join('')
      .trim()
      .slice(0, MAX_REPLY_CHARS);
    if (!reply) return fail(502, SORRY);
    return { status: 200, body: { reply, emergency } };
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      return fail(503, 'Lots of people are asking right now. Please try again in a minute.');
    }
    if (error instanceof Anthropic.APIError) console.error('pet-chat: AI error', error.status, error.type);
    else console.error('pet-chat:', error instanceof Error ? error.message : 'unknown error');
    return fail(502, SORRY);
  }
}
