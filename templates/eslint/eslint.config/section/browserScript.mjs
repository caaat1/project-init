// @ts-check
import globals from 'globals'

// ===== BROWSER ASSET SCRIPTS =====
/** @type {import('eslint').Linter.Config} */
export const browserScriptConfig = {
  files: ['src/**/asset/**/*.js'],
  languageOptions: {
    globals: {
      ...globals.browser,
      ...globals.es2022,
    },
  },
}
