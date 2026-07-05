/**
 * @type {Array<object>} Environment-specific ESLint config additions for production.
 */
export const addonEnvProd = [
  {
    files: ['**/*.{js,ts,tsx,mts}'],
    rules: {
      // Production-specific strictness
      'no-console': 'error',
      'no-debugger': 'error',

      // Optional: Additional production strictness
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
]
