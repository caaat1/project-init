import type { Linter } from 'eslint'
import {
  type Project,
  buildLayerList,
  buildProject,
  fileCode,
  pluginNNamespace,
} from '@fibber/eslint-config-taut'

import packageJson from './package.json' with { type: 'json' }

const taut: Project = buildProject({
  decision: [
    {
      decided: '{{DATE}}',
      files: [...fileCode],
      kind: 'policy',
      options: [{ allowedVariables: ['PORT'] }],
      reason:
        'a service reads its deployment settings from the environment; ' +
        'each variable it reads is named here',
      rule: `${pluginNNamespace}/no-process-env`,
    },
  ],
  layer: buildLayerList({ engines: packageJson.engines.node }),
})

const config: Linter.Config[] = [
  {
    ignores: [
      'dist/',
      'stats/general/data/',
      'stats/general/graph/',
      'stats/general/latest.md',
    ],
  },
  ...taut.config,
]

export { taut }
export default config
