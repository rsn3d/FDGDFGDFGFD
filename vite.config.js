import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Media manifest
 * --------------
 * At build time (and while `npm run dev` is running) this lists every file inside /public/assets.
 * The site uses it to know which videos / thumbnails / models / resume actually exist, so a missing
 * file shows the elegant placeholder instead of triggering a failed network request (no 404 noise,
 * no broken players). Add a file -> it is picked up automatically (dev) or on the next build (Pages).
 */
function mediaManifest() {
  const virtualId = 'virtual:media-manifest'
  const resolved = '\0' + virtualId
  let publicDir = ''

  const scan = (dir, base = '') => {
    if (!fs.existsSync(dir)) return []
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const rel = base ? `${base}/${entry.name}` : entry.name
      return entry.isDirectory() ? scan(path.join(dir, entry.name), rel) : [rel]
    })
  }

  return {
    name: 'media-manifest',
    configResolved(config) {
      publicDir = config.publicDir
    },
    resolveId(id) {
      if (id === virtualId) return resolved
      return undefined
    },
    load(id) {
      if (id !== resolved) return undefined
      const files = scan(path.join(publicDir, 'assets'), 'assets').filter((f) => !/\.txt$/i.test(f))
      return `export default ${JSON.stringify(files)}`
    },
    configureServer(server) {
      const assetsDir = path.join(publicDir, 'assets')
      server.watcher.add(assetsDir)
      const refresh = (file) => {
        if (!file.startsWith(assetsDir)) return
        const mod = server.moduleGraph.getModuleById(resolved)
        if (mod) server.moduleGraph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', refresh)
      server.watcher.on('unlink', refresh)
    },
  }
}

/**
 * GitHub Pages base path
 * ----------------------
 * - The deploy workflow (.github/workflows/deploy.yml) sets VITE_BASE automatically:
 *     project site  (https://user.github.io/my-repo/) -> "/my-repo/"
 *     user site     (https://user.github.io/)         -> "/"
 * - Locally (and for any other static host) it falls back to "./" which works from any folder.
 * Every asset in the app goes through `asset()` in src/lib/assets.js so paths stay correct.
 */
export default defineConfig({
  base: process.env.VITE_BASE || './', // relative by default: works under any repo name, folder or host
  plugins: [react(), mediaManifest()],
  build: {
    target: 'es2020',
    sourcemap: false,
    chunkSizeWarningLimit: 1400,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('/three/') || id.includes('three-stdlib') || id.includes('troika')) return 'three'
          if (id.includes('@react-three') || id.includes('postprocessing')) return 'r3f'
          if (id.includes('gsap')) return 'gsap'
          if (id.includes('framer-motion')) return 'motion'
          if (id.includes('react')) return 'react'
          return undefined
        },
      },
    },
  },
})
