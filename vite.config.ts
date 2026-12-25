import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const MODULE = 'virtual:assets'
const publicDir = path.resolve(import.meta.dirname, 'public')

/** Every .glb below public/, as "models/Animals_T/cow.glb". */
function listModels(dir = publicDir): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name)
    if (entry.isDirectory()) return listModels(file)
    return /\.glb$/i.test(entry.name) ? [path.relative(publicDir, file).split(path.sep).join('/')] : []
  })
}

/** Gives the page the list of models. While developing, the page reloads when a model is added or removed. */
function assetList(): Plugin {
  let diskRoot = ''
  return {
    name: 'asset-list',
    configResolved(config) {
      // the place on this computer is only known to the local server, never written into a build
      diskRoot = config.command === 'serve' ? publicDir : ''
    },
    resolveId: (id) => (id === MODULE ? '\0' + MODULE : undefined),
    load(id) {
      if (id !== '\0' + MODULE) return
      return `export const files = ${JSON.stringify(listModels())}; export const diskRoot = ${JSON.stringify(diskRoot)}`
    },
    configureServer(server) {
      let timer: ReturnType<typeof setTimeout>
      const changed = (file: string) => {
        if (!/\.glb$/i.test(file)) return
        clearTimeout(timer)
        timer = setTimeout(() => {
          const module = server.moduleGraph.getModuleById('\0' + MODULE)
          if (module) server.moduleGraph.invalidateModule(module)
          server.ws.send({ type: 'full-reload' })
        }, 300)
      }
      server.watcher.on('add', changed).on('unlink', changed)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), assetList()],
})
