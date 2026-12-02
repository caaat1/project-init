import { type Health, healthPath } from '@{{PROJECT_NAME}}/shared'
import { type FastifyInstance, fastify } from 'fastify'

const health: Health = { status: 'ok' }

function createApp(): FastifyInstance {
  const app = fastify()
  app.get(healthPath, (): Health => health)
  return app
}

export { createApp }
