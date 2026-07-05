// @ts-check
import js from '@eslint/js'

// ===== JAVASCRIPT-SPECIFIC RULES =====
/** @type {import('eslint').Linter.Config} */
export const javascriptConfig = {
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
