// @ts-check

// ts-node-backend-profile-only addition — relaxes rules that don't fit
// standalone operational scripts (e.g. sync-style code is fine outside
// request-handling paths), and permits kebab-case filenames there.
/** @type {import('eslint').Linter.Config} */
export const eslintConfigScript = {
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
