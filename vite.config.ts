import { copyFileSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * The live site is served from https://petitright.com/ (custom domain, see public/CNAME).
 * Set BASE_PATH=/pet-it-right/ to build for https://mavrok123.github.io/pet-it-right/ instead.
 */
const PROD_BASE = process.env.BASE_PATH || '/';

/**
 * Data files point at public images with absolute paths like '/images/pets/pug.jpg'.
 * In the production build, prefix those string literals with the base path.
 */
function prefixPublicPaths(base: string): Plugin {
  return {
    name: 'prefix-public-paths',
    apply: 'build',
    transform(code, id) {
      if (!/[\\/]src[\\/].*\.[jt]sx?$/.test(id) || !code.includes('/images/')) return null;
      return { code: code.replace(/(['"`])\/images\//g, `$1${base}images/`), map: null };
    },
  };
}

/** GitHub Pages has no SPA rewrites: serve the app for unknown paths too. */
function spaFallback(): Plugin {
  return {
    name: 'spa-404-fallback',
    apply: 'build',
    closeBundle() {
      const dist = resolve(__dirname, 'dist');
      copyFileSync(resolve(dist, 'index.html'), resolve(dist, '404.html'));
    },
  };
}

/** Local development only: runs the chat backend at /api/pet-chat, using the AI sign-in or key on this computer. */
function devPetChat(): Plugin {
  return {
    name: 'dev-pet-chat',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/pet-chat', async (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        try {
          let text = '';
          for await (const chunk of req) text += chunk;
          const { default: Anthropic } = await import('@anthropic-ai/sdk');
          const { handleChat } = await server.ssrLoadModule('/supabase/functions/pet-chat/core.ts');
          const profiles = JSON.parse(readFileSync(resolve(__dirname, 'supabase/functions/pet-chat/profiles.json'), 'utf8'));
          const result = await handleChat(JSON.parse(text), {
            client: new Anthropic({ timeout: 40_000, maxRetries: 1 }),
            profiles,
            model: process.env.CHAT_MODEL,
            checkLimit: async () => 'ok',
          });
          res.statusCode = result.status;
          res.end(JSON.stringify(result.body));
        } catch (error) {
          console.error('pet-chat (dev):', error);
          res.statusCode = 500;
          res.end(JSON.stringify({ error: 'The assistant is not set up on this computer yet.' }));
        }
      });
    },
  };
}

export default defineConfig(({ command }) => {
  const base = command === 'build' ? PROD_BASE : '/';
  return {
    base,
    plugins: [react(), prefixPublicPaths(base), spaFallback(), devPetChat()],
  };
});
