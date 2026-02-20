import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Dev-only plugin: proxies /api/gemini to the Gemini SDK locally
// so that `npm run dev` works without needing `vercel dev`.
function geminiDevProxy() {
  let envApiKey;
  return {
    name: 'gemini-dev-proxy',
    configureServer(server) {
      // Load GEMINI_API_KEY from .env at server start
      const env = loadEnv('development', process.cwd(), '');
      envApiKey = env.GEMINI_API_KEY;

      server.middlewares.use('/api/gemini', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method Not Allowed' }));
          return;
        }

        if (!envApiKey) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: 'GEMINI_API_KEY missing in .env' }));
          return;
        }

        // Read request body
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        const body = JSON.parse(Buffer.concat(chunks).toString());

        try {
          const { GoogleGenerativeAI } = await import('@google/generative-ai');
          const genAI = new GoogleGenerativeAI(envApiKey);
          const model = genAI.getGenerativeModel({ model: body.model || 'gemini-2.0-flash' });

          const result = await model.generateContent(body.contents);
          const response = await result.response;
          const text = response.text();

          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ text }));
        } catch (error) {
          console.error('Gemini dev proxy error:', error);
          res.statusCode = 500;
          res.end(JSON.stringify({ error: error.message || 'Proxy error' }));
        }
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
