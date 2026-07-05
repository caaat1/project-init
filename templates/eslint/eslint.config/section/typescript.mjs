// @ts-check
import typescriptEslint from '@typescript-eslint/eslint-plugin'
import tsParser from '@typescript-eslint/parser'

import noVisibilityWideningPlugin from '../plugin/no-visibility-widening.mjs'
import requireOverridePlugin from '../plugin/require-override-for-abstract.mjs'
import { profile } from '../profile.mjs'

// ===== TYPESCRIPT-SPECIFIC CONFIG =====
/** @type {import('eslint').Linter.Config} */
export const typescriptConfig = {
  files: [
    'generated/prisma/**/*.{ts,tsx,mts,cts}',
    'prisma.config.ts',
    'prisma/**/*.{ts,tsx,mts,cts}',
    'script/**/*.{ts,tsx,mts,cts}',
    'scripts/**/*.{ts,tsx,mts,cts}',
    'src/**/*.{ts,tsx,mts,cts}',
    'tests/**/*.{ts,tsx,mts,cts}',
    'tsconfig/**/*.{ts,tsx,mts,cts}',
  ],
  languageOptions: {
    parser: tsParser,
    parserOptions: {
      ecmaVersion: 'latest',
      project: profile.tsProject,
      sourceType: 'module',
      tsconfigRootDir: profile.rootDir,
    },
  },
  // @typescript-eslint's published types and the local-rules plugin (whose
  // rule `meta.type` is a plain string) don't structurally satisfy ESLint's
  // Plugin interface, though both are valid plugins at runtime. Assert the map
  // shape so the Linter.Config annotation above stays honest for every other field.
  plugins: /** @type {import('eslint').Linter.Config['plugins']} */ (
    /** @type {unknown} */ ({
      '@typescript-eslint': typescriptEslint,
      localRules: {
        rules: {
          ...requireOverridePlugin.rules,
          ...noVisibilityWideningPlugin.rules,
        },
      },
    })
  ),
  rules: {
    // Disable conflicting base rules
    'no-unused-vars': 'off',
    'no-implied-eval': 'off',
    'no-dupe-class-members': 'off',
    'no-loss-of-precision': 'off',
    'no-magic-numbers': 'off',

    // TypeScript rules
    ...typescriptEslint.configs.recommended.rules,
    ...typescriptEslint.configs['recommended-requiring-type-checking'].rules,

    // Your strict rules
    '@typescript-eslint/await-thenable': 'error',
    '@typescript-eslint/explicit-function-return-type': [
      'error',
      {
        allowExpressions: false,
        allowTypedFunctionExpressions: false,
        allowHigherOrderFunctions: false,
        allowDirectConstAssertionInArrowFunctions: false,
        allowConciseArrowFunctionExpressionsStartingWithVoid: false,
      },
    ],
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/no-floating-promises': ['error', { ignoreVoid: false }],
    '@typescript-eslint/no-unsafe-assignment': 'error',
    '@typescript-eslint/no-unsafe-call': 'error',
    '@typescript-eslint/no-unsafe-member-access': 'error',
    '@typescript-eslint/no-unsafe-return': 'error',
    '@typescript-eslint/require-await': 'error',
    '@typescript-eslint/strict-boolean-expressions': [
      'error',
      {
        allowString: false,
        allowNumber: false,
        allowNullableObject: false,
        allowNullableBoolean: false,
        allowNullableString: false,
        allowNullableNumber: false,
        allowAny: false,
      },
    ],
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    '@typescript-eslint/no-base-to-string': 'error',
    '@typescript-eslint/no-dupe-class-members': 'error',
    '@typescript-eslint/no-implied-eval': 'error',
    '@typescript-eslint/no-misused-promises': 'error',
    '@typescript-eslint/no-unused-vars': [
      'error',
      {
        argsIgnorePattern: '^_',
        caughtErrors: 'none',
        varsIgnorePattern: '^_',
      },
    ],
    '@typescript-eslint/prefer-readonly': 'warn',
    '@typescript-eslint/prefer-ts-expect-error': 'warn',
    '@typescript-eslint/restrict-template-expressions': [
      'error',
      {
        allowAny: false,
        allowBoolean: true,
        allowNullish: true,
        allowNumber: true,
      },
    ],
    '@typescript-eslint/unbound-method': 'error',
    '@typescript-eslint/no-magic-numbers': [
      'warn',
      {
        ignore: [-1, 0, 1],
        ignoreEnums: true,
        ignoreNumericLiteralTypes: true,
        ignoreReadonlyClassProperties: true,
        ignoreTypeIndexes: true,
      },
    ],
    '@typescript-eslint/no-unnecessary-type-assertion': 'error',
    '@typescript-eslint/no-redundant-type-constituents': 'error',
    '@typescript-eslint/prefer-nullish-coalescing': 'error',
    '@typescript-eslint/prefer-optional-chain': 'error',
    // Disallow explicit type annotations that are obvious from the initializer
    '@typescript-eslint/no-inferrable-types': [
      'error',
      { ignoreParameters: true, ignoreProperties: true },
    ],
    '@typescript-eslint/consistent-type-imports': [
      'error',
      { prefer: 'type-imports', fixStyle: 'separate-type-imports' },
    ],
    // Local custom rules
    'localRules/require-override-for-abstract': 'error',
    'localRules/no-visibility-widening': 'error',
  },
}
