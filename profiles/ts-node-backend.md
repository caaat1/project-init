# Profile: ts-node-backend

Strict-TypeScript Node service (ESM, NodeNext). Entry point: `src/_index.ts`; build to `dist/`.

## File map

Copy from `templates/`, filling `{{PROJECT_NAME}}` and `{{DESCRIPTION}}`:

| Template                        | Destination               | Notes                                                       |
| ------------------------------- | ------------------------- | ----------------------------------------------------------- |
| `common/.gitignore`             | `.gitignore`              |                                                             |
| `common/.gitattributes`         | `.gitattributes`          |                                                             |
| `common/.editorconfig`          | `.editorconfig`           |                                                             |
| `common/.cspell.config.yml`     | `.cspell.config.yml`      | See cspell note below; grow `words` as the project accumulates vocabulary |
| `common/CLAUDE.md`              | `CLAUDE.md`               | Fill placeholders; extend once real architecture exists     |
| `ts/tsconfig.json`              | `tsconfig.json`           | Add path aliases beyond `@/*` only when the dirs exist      |
| `ts/package.json`               | `package.json`            | Fill placeholders; apply conditional trims below            |
| `ts/.prettierrc`                | `.prettierrc`             |                                                             |
| `ts/.prettierignore`            | `.prettierignore`         |                                                             |
| `ts/nodemon.json`               | `nodemon.json`            |                                                             |
| `ts/.depcheckrc`                | `.depcheckrc`             |                                                             |
| `eslint/eslint.config.mjs`      | `eslint.config.mjs`       |                                                             |
| `eslint/eslint.config/`         | `eslint.config/`          | Shared core — see eslint note below                         |
| `ts/eslint.config/(object)/*.mjs` | `eslint.config/(object)/` | Backend-only additions — see eslint note below              |
| `husky/pre-commit`, `pre-push`  | `.husky/`                 | Only if hooks chosen; after `npx husky init`                |
| `vscode/settings.json`          | `.vscode/settings.json`   | See settings note below                                     |
| `vscode/extensions.json`        | `.vscode/extensions.json` |                                                             |

Settings note: in `.vscode/settings.json`, pick fresh `workbench.colorCustomizations` hues (they are per-project identity) and drop the `markdown.styles` entry. `eslint.runtime` and `js/ts.tsserver.automaticTypeAcquisition.enabled` are deliberately *not* in this file — they're machine-level, not per-project, and already live in Konstantin's VS Code Settings Profile (confirmed 2026-07-16); adding them to workspace settings would just be redundant duplication of a setting that has nothing to do with any one project.

Eslint note: `eslint/eslint.config/` is the shared core (same one `vsc-extension` uses) — `(array)/strict.mjs`, `(object)/{ignores,self,base}.mjs`, `(object)/base/findProjectRootDir.mjs`, `(object)/forImportPlugin/*.mjs`, `(plugin)/*.mjs`, `jsconfig.json`. This profile then layers its own additions on top, copied from `ts/eslint.config/(object)/` into the same `eslint.config/(object)/` directory: `javascript.mjs` (plain `.js` under `src/**`), `browserScript.mjs` (browser globals for `src/**/asset/**`), `script.mjs` (relaxed rules for a `script/**` dir), and — only if Database (Prisma) is chosen — `prisma.mjs` (relaxes type-safety for `generated/prisma/**`). After copying, edit `eslint.config/(array)/strict.mjs`: import each and append to the exported array (append `eslintConfigPrisma` too, only if Prisma). Nothing else in `eslint.config/` needs editing — there's no more standalone per-project knob file; `base.mjs` itself is where a profile's own settings tweaks would go, if it ever needed one (`vsc-extension` has an example).

The AddonEnv/`.env`-for-linting mechanism from the old eslint templates is gone — this core has no dependency on `.env` or a `shared/` runtime helper. `dotenv` and `.env` are still needed here, just for the app's own runtime config (`PORT`, `DATABASE_URL`), not for eslint.

Cspell note: `common/.cspell.config.yml`'s `words` list was audited against what actually renders from the templates (2026-07-16) and pruned to just `ehthumbs`/`eslintcache`/`nodenext` — the only entries that occurred anywhere outside the cspell config file itself (`.gitignore`, `package.json`'s lint scripts, `tsconfig.json`/`jsconfig.json`). Stale entries dropped: `Caaat` (xDom's own npm scope, irrelevant here), `dbname`/`Konstantin`/`noopener`/`noreferrer`/`pids`/`subfolders` (no source), and `dotenv` (a real dependency of this profile, but not present in any static template file — it only becomes literal text in the *installed* `package.json` after `npm install dotenv` runs, so don't pre-add it; let cspell flag it live if it ever does, per "grow as needed" below).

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
.env            ← PORT, and DATABASE_URL placeholder if Prisma chosen; never committed
```

## Dependency sets

Names only — install current versions.

**Always (dev):** `typescript` `@types/node` `tsx` `rimraf` `prettier` `dotenv` `nodemon`
**Lint (dev, always):** `eslint` `@eslint/js` `@typescript-eslint/eslint-plugin` `@typescript-eslint/parser` `eslint-plugin-import-x` `eslint-plugin-promise` `eslint-plugin-security` `eslint-plugin-unicorn` `eslint-import-resolver-typescript` `find-up` `globals` — nice-to-have, matches editor hover info even with ATA off: `@types/eslint-plugin-promise` `@types/eslint-plugin-security`
**Hooks (dev, if husky):** `husky` `lint-staged`
**Server stack (if chosen):** `express` `cors` `helmet` `morgan` `http-status-codes` `zod` + dev `@types/express` `@types/cors` `@types/morgan`
**Logging (if server stack):** `pino` `pino-pretty`
**Database (if Prisma):** `@prisma/client` `@prisma/adapter-pg` `pg` + dev `prisma` `@types/pg`

Install `eslint`, `@typescript-eslint/*`, and the `eslint-plugin-*` set with **no version pin** (bare `npm install <name>`, letting npm resolve current majors) — `eslint-plugin-import` (the un-forked package, still occasionally pulled in transitively) caps its peer range below `eslint-plugin-unicorn`'s current floor, which is why `eslint-plugin-import-x` replaces it above and `package.json`'s `overrides` block forces any transitive `eslint-plugin-import` to accept whatever `eslint` is installed. Confirmed working together as of 2026-07-16; if a future install hits a fresh `ERESOLVE`, that's this same class of conflict recurring with a newer version bump.

## Conditional trims

- **No database:** delete `db:*` scripts from package.json; remove `/generated/` handling concerns.
- **Database:** after install run `npx prisma init --datasource-provider postgresql`; add `"postinstall": "prisma generate"` script; copy `ts/eslint.config/(object)/prisma.mjs` and wire `eslintConfigPrisma` into `(array)/strict.mjs` once `generated/` is in lint scope; leave migration for after the user supplies credentials — note it as a follow-up.
- **No husky:** delete the `lint-staged` block from package.json; skip `.husky/`.
- **Husky:** `npx husky init` (adds the `prepare` script), then overwrite `.husky/pre-commit` and copy `.husky/pre-push` from templates.
- **No server stack:** `_index.ts` is the plain main() variant; skip logging set.

## Verify

1. `npm run validate` — clean.
2. Smoke: server stack → start `npm run dev` in background, `GET /health` returns 200, stop it. Plain → `npx tsx src/_index.ts` exits 0 with the startup log line.
3. `npm run build` — emits `dist/_index.js`; `npm start` behaves like the smoke run.
