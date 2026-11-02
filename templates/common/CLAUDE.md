# {{PROJECT_NAME}}

{{DESCRIPTION}}

## Commands

- `npm run dev` — watch-mode dev loop (nodemon → tsx)
- `npm run validate` — type-check + lint + format check; must pass before push
- `npm run lint:src:fix` — lint with autofix over `./src`

## Conventions

- Generic type parameters use a `T_` prefix (`T_Name`, not `TName`) — the underscore makes `T` a separate word boundary.
- Files and directories starting with `-` are temporary: git-ignored and excluded from tsconfig.
- `package-lock.json` is intentionally not committed.
- Keep JSON keys and config lists in ASCII order (`&` < `*` < `-` < `.` < digits < uppercase < lowercase) unless order is load-bearing.
- `verbatimModuleSyntax` is on — use `import type` for type-only imports.
- `moduleDetection: "force"` — every file is a module; global augmentations must use `declare global {}`.
