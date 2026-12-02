import assert from 'node:assert/strict'
import test from 'node:test'

import { healthPath } from '@{{PROJECT_NAME}}/shared'

import { createApp } from './app.ts'

const statusOk = 200
const statusNotFound = 404

await test('GET health answers ok', async (): Promise<undefined> => {
  const response = await createApp().inject({ method: 'GET', url: healthPath })
  assert.equal(response.statusCode, statusOk)
  assert.deepEqual(response.json(), { status: 'ok' })
})

await test('an unknown route answers not found', async (): Promise<undefined> => {
  const response = await createApp().inject({ method: 'GET', url: '/unknown' })
  assert.equal(response.statusCode, statusNotFound)
})
