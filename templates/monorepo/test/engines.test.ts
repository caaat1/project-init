import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

import rootPackageJson from '../package.json' with { type: 'json' }

async function readWorkspaceManifest(workspace: string): Promise<unknown> {
  const text = await readFile(
    new URL(`../${workspace}/package.json`, import.meta.url),
    'utf8'
  )
  const manifest: unknown = JSON.parse(text)
  return manifest
}

await test('every workspace declares the root engines range', async (): Promise<undefined> => {
  const manifests = await Promise.all(
    rootPackageJson.workspaces.map(
      async (workspace: string): Promise<unknown> =>
        await readWorkspaceManifest(workspace)
    )
  )
  for (const manifest of manifests) {
    assert.partialDeepStrictEqual(manifest, {
      engines: rootPackageJson.engines,
    })
  }
})
