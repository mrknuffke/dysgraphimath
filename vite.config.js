/* global process, Buffer */
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { handleGeminiRequest } from './api/_gemini.js'

// Dev-only plugin: proxies /api/gemini to the Gemini SDK locally
// so that `npm run dev` works without needing `vercel dev`.
function geminiDevProxy() {
  return {
    name: 'gemini-dev-proxy',
    configureServer(server) {
      const env = loadEnv('development', process.cwd(), '');

      server.middlewares.use('/api/gemini', async (req, res) => {
        const reply = (status, body) => {
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(body));
        };
        if (req.method !== 'POST') return reply(405, { code: 'bad_request' });

        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        let body;
        try {
          body = JSON.parse(Buffer.concat(chunks).toString());
        } catch {
          return reply(400, { code: 'bad_request' });
        }
        // On your own computer the passcode is only asked for if .env sets one.
        const result = await handleGeminiRequest(body, env, { needsPasscode: !!env.FAMILY_PASSCODE });
        return reply(result.status, result.body);
      });
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  optimizeDeps: {
    include: ['heic2any']
  },
  plugins: [
    geminiDevProxy(),
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['logo.png', 'logo-192.png'],
      workbox: {
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024 // 3 MB
      },
      manifest: {
        name: 'DysgraphiMath',
        short_name: 'DysgraphiMath',
        description: 'Accessible math problem-solver for handwritten adjustments.',
        theme_color: '#ffffff',
        background_color: '#ffffff',
        display: 'standalone',
        scope: '/',
        start_url: '/',
        orientation: 'portrait',
        icons: [
          {
            src: 'logo-192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'logo.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      },
      devOptions: {
        enabled: true
      }
    })
  ],
})
