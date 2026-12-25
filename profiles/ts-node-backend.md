# Profile: ts-node-backend

Strict-TypeScript Node service (ESM, NodeNext). Entry point: `src/index.ts`; build to `dist/index.js`. Lint is taut (`@fibber/eslint-config-taut`): every rule on at its strictest, Prettier inside ESLint, each relaxation a recorded decision.

## File map

Copy from `templates/`, filling `{{PROJECT_NAME}}`, `{{DESCRIPTION}}` and `{{DATE}}`:

| Template                                         | Destination                     | Notes                                                                     |
| ------------------------------------------------ | ------------------------------- | ------------------------------------------------------------------------- |
| `common/.gitignore`                              | `.gitignore`                    | Grows from `node_modules/` and the lockfile: add each producer's entry, under its reason line, as the scaffold brings it (see Gitignore note) |
| `common/.gitattributes`                          | `.gitattributes`                |                                                                           |
| `common/.editorconfig`                           | `.editorconfig`                 |                                                                           |
| `common/.npmrc`                                  | `.npmrc`                        | `allow-git=root`: taut and code-growth install from git tags              |
| `common/cspell.config.json`                      | `cspell.config.json`            | See cspell note below; grow `words` as the project accumulates vocabulary |
| `common/CLAUDE.md`                               | `CLAUDE.md`                     | Fill placeholders; extend once real architecture exists                   |
| `common/stats/general/config.json` | `stats/general/config.json` | Always; fill `{{PROJECT_NAME}}` — see Stats note below |
| `ts/tsconfig.json`                               | `tsconfig.json`                 | The whole project, never emitted — see Testing note below                 |
| `ts/tsconfig.build.json`                         | `tsconfig.build.json`           | What `npm run build` emits: `src/` without its tests                      |
| `ts/package.json`                                | `package.json`                  | Fill placeholders; apply conditional trims below                          |
| `ts/eslint.config.ts`                            | `eslint.config.ts`              | Fill `{{DATE}}` (today); see Lint note below                              |
| `ts/nodemon.json`                                | `nodemon.json`                  |                                                                           |
| `husky/pre-commit`, `pre-push`                   | `.husky/`                       | Only if hooks chosen; after `npx husky init`                              |
| `vscode/settings.json`                           | `.vscode/settings.json`         | See settings note below                                                   |
| `vscode/extensions.json`                         | `.vscode/extensions.json`       | Recommends the ESLint extension, which lints and formats on save          |

Settings note: in `.vscode/settings.json`, pick fresh `workbench.colorCustomizations` hues (they are per-project identity) and drop the `markdown.styles` entry. Keep the rest as copied: ESLint formats on save (`source.fixAll.eslint`), so `editor.formatOnSave` is off and the Prettier extension's own `source.fixAll.prettier` is `never` (otherwise it formats beside ESLint on every save; kelp-loom, 2026-11-25), and `eslint.options.flags` lets the editor's ESLint load `eslint.config.ts`. `eslint.runtime` and `js/ts.tsserver.automaticTypeAcquisition.enabled` are deliberately *not* in this file — they're machine-level, not per-project, and already live in Konstantin's VS Code Settings Profile (confirmed 2026-07-16).

Lint note: `eslint.config.ts` builds the project from taut's layers in the house order (`buildLayerList`, shaped by `engines.node`) and exports it as `taut`, which `taut-check` (`npm run lint:taut`) reads to keep the decisions honest. ESLint loads a TypeScript config natively only behind the `unstable_native_nodejs_ts_config` flag, so every `eslint` command passes `--flag unstable_native_nodejs_ts_config`; `taut-check` passes it itself. The template carries one decision: a policy for `n/no-process-env` naming the variables the service reads (`PORT`; add `DATABASE_URL` with Prisma). Every other relaxation is the user's decision, one at a time, with its reason and lesson — never pre-filled. Generated output is ignored, not linted: `dist/`, the stats tool's `data/`, `graph/` and `latest.md`, and Prisma's `generated/`. Formatting is ESLint's: Prettier runs inside taut with taut's options, and `package.json`'s `"prettier"` key hands the same options (`@fibber/eslint-config-taut/prettier.json`) to Prettier run on its own, so the editor extension or the CLI agree. Check formatting with `npm run lint`, not a bare `prettier --check`. taut's README holds the decision kinds and `taut-check`'s rules.

Writing code that passes on the first try: explicit return types on every function, callbacks included (`(): void =>`); numeric literals named as constants; no `null` (use `undefined`); no leading `_` on names. A callback that must take a parameter it doesn't use (Express's `request` in a route that only answers) skips it by position, `(...[, response]): void =>`, which both TypeScript's `noUnusedParameters` and taut accept. A parameter typed with a library's mutable type (an explicit `express.Express`) is reported by `prefer-readonly-parameter-types`; let the library's own signature type it (an inline callback) where possible.

