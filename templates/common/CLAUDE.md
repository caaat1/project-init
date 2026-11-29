# {{PROJECT_NAME}}

{{DESCRIPTION}}

## Commands

- `npm run dev` — watch-mode dev loop (nodemon → tsx)
- `npm run validate` — type-check, lint, `taut-check`, tests and the stats check; must pass before push
- `npm run lint:fix` — lint with autofix; ESLint also formats (taut runs Prettier inside it)

## Conventions

- Generic type parameters use a `T_` prefix (`T_Name`, not `TName`) — the underscore makes `T` a separate word boundary.
- Files and directories starting with `-` are temporary: git-ignored and excluded from tsconfig.
- `package-lock.json` is intentionally not committed.
- Keep JSON keys and config lists in ASCII order (`&` < `*` < `-` < `.` < digits < uppercase < lowercase) unless order is load-bearing.
- `verbatimModuleSyntax` is on — use `import type` for type-only imports.
- Relative imports name the `.ts` file (`./app.ts`): Node runs the sources as they are, and the build rewrites the specifiers to `.js` (`rewriteRelativeImportExtensions`).
- Lint is taut, every rule on at its strictest. Where the project needs less, `eslint.config.ts` records the decision with its reason, and `taut-check` keeps the records honest.
- `moduleDetection: "force"` — every file is a module; global augmentations must use `declare global {}`.
