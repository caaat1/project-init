// @ts-check
import { defineConfig } from 'eslint/config'

import { AddonEnv } from './eslint.config/addon/env/class.mjs'
import { baseConfig } from './eslint.config/section/base.mjs'
import { browserScriptConfig } from './eslint.config/section/browserScript.mjs'
import { ignorePatterns } from './eslint.config/section/ignorePatterns.mjs'
import { javascriptConfig } from './eslint.config/section/javascript.mjs'
import { scriptConfig } from './eslint.config/section/script.mjs'
import {
  eslintSelfConfig,
  eslintSelfTypeAwareConfig,
} from './eslint.config/section/self.mjs'
import { srcConfig } from './eslint.config/section/src.mjs'
import { typescriptConfig } from './eslint.config/section/typescript.mjs'

const environmentAdditions = await AddonEnv.load()

/**
 * Flat ESLint config, composed from the per-concern modules in
 * `eslint.config/section/`.
 *
 * Two sections ship polished but intentionally disabled — each is inert until
 * lint scope broadens past `./src`, so neither is imported or listed below.
 * Enable one by importing it and adding it to the array:
 *
 * - {@link import("./eslint.config/section/typescriptTooling.mjs").toolingTsConfig}
 *   lints TS the type program excludes (the `tsconfig/**` glob). When enabling,
 *   also remove the matching `tsconfig/**` entry from
 *   {@link import("./eslint.config/section/typescript.mjs").typescriptConfig}'s
 *   `files`, so this section owns those files and the type-aware parser stops
 *   matching them (avoids "file not included in project").
 * - {@link import("./eslint.config/section/prisma.mjs").prismaConfig}
 *   relaxes type-safety rules for the `generated/prisma/**` output; effective
 *   once `generated/` is within lint scope.
 */
export default defineConfig([
  ignorePatterns,
  baseConfig,
  srcConfig,
  browserScriptConfig,
  scriptConfig,
  javascriptConfig,
  typescriptConfig,
  ...environmentAdditions,
  eslintSelfConfig,
  eslintSelfTypeAwareConfig,
])