Cspell note: `common/cspell.config.json` starts with every list empty, `words` included, in every project (user, 2026-12-24). It is JSON, not YAML: taut checks its key order and duplicate keys, and the cSpell extension validates it against its schema by itself. A fresh scaffold therefore shows two unknown words until the project adds them: `dbaeumer` (`.vscode/extensions.json`'s ESLint extension ID) and `katex` (`package.json`'s `overrides`, which pin it with `minimatch` to clear npm audit's findings); cSpell 10.7 knows every other template word (probed 2026-12-24). Grow `words` only once something's actually flagged; `dotenv`, for one, becomes literal text only in the installed `package.json` and the `.gitignore` reason line.

Gitignore note: `.gitignore` is grown, not scaffolded (gitignore-hygiene skill). The template holds `node_modules/` and the lockfile; add each entry the scaffold makes live, under a `# <producer>: <why>` reason line: `/.husky/_/` (husky, if hooks), `/dist/` (the build), `.env` (dotenv, the app's config), and `/generated/` only if Prisma. Scratch files, OS droppings and `.claude/settings.local.json` live in git's global excludes file, `~/.config/git/ignore`, never in the project.

`nodemon.json`'s `exec` is `tsx src/index.ts` — matches the entry convention; no edit needed.

Testing note: always wired, not conditional — this profile's `index.ts`/routes have real behavior (routing, a health check, middleware) from the moment it's scaffolded. Node's own test runner runs `src/**/*.test.ts` as they are (`npm run test:unit` is `node --test "src/**/*.test.ts"`), stripping types: imports name the `.ts` file (`./app.ts`), `erasableSyntaxOnly` keeps to syntax that stripping leaves runnable, and the build rewrites the specifiers to `.js` (`rewriteRelativeImportExtensions`), so no resolve hook or loader is needed. Tests live beside their units (`src/x/y.test.ts`, and a fixture owned by one test in a `fixture/` folder beside it), so removing a module's folder leaves nothing behind; `test/` keeps only what several tests share (`fakes/`). One `tsconfig.json` covers everything (src, tests, `test/`, `eslint.config.ts`) without emitting, so `npm run type-check` and the typed lint see every file; `tsconfig.build.json` extends it and emits `src/` without the tests and their fixtures. taut's test role relaxes what tests need (top-level `await test(…)` among them).

Testability note: a route/handler that reaches straight for a module-level singleton touching an external system (the Prisma client, a live session store) can't be exercised in a test without that system actually being live. The pattern that worked cleanly on `zero-latitude`: give the touching code a narrow interface (e.g. `T_UserRepository` with just the one or two methods actually called) backed by a real, Prisma-backed implementation by default, and have the route/app-factory accept it as an optional constructor/function parameter defaulting to the real one — tests substitute an in-memory fake instead. Apply this only where a route actually reaches an external system directly; it's not a blanket rule to wrap everything in DI up front.

Stats note: always wired, not conditional — a small dev-metrics tool, no interview question needed. It's the `code-growth` package (<https://github.com/caaat1/stats--code-growth>, Konstantin's own, moved out of `indi-loom` 2026-11-01), a dev dependency rather than a template copy: the copies had drifted from 350 to 844 lines across projects. Each commit staging something `stats/general/config.json` measures gets one size snapshot in `stats/general/data/`, and `stats/general/graph.html` plots the whole history, with `latest.md` beside it. Snapshots are meant to accumulate and be committed, not `.gitignore`d — the point is the history; so is everything the tool writes. They are generated, so `eslint.config.ts` ignores them.

Install it pinned to a tag, the newest of `gh api repos/caaat1/stats--code-growth/tags --jq '.[0].name'` (v0.1.1 when this was written): `npm install --save-dev github:caaat1/stats--code-growth#v0.1.1`. npm 12 lists its `prepare` script as not run: the package arrives built, so it needs no approval. Pinned because the lockfile isn't committed, and an unpinned dependency changes under a project without saying so (2026-10-23: an unpinned Chart.js did exactly that to the trend curves).

`husky/pre-commit` carries the hook's one line, `npx --no-install code-growth pre-commit || true`: it stages exactly the files it writes and never blocks a commit. It skips only while `stats/general/data/` holds unstaged or untracked changes; a staged snapshot doesn't stop it, and a commit staging measured sources gets a snapshot of its own. So the manual snapshot Verify step 5 takes, staged with the scaffold, sits beside the hook's in the first commit (seen on avilogic, 2026-12-02). Both are harmless; to keep one, take the manual one out first with `npm run stats:general:drop -- <its name>`. Without husky, run `npm run stats:general` by hand. `config.json` names the project so a checkout in a folder named otherwise (CI's) still reads the same; `stats:general:check`, in `validate`, reports what's rendered differing from the snapshots. Tests are told apart by the package's default patterns.

## Source tree

