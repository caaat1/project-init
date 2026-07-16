// @ts-check
import globals from 'globals'

// ts-node-backend-profile-only addition — browser globals for hand-written
// asset scripts, e.g. a small client-side script served alongside the API.
/** @type {import('eslint').Linter.Config} */
export const eslintConfigBrowserScript = {
  files: ['src/**/asset/**/*.js'],
  languageOptions: {
    globals: {
      ...globals.browser,
      ...globals.es2022,
    },
  },
}
