// @ts-check
import typescriptEslint from '@typescript-eslint/eslint-plugin'
import tsParser from '@typescript-eslint/parser'

// ===== TOOLING TS CONFIG (no type-aware program) =====
// Lints TypeScript that lives outside the main tsconfig program — e.g. tsconfig/**,
// which tsconfig.json's `exclude` keeps out of the type-checked build — so `project`
// is intentionally omitted in favour of projectService. Opt in from the root
// composition when tooling TS should be linted.
/** @type {import('eslint').Linter.Config} */
export const toolingTsConfig = {
  files: ['tsconfig/**/*.{ts,tsx,mts,cts}'],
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
