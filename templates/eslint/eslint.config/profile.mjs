// @ts-check
//
// The single per-project knob file. Everything under section/ is reusable house
// style; only this file should need editing when the config is carried to another
// repo. Keep it minimal — resist parameterizing stable things (rule choices, file
// roots), or you rebuild the "dark forest" one level up.

/// <reference types="node" />
import { resolve } from 'node:path'

import ts from 'typescript' // already a devDependency

/** Repo root — this file sits one level under it, in eslint.config/. */
const rootDir = resolve(import.meta.dirname, '..')

/**
 * Derive eslint-plugin-import `pathGroups` from tsconfig.json `paths`, so the
 * alias list has a single source of truth (the resolver already reads tsconfig
 * for resolution; this closes the one remaining hand-maintained copy — import
 * ordering). tsconfig is JSONC, so it must be read via the TypeScript API rather
 * than a JSON import.
 */
function aliasPathGroups() {
  const { config } = ts.readConfigFile(
    resolve(rootDir, 'tsconfig.json'),
    ts.sys.readFile
  )
  const paths = config?.compilerOptions?.paths ?? {}
  return Object.keys(paths).map((pattern) => ({
    pattern: pattern.replace(/\/\*$/, '/**'), // '@shared/*' -> '@shared/**'
    group: 'internal',
  }))
}

export const profile = {
  rootDir,
  tsProject: './tsconfig.json',
  aliasPathGroups: aliasPathGroups(),
  // This-repo-specific ignore globs. Universal ignores stay in
  // section/ignorePatterns.mjs as house style.
  extraIgnores: [
    '&/**/*',
    'shared/**/*.d.ts',
    'src/assets/**/*',
    'src/views/**/*.js',
    'src/xDom/.stat/**',
  ],
}
