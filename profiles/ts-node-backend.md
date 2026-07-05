# Profile: ts-node-backend

Strict-TypeScript Node service (ESM, NodeNext). Entry point: `src/_index.ts`; build to `dist/`.

## File map

Copy from `templates/`, filling `{{PROJECT_NAME}}` and `{{DESCRIPTION}}`:

| Template                        | Destination               | Notes                                                       |
| ------------------------------- | ------------------------- | ----------------------------------------------------------- |
| `common/.gitignore`             | `.gitignore`              |                                                             |
| `common/.gitattributes`         | `.gitattributes`          |                                                             |
| `common/.editorconfig`          | `.editorconfig`           |                                                             |
| `common/.cspell.config.yml`     | `.cspell.config.yml`      | Grow `words` as the project accumulates vocabulary          |
| `common/CLAUDE.md`              | `CLAUDE.md`               | Fill placeholders; extend once real architecture exists     |
| `ts/tsconfig.json`              | `tsconfig.json`           | Add path aliases beyond `@/*` only when the dirs exist      |
| `ts/package.json`               | `package.json`            | Fill placeholders; apply conditional trims below            |
| `ts/.prettierrc`                | `.prettierrc`             |                                                             |
| `ts/.prettierignore`            | `.prettierignore`         |                                                             |
| `ts/nodemon.json`               | `nodemon.json`            |                                                             |
| `ts/.depcheckrc`                | `.depcheckrc`             |                                                             |
| `eslint/eslint.config.mjs`      | `eslint.config.mjs`       |                                                             |
| `eslint/eslint.config/`         | `eslint.config/`          | Then edit `profile.mjs`: reset `extraIgnores` to `[]`       |
| `shared/isEnvModeDev.*`         | `shared/`                 | Required by eslint env addon; app-usable via `@shared/*`    |
| `husky/pre-commit`, `pre-push`  | `.husky/`                 | Only if hooks chosen; after `npx husky init`                |
| `vscode/settings.json`          | `.vscode/settings.json`   | See settings note below                                     |
| `vscode/extensions.json`        | `.vscode/extensions.json` |                                                             |

Settings note: in `.vscode/settings.json`, pick fresh `workbench.colorCustomizations` hues (they are per-project identity), drop the `markdown.styles` entry, and verify the `eslint.runtime` path exists on this machine.

The eslint templates carry backend-2's per-concern sections; `eslint.config/profile.mjs` is the single per-project knob (root dir, tsconfig path, alias-derived import groups, extra ignores). Do not edit `section/` files for project needs.

`nodemon.json`'s `exec` is `tsx src/_index.ts` — matches the entry convention; no edit needed.

## Source tree

```text
src/
  _index.ts     ← runnable entry; for the server stack: express app with helmet/cors/morgan wired,
                  a GET /health route, listen on PORT from env (default 3000).
                  Plain-Node variant: a main() that logs startup and exits 0.
                  Must pass house lint as written: explicit `: void` return types on every
                  callback (route handlers, listen), numeric literals extracted to consts.
src/types/      ← empty dir kept for typeRoots (add .gitkeep)
test/           ← empty dir (add .gitkeep)
.env            ← PORT, IS_DEVELOPMENT=true, and DATABASE_URL placeholder if Prisma chosen; never committed
```

## Dependency sets

Names only — install current versions.

**Always (dev):** `typescript` `@types/node` `tsx` `rimraf` `prettier` `dotenv` `nodemon`
**Lint (dev, always):** `eslint` `@eslint/js` `@typescript-eslint/eslint-plugin` `@typescript-eslint/parser` `eslint-plugin-import` `eslint-plugin-promise` `eslint-plugin-security` `eslint-plugin-unicorn` `eslint-import-resolver-typescript` `find-up` `globals`
**Hooks (dev, if husky):** `husky` `lint-staged`
**Server stack (if chosen):** `express` `cors` `helmet` `morgan` `http-status-codes` `zod` + dev `@types/express` `@types/cors` `@types/morgan`
**Logging (if server stack):** `pino` `pino-pretty`
**Database (if Prisma):** `@prisma/client` `@prisma/adapter-pg` `pg` + dev `prisma` `@types/pg`

## Conditional trims

- **No database:** delete `db:*` scripts from package.json; remove `/generated/` handling concerns.
- **Database:** after install run `npx prisma init --datasource-provider postgresql`; add `"postinstall": "prisma generate"` script; leave migration for after the user supplies credentials — note it as a follow-up.
- **No husky:** delete the `lint-staged` block from package.json; skip `.husky/`.
- **Husky:** `npx husky init` (adds the `prepare` script), then overwrite `.husky/pre-commit` and copy `.husky/pre-push` from templates.
- **No server stack:** `_index.ts` is the plain main() variant; skip logging set.

## Verify

1. `npm run validate` — clean.
2. Smoke: server stack → start `npm run dev` in background, `GET /health` returns 200, stop it. Plain → `npx tsx src/_index.ts` exits 0 with the startup log line.
3. `npm run build` — emits `dist/_index.js`; `npm start` behaves like the smoke run.
