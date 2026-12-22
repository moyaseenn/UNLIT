/**
 * Serves the listening page and the measuring bench on 127.0.0.1:4181, and
 * keeps the recordings that the bench sends back in .cache/sound.
 */
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const out = join(root, '.cache/sound')

const recorder = (): Plugin => ({
  name: 'recorder',
  configureServer(server) {
    server.middlewares.use('/save', (req, res) => {
      const asked = new URL(req.url ?? '/', 'http://localhost').searchParams
      const name = asked.get('name') ?? ''
      if (req.method !== 'POST' || !/^[a-z0-9]+(\/[A-Za-z0-9._ -]+)+$/.test(name) || name.includes('..')) {
        res.statusCode = 400
        res.end()
        return
      }
      const parts: Buffer[] = []
      req.on('data', (part: Buffer) => parts.push(part))
      req.on('end', () => {
        const file = join(out, name)
        mkdirSync(dirname(file), { recursive: true })
        // Long recordings arrive in pieces, in order.
        if (asked.get('part') === '0') writeFileSync(file, Buffer.concat(parts))
        else appendFileSync(file, Buffer.concat(parts))
        res.end('ok')
      })
    })
  },
})

export default defineConfig({
  root,
  cacheDir: join(out, 'vite'),
  plugins: [recorder()],
  worker: { format: 'iife' },
  server: { host: '127.0.0.1', port: Number(process.env.SOUND_PORT ?? 4181), strictPort: true, hmr: false, watch: null, fs: { strict: true } },
})
