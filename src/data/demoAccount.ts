/**
 * Demo login for local development only.
 * It is created on first login attempt while running `npm run dev` (import.meta.env.DEV),
 * and is never available in a production build.
 * The email and password come from VITE_DEMO_EMAIL / VITE_DEMO_PASSWORD in .env.local (git-ignored).
 */
export const DEMO_ACCOUNT = {
  name: 'Demo Parent',
  email: (import.meta.env.VITE_DEMO_EMAIL as string | undefined) ?? '',
  city: 'Mumbai',
  password: (import.meta.env.VITE_DEMO_PASSWORD as string | undefined) ?? '',
};
