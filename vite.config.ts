import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode, isSsrBuild }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [
        react(),
        tailwindcss(),
        // The service worker is only for the browser build, not the
        // prerender bundle (vite build --ssr).
        !isSsrBuild && VitePWA({
          registerType: 'autoUpdate',
          includeAssets: ['favicon.png', 'robots.txt'],
          workbox: {
            // Pages are prerendered per route, so page loads must come from
            // the server, not from a cached copy of the home page.
            navigateFallback: null,
            // Never precache HTML: a cached index.html made returning visitors
            // see an old homepage after a deploy. Pages always come from the
            // network; only the hashed JS and CSS files are cached, plus the
            // small page shown when there is no connection.
            globPatterns: ['**/*.{js,css}', 'offline.html'],
            runtimeCaching: [{
              urlPattern: ({ request }) => request.mode === 'navigate',
              handler: 'NetworkOnly',
              options: { precacheFallback: { fallbackURL: 'offline.html' } },
            }],
            cleanupOutdatedCaches: true,
          },
          // The public site's app. The admin has its own manifest in
          // public/admin.webmanifest, linked by scripts/prerender.js.
          manifest: {
            id: '/',
            name: 'wbify Creative Studio',
            short_name: 'wbify',
            description: 'Expert Shopify & Web Services',
            theme_color: '#0f172a',
            background_color: '#ffffff',
            display: 'standalone',
            start_url: '/',
            scope: '/',
            icons: [
              { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
              { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
              { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
            ]
          }
        })
      ],
      define: {
        // Ensure Firebase variables are available even if prefixing is inconsistent
        'import.meta.env.VITE_FIREBASE_API_KEY': JSON.stringify(env.VITE_FIREBASE_API_KEY || env.FIREBASE_API_KEY),
        'import.meta.env.VITE_FIREBASE_AUTH_DOMAIN': JSON.stringify(env.VITE_FIREBASE_AUTH_DOMAIN || env.FIREBASE_AUTH_DOMAIN),
        'import.meta.env.VITE_FIREBASE_PROJECT_ID': JSON.stringify(env.VITE_FIREBASE_PROJECT_ID || env.FIREBASE_PROJECT_ID),
        'import.meta.env.VITE_FIREBASE_STORAGE_BUCKET': JSON.stringify(env.VITE_FIREBASE_STORAGE_BUCKET || env.FIREBASE_STORAGE_BUCKET),
        'import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID': JSON.stringify(env.VITE_FIREBASE_MESSAGING_SENDER_ID || env.FIREBASE_MESSAGING_SENDER_ID),
        'import.meta.env.VITE_FIREBASE_APP_ID': JSON.stringify(env.VITE_FIREBASE_APP_ID || env.FIREBASE_APP_ID),
        'import.meta.env.VITE_GOOGLE_CLIENT_ID': JSON.stringify(env.VITE_GOOGLE_CLIENT_ID || env.GOOGLE_CLIENT_ID),
      },
      ssr: {
        // CommonJS packages that Node can't import by name from the
        // prerender bundle; bundle them in instead.
        noExternal: ['react-helmet-async', 'react-google-recaptcha', 'react-async-script'],
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
