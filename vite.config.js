import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    headers: {
      // Prevents MIME-type sniffing attacks
      'X-Content-Type-Options': 'nosniff',
      // Prevents the app from being embedded in iframes on other origins
      'X-Frame-Options': 'DENY',
      // Don't send the referrer URL to external sites
      'Referrer-Policy': 'no-referrer',
      // Note: a strict CSP is intentionally omitted here.
      // Vite's React Fast Refresh requires 'unsafe-inline' and heic2any
      // requires 'unsafe-eval', which would make a dev-server CSP meaningless.
      // Set a proper CSP via HTTP headers on your production hosting server.
    },
  },
})
