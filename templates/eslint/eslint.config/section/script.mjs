// @ts-check

// ===== SCRIPT DIRECTORY OVERRIDES =====
/** @type {import('eslint').Linter.Config} */
export const scriptConfig = {
  files: ['script/**/*.{js,mjs,cjs,ts,mts,cts}'],
  rules: {
    'no-sync': 'off',
    'unicorn/filename-case': [
      'error',
      {
        cases: {
          camelCase: true,
          kebabCase: true,
          pascalCase: true,
        },
      },
    ],
  },
}
