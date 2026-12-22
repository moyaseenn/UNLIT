/** Opens the listening room for a person: node tests/audio/listen-server.ts, then 127.0.0.1:4181/tests/audio/listen.html. */
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const server = await createServer({ configFile: join(dirname(fileURLToPath(import.meta.url)), 'vite.config.ts') })
await server.listen()
console.log('http://127.0.0.1:4181/tests/audio/listen.html')
