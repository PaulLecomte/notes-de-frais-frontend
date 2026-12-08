import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, type ProxyOptions } from 'vite'

/**
 * Proxy de l'API : le navigateur appelle /api sur l'origine de l'application (port 5115),
 * le serveur de développement relaie au backend. Le backend n'autorise en CORS que les ports
 * 5101 à 5111 : passer par une même origine évite d'avoir à le modifier.
 * Cible configurable : API_PROXY_TARGET=http://autre-hote:8080 npm run dev
 */
const apiProxy: Record<string, ProxyOptions> = {
  '/api': {
    target: process.env.API_PROXY_TARGET ?? 'http://127.0.0.1:8080',
    // Pour le navigateur la requête est de même origine ; relayée telle quelle, son en-tête Origin
    // (http://localhost:5115) la ferait passer pour une requête CORS non autorisée : on le retire.
    configure: (proxy) => proxy.on('proxyReq', (proxyRequest) => proxyRequest.removeHeader('origin')),
  },
}

export default defineConfig({
  plugins: [react()],
  resolve: {
    // import { Button } from '@/ui' plutôt que des chemins relatifs ../../
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: { port: 5115, proxy: apiProxy },
  preview: { port: 5115, proxy: apiProxy },
})
