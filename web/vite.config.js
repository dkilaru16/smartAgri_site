import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/* public/privacy/index.html is served at /privacy in production; Vite's own servers would show the home page instead */
const serve = server => {
  server.middlewares.use((req, _res, next) => {
    if (/^\/privacy\/?(\?|$)/.test(req.url)) req.url = '/privacy/index.html'
    next()
  })
}
const privacyRoute = { name: 'privacy-route', configureServer: serve, configurePreviewServer: serve }

export default defineConfig({ plugins: [react(), privacyRoute], base: './', build: { assetsInlineLimit: 0 } })
