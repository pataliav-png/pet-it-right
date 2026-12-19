/** Local (this-browser-only) account storage. */

export interface StoredAccount {
  id: string;
  name: string;
  email: string;
  city: string;
  passwordHash: string;
  savedPersonalityId?: string;
  savedPersonalityPercent?: number;
}

const USERS_STORAGE_KEY = 'petitright_accounts_v1';

export function loadAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveAccounts(accounts: StoredAccount[]) {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage limits
  }
}
