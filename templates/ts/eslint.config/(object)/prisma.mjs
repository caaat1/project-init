// @ts-check

// ts-node-backend-profile-only addition, wired only when Database (Prisma) is
// chosen. Relaxes type-safety rules for generated Prisma client code under
// generated/prisma/**, which would otherwise be held to the strict
// typescript rules in base.mjs. Opt in from (array)/strict.mjs once
// generated/ is within lint scope.
/** @type {import('eslint').Linter.Config} */
export const eslintConfigPrisma = {
  files: ['generated/prisma/**/*.ts'],
  rules: {
    '@typescript-eslint/no-explicit-any': 'off',
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    '@typescript-eslint/no-unsafe-assignment': 'off',
    '@typescript-eslint/no-unsafe-call': 'off',
    '@typescript-eslint/no-unsafe-member-access': 'off',
    '@typescript-eslint/no-unsafe-return': 'off',
  },
}