```text
src/
  index.ts     ← runnable entry; for the server stack: listens on PORT from env
                  (default 3000) with the app from app.ts, a `(): void =>` callback
                  writing the startup line.
                  Plain-Node variant: a main() that logs startup and exits 0.
  app.ts       ← server stack only: createApp() returning the express app with
                  helmet/cors/morgan wired and a GET /health route.
  app.test.ts  ← server stack only: a supertest pass through the real app (the
                  happy path, and an unknown route's 404); see Testing note above
test/           ← only what several tests share
  fakes/        ← in-memory fakes for the DI seams above (only once one
                  exists — don't scaffold an empty fakes/ speculatively)
stats/
  general/
    config.json       ← template-copied, see Stats note above
    data/, latest.md, ← written by `npm run stats:general`, all committed; not
    graph.html, graph/   part of the template copy
.env                  ← PORT, and DATABASE_URL placeholder if Prisma chosen; never committed
```

## Dependency sets

Names only — install current versions, the pinned ones aside.

Pinned: `@fibber/eslint-config-taut` at its newest tag (`gh api repos/caaat1/eslint--config--taut/tags --jq '.[0].name'`), `npm install --save-dev "@fibber/eslint-config-taut@github:caaat1/eslint--config--taut#<tag>"`; `eslint` and `typescript` exactly at taut's peers (`npm install --save-dev --save-exact eslint@10.15.0 typescript@6.0.3` when this was written; read taut's `peerDependencies`); `@types/node` at the oldest Node major `engines.node` allows (`@types/node@^22`); `code-growth`, see Stats note. taut carries every ESLint plugin, Prettier and the parser itself: none of them goes in `package.json`.

**Always (dev):** `typescript` `eslint` `@fibber/eslint-config-taut` `@types/node` `tsx` `rimraf` `dotenv` `nodemon`
**Hooks (dev, if husky):** `husky` `lint-staged`
**Stats (dev, always):** `code-growth`, pinned, not by name alone — see Stats note
**Server stack (if chosen):** `express` `cors` `helmet` `morgan` `http-status-codes` `zod` + dev `@types/express` `@types/cors` `@types/morgan`
**Logging (if server stack):** `pino` `pino-pretty`
**Database (if Prisma):** `@prisma/client` `@prisma/adapter-pg` `pg` + dev `prisma` `@types/pg`
**Testing — HTTP integration (dev, if server stack):** `supertest` `@types/supertest` — drives the real `createApp()` in-memory (no bound port needed), exercising the actual middleware chain. Plain unit tests (`node:test` + `node:assert/strict`) need no extra dependency at all.

Bumping taut later: set the new tag in `package.json`, send `package-lock.json`, `node_modules/.package-lock.json` and `node_modules/@fibber/eslint-config-taut` to the Recycle Bin, then `npm install`. A plain `npm install` after the edit fails with `EALLOWGIT` under `allow-git=root` (npm 12 compares the edge against the lockfile's old ref), and `npm uninstall` first can fail with `EBUSY` while the editor's ESLint server holds a native binary open (2026-11-27).

## Conditional trims

- **No database:** delete `db:*` scripts from package.json; remove `/generated/` handling concerns.
- **Database:** after install run `npx prisma init --datasource-provider postgresql`; add `"postinstall": "prisma generate"` script; add `'generated/'` to `eslint.config.ts`'s `ignores` and `'DATABASE_URL'` to the `n/no-process-env` policy's `allowedVariables`; leave migration for after the user supplies credentials — note it as a follow-up.
- **No husky:** delete the `lint-staged` block and the `prepare` script from package.json; skip `.husky/`.
- **Husky:** `npx husky init`, then overwrite `.husky/pre-commit` and copy `.husky/pre-push` from templates. The template already holds `"prepare": "husky"` in its sorted place; if `husky init` appends a second one, keep the sorted one.
- **No server stack:** `index.ts` is the plain main() variant with no `app.ts`; skip logging set and the supertest dep; write one real unit test of whatever pure logic exists. The `n/no-process-env` policy stays only if something reads the environment; otherwise remove it, or `taut-check` reports it stale.
- **Testing:** not conditional — always wired (file map + Testing note above).

## Verify

1. `npm run validate` — clean: type-check, lint, `taut-check` (every change decided, no record stale, no inline disables), the tests and the stats check.
   And `node ~/.claude/skills/gitignore-hygiene/scripts/check.mjs` exits 0: every `.gitignore` entry live or declared.
2. Smoke: server stack → start `npm run dev` in background, `GET /health` returns 200, stop it. Plain → `npx tsx src/index.ts` exits 0 with the startup log line.
3. `npm run build` — emits `dist/index.js` with its imports rewritten to `.js`, and no test files; `npm start` behaves like the smoke run.
4. `npm run test` — clean, and actually asserts something real (not a placeholder). At minimum: the render/pure-logic layer, both auth middleware branches if any, and — if server stack chosen — one supertest pass through the real app confirming the happy path and one error path.
5. `npm run stats:general` — exits 0 and prints the path of `stats/general/graph.html`; confirm a fresh `stats/general/data/<timestamp>.json` measuring *this* project's own `src/`, and the page reading the project's name and "as of `<that snapshot's timestamp>`". `npm run stats:general:check` — exits 0. A commit touching `src/` carries a new snapshot, if husky was chosen.
