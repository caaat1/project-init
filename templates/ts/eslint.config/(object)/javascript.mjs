// @ts-check
import js from '@eslint/js'

// ts-node-backend-profile-only addition — the shared eslint core (base.mjs)
// only covers src/**/*.{ts,mts,cts}; this covers plain .js under src/ (e.g.
// hand-written browser assets), which xDom's own tree has no equivalent for.
/** @type {import('eslint').Linter.Config} */
export const eslintConfigJavascript = {
  files: ['src/**/*.{js,mjs,cjs}'],
  rules: {
    ...js.configs.recommended.rules,
    'no-unused-vars': [
      'error',
      {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
      },
    ],
  },
}
