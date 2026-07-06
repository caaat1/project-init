// @ts-check
import importPlugin from 'eslint-plugin-import'
import promise from 'eslint-plugin-promise'
import security from 'eslint-plugin-security'
import unicorn from 'eslint-plugin-unicorn'
import globals from 'globals'

import { profile } from '../profile.mjs'

// ===== OPTIMIZED MAIN SOURCE FILES CONFIG =====
/** @type {import('eslint').Linter.Config} */
export const srcConfig = {
  files: [
    'script/**/*.{js,mjs,cjs,ts,tsx,mts,cts,jsx}',
    'src/**/*.{js,mjs,cjs,ts,tsx,mts,cts,jsx}',
  ],
  languageOptions: {
    globals: {
      ...globals.node,
      ...globals.es2022,
    },
  },
  // These plugins' types don't structurally satisfy ESLint's Plugin interface
  // (surfaced in-editor via ATA); all are valid plugins at runtime, so assert
  // the map shape, consistent with the typescript section.
  plugins: /** @type {import('eslint').Linter.Config['plugins']} */ (
    /** @type {unknown} */ ({
      import: importPlugin,
      promise,
      unicorn,
    })
  ),
  rules: {
    // Common backend rules
    curly: ['error', 'all'],
    'no-process-exit': 'error',
    'no-sync': 'warn',
    'no-eval': 'error',
    'no-implied-eval': 'off',
    'no-buffer-constructor': 'error',
    'prefer-promise-reject-errors': 'error',

    // Import rules
    'import/newline-after-import': ['error', { count: 1 }],
    'import/extensions': [
      'error',
      'ignorePackages',
      // Source extensions (resolved-to) never appear in specifiers; runtime
      // extensions always do. Without the mts/cts entries the rule falls back
      // to demanding the *resolved* extension (e.g. a `.d.mts` neighbor) on
      // `.mjs` imports.
      {
        cjs: 'always',
        cts: 'never',
        js: 'always',
        mjs: 'always',
        mts: 'never',
        ts: 'never',
      },
    ],
    'import/order': [
      'error',
      {
        alphabetize: {
          order: 'asc',
          caseInsensitive: true,
        },
        groups: [
          'builtin',
          'external',
          'internal',
          'parent',
          'sibling',
          'index',
        ],
        // Derived from tsconfig.json `paths` (see profile.mjs) — single source of truth.
        pathGroups: profile.aliasPathGroups,
        pathGroupsExcludedImportTypes: [
          'builtin',
          'external',
          'object',
          'type',
        ],
        'newlines-between': 'always',
      },
    ],
    'import/no-commonjs': 'error',
    'import/no-absolute-path': 'error',
    'import/no-unresolved': 'error',
    'import/no-duplicates': 'error',

    // Promise rules (strict)
    'promise/always-return': 'error',
    'promise/no-return-wrap': 'error',
    'promise/param-names': 'error',
    'promise/catch-or-return': 'error',
    'promise/no-nesting': 'warn',
    'promise/no-promise-in-callback': 'warn',
    'promise/no-callback-in-promise': 'warn',
    'promise/avoid-new': 'warn',

    // Unicorn rules (modern best practices)
    'unicorn/prefer-node-protocol': 'error',
    'unicorn/filename-case': [
      'error',
      {
        cases: {
          camelCase: true,
          pascalCase: true,
        },
      },
    ],
    'unicorn/no-array-reduce': 'error',
    'unicorn/no-null': 'off',
    'unicorn/prefer-ternary': 'error',
    'unicorn/no-instanceof-array': 'error',
    'unicorn/catch-error-name': 'error',

    // Restrict problematic patterns
    // 'no-restricted-imports': [
    //   'error',
    //   {
    //     patterns: ['./*', '../*', '../../*'], // Enforce absolute/aliased imports, disallow relative parent imports
    //   },
    // ],
    'no-restricted-syntax': [
      'error',
      {
        selector: 'WithStatement',
        message: 'with is disallowed in strict mode.',
      },
      {
        selector: 'ForInStatement',
        message:
          'for..in is disallowed. Use Object.keys/entries/values instead.',
      },
    ],

    // Security rules - enabled only for src files.
    // eslint-plugin-security ships no types, so with ATA off the editor infers
    // `configs` as {}. Assert the shape of the one member we read (its recommended
    // ruleset) — valid at runtime, consistent with the plugin casts.
    .../** @type {{ recommended: { rules: import('eslint').Linter.RulesRecord } } } */ (
      security.configs
    ).recommended.rules,
    'security/detect-possible-timing-attacks': 'error',
    // This rule is set to 'warn' by default, can be overridden by environment-specific configs
    'security/detect-object-injection': 'warn',
  },
  settings: {
    'import/resolver': {
      typescript: {
        alwaysTryTypes: true,
        project: profile.tsProject,
      },
    },
  },
}
