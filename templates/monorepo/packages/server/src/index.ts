import { createApp } from './app.ts'

const serverName = '{{PROJECT_NAME}} server'
const portDefault = 3000
const port = Number(process.env['PORT'] ?? portDefault)

const app = createApp()
await app.listen({ port })
process.stdout.write(`${serverName} listening on port ${String(port)}\n`)
