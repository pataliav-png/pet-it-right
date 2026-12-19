/**
 * Accounts for Pet It Right.
 *
 * - When VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set (the live site), accounts live in
 *   Supabase: passwords are handled by Supabase Auth and profile details sit in the `profiles`
 *   table (see supabase/schema.sql).
 * - Without them (local development), accounts fall back to this browser's localStorage.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { DEMO_ACCOUNT } from '../data/demoAccount';
import { AuthUser } from '../types';
import { loadAccounts, saveAccounts, StoredAccount } from '../components/authStorage';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isCloudAuth = Boolean(SUPABASE_URL && SUPABASE_KEY);

let client: SupabaseClient | null = null;
function sb(): SupabaseClient {
  if (!client) client = createClient(SUPABASE_URL!, SUPABASE_KEY!);
  return client;
}

export class AuthError extends Error {}

/** Signed up, but the account must be confirmed from the email Supabase sends. */
export class ConfirmEmailError extends AuthError {}

export interface SignUpInput {
  name: string;
  email: string;
  city: string;
  password: string;
}

export type ProfilePatch = Partial<Pick<AuthUser, 'city' | 'savedPersonalityId' | 'savedPersonalityPercent'>>;

// ---------------------------------------------------------------------------
// Supabase
// ---------------------------------------------------------------------------

interface ProfileRow {
  id: string;
  name: string;
  city: string;
  saved_personality_id: string | null;
  saved_personality_percent: number | null;
}

async function loadProfile(id: string, email: string, fallback?: { name?: string; city?: string }): Promise<AuthUser> {
  const { data } = await sb().from('profiles').select('*').eq('id', id).maybeSingle<ProfileRow>();
  return {
    id,
    email,
    name: data?.name || fallback?.name || email.split('@')[0],
    city: data?.city || fallback?.city || 'Mumbai',
    savedPersonalityId: data?.saved_personality_id ?? undefined,
    savedPersonalityPercent: data?.saved_personality_percent ?? undefined,
  };
}

function friendly(message: string): string {
  if (/invalid login credentials/i.test(message)) return 'Incorrect email or password. Please try again.';
  if (/already registered|already exists/i.test(message)) return 'An account with this email already exists. Please log in instead.';
  if (/email not confirmed/i.test(message)) return 'Please confirm your email first. Check your inbox for the link we sent.';
  if (/rate limit/i.test(message)) return 'Too many attempts. Please wait a minute and try again.';
  return message;
}

// ---------------------------------------------------------------------------
// Local (browser-only) fallback
// ---------------------------------------------------------------------------

async function hashPassword(password: string): Promise<string> {
  const encoded = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

const toUser = (a: StoredAccount): AuthUser => ({
  id: a.id,
  name: a.name,
  email: a.email,
  city: a.city || 'Mumbai',
  savedPersonalityId: a.savedPersonalityId,
  savedPersonalityPercent: a.savedPersonalityPercent,
});

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export async function signUp({ name, email, city, password }: SignUpInput): Promise<AuthUser> {
  if (isCloudAuth) {
    const { data, error } = await sb().auth.signUp({
      email,
      password,
      options: {
        data: { name, city },
        emailRedirectTo: window.location.origin + import.meta.env.BASE_URL,
      },
    });
    if (error) throw new AuthError(friendly(error.message));
    // Supabase hides "already registered" behind an empty identities list.
    if (data.user && data.user.identities?.length === 0) {
      throw new AuthError('An account with this email already exists. Please log in instead.');
    }
    if (!data.session || !data.user) {
      throw new ConfirmEmailError(
        `Almost there! We sent a confirmation link to ${email}. Open it, then log in here.`
      );
    }
    return loadProfile(data.user.id, email, { name, city });
  }

  const accounts = loadAccounts();
  if (accounts.some((a) => a.email === email)) {
    throw new AuthError('An account with this email already exists. Please log in instead.');
  }
  const account: StoredAccount = {
    id: `usr_${Date.now()}`,
    name,
    email,
    city,
    passwordHash: await hashPassword(password),
  };
  saveAccounts([...accounts, account]);
  return toUser(account);
}

export async function logIn(identifier: string, password: string): Promise<AuthUser> {
  if (isCloudAuth) {
    if (!identifier.includes('@')) throw new AuthError('Please log in with your email address.');
    const { data, error } = await sb().auth.signInWithPassword({ email: identifier, password });
    if (error || !data.user) throw new AuthError(friendly(error?.message || 'Could not log in.'));
    const meta = data.user.user_metadata as { name?: string; city?: string };
    return loadProfile(data.user.id, data.user.email || identifier, meta);
  }

  const accounts = loadAccounts();
  // Dev-only demo account (see src/data/demoAccount.ts).
  if (import.meta.env.DEV && DEMO_ACCOUNT.email && DEMO_ACCOUNT.password) {
    const isDemoId = identifier === DEMO_ACCOUNT.email || identifier === DEMO_ACCOUNT.name.toLowerCase();
    if (isDemoId && !accounts.some((a) => a.email === DEMO_ACCOUNT.email)) {
      accounts.push({
        id: 'usr_demo',
        name: DEMO_ACCOUNT.name,
        email: DEMO_ACCOUNT.email,
        city: DEMO_ACCOUNT.city,
        passwordHash: await hashPassword(DEMO_ACCOUNT.password),
      });
      saveAccounts(accounts);
    }
  }
  const existing = accounts.find((a) => a.email === identifier || a.name.toLowerCase() === identifier);
  if (!existing) throw new AuthError('No account found for that name or email. Please sign up first.');
  if (existing.passwordHash !== (await hashPassword(password))) {
    throw new AuthError('Incorrect password. Please try again.');
  }
  return toUser(existing);
}

export async function logOut(): Promise<void> {
  if (isCloudAuth) await sb().auth.signOut();
}

/** The signed-in user from a still-valid session, or null. */
export async function restoreSession(): Promise<AuthUser | null> {
  if (!isCloudAuth) return null;
  const { data } = await sb().auth.getSession();
  const u = data.session?.user;
  if (!u) return null;
  return loadProfile(u.id, u.email || '', u.user_metadata as { name?: string; city?: string });
}

export async function updateProfile(userId: string, patch: ProfilePatch): Promise<void> {
  if (isCloudAuth) {
    const row: Partial<ProfileRow> = {};
    if (patch.city !== undefined) row.city = patch.city;
    if (patch.savedPersonalityId !== undefined) row.saved_personality_id = patch.savedPersonalityId;
    if (patch.savedPersonalityPercent !== undefined) row.saved_personality_percent = patch.savedPersonalityPercent;
    const { error } = await sb().from('profiles').update(row).eq('id', userId);
    if (error) console.warn('Profile update failed:', error.message);
    return;
  }
  saveAccounts(loadAccounts().map((a) => (a.id === userId ? { ...a, ...patch } : a)));
}
