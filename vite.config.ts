import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

import compression from 'vite-plugin-compression2'

import { trailingSlashLinks } from "./src/shared/router/trailingSlashPlugin";
import { cjkOtsikot } from "./src/shared/cjk/cjkOtsikotPlugin";
import { evasteet } from './src/shared/evasteet/evasteetPlugin'
import { EVASTEET } from './src/evasteasetukset'
export default defineConfig({
  plugins: [evasteet(EVASTEET), cjkOtsikot(), trailingSlashLinks(), react(), tailwindcss(), compression({ algorithms: ['brotliCompress'], threshold: 1024 })],
  // CRITICAL: required because we import from ../../shared/. Without this,
  // two React instances ship in the bundle and useContext returns null —
  // production renders a blank deep-night page. See lv_critical_react_dedupe.md.
  resolve: {
    dedupe: ['react', 'react-dom', 'react-router', 'react-router-dom'],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules')) {
            if (/[\\/]node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/.test(id)) return 'react-vendor'
            if (/[\\/]node_modules[\\/](i18next|react-i18next)/.test(id)) return 'i18n-vendor'
            if (/[\\/]node_modules[\\/]lucide-react/.test(id)) return 'ui-vendor'
          }
          return undefined
        },
      },
    },
  },
})
