import type { Linter } from 'eslint'
import {
  type Project,
  buildLayerList,
  buildProject,
  extendRuleEntry,
  pluginNNamespace,
  pluginTypescriptEslintFile,
  pluginTypescriptEslintLayer,
} from '@fibber/eslint-config-taut'

import packageJson from './package.json' with { type: 'json' }

const ruleReadonly = '@typescript-eslint/prefer-readonly-parameter-types'
const readonlyRecord = pluginTypescriptEslintLayer.decision.find(
  (decision) => decision.rule === ruleReadonly
)
if (readonlyRecord?.kind !== 'relaxation') {
  throw new Error(`${ruleReadonly}: no relaxation in the TypeScript layer`)
}
const vscodeTypeMutable = ['ExtensionContext']

const taut: Project = buildProject({
  decision: [
    {
      decided: '{{DATE}}',
      entry: extendRuleEntry(readonlyRecord.entry, {
        allow: [
          { from: 'package', name: vscodeTypeMutable, package: 'vscode' },
        ],
      }),
      files: [...pluginTypescriptEslintFile],
      kind: 'relaxation',
      lesson: 'readonly can reach only as deep as the types the code owns',
      reason:
        'VS Code hands the extension its own types, which are mutable and ' +
        'cannot be wrapped; each one the extension takes is named here',
      rule: ruleReadonly,
    },
  ],
  layer: buildLayerList({ engines: packageJson.engines.node }),
})

const config: Linter.Config[] = [
  {
    ignores: [
      'dist/',
      'out/',
      'stats/general/data/',
      'stats/general/graph/',
      'stats/general/latest.md',
    ],
  },
  ...taut.config,
  {
    name: 'project/environment/vscode',
    settings: {
      'import-x/core-modules': ['vscode'],
      [pluginNNamespace]: { allowModules: ['vscode'] },
    },
  },
]

export { taut }
export default config
