// @ts-check
import js from '@eslint/js'
import typescriptEslint from '@typescript-eslint/eslint-plugin'
import tsParser from '@typescript-eslint/parser'
import globals from 'globals'

// ===== SELF-LINTING CONFIG =====
/** @type {import('eslint').Linter.Config} */
export const eslintSelfConfig = {
  files: ['eslint.config.mjs', 'eslint.config/**/*.mjs'],
  languageOptions: {
    globals: {
      ...globals.node,
      ...globals.es2022,
    },
    parserOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
    },
  },
  rules: {
    ...js.configs.recommended.rules,
    curly: ['error', 'all'],
    'import/no-absolute-path': 'off',
    'import/no-unresolved': 'off',
    'no-undef': 'error',
    'no-unused-vars': [
      'error',
      {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
      },
    ],
  },
}

// Type-aware layer, scoped to eslint.config/ only (not the root eslint.config.mjs
// entry file, whose nearest config is still the root tsconfig.json). `project` is
// omitted in favour of projectService, matching the tooling-TS pattern in
// typescriptTooling.mjs — projectService discovers the nearest config itself,
// which for this tree is `eslint.config/jsconfig.json`.
/** @type {import('eslint').Linter.Config} */
export const eslintSelfTypeAwareConfig = {
  files: ['eslint.config/**/*.mjs'],
  languageOptions: {
    parser: tsParser,
    parserOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      project: false,
      projectService: true,
    },
  },
  // @typescript-eslint's published types don't structurally satisfy ESLint's
  // Plugin interface, though it is a valid plugin at runtime. Assert the map
  // shape so the Linter.Config annotation above stays honest for every other field.
  plugins: /** @type {import('eslint').Linter.Config['plugins']} */ (
    /** @type {unknown} */ ({
      '@typescript-eslint': typescriptEslint,
    })
  ),
  rules: {
    'no-unused-vars': 'off',
    ...typescriptEslint.configs.recommended.rules,
    '@typescript-eslint/no-unused-vars': [
      'error',
      {
        argsIgnorePattern: '^_',
        caughtErrors: 'none',
        varsIgnorePattern: '^_',
      },
    ],
  },
}
