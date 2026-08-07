# Profile: ts-node-backend

Strict-TypeScript Node service (ESM, NodeNext). Entry point: `src/_index.ts`; build to `dist/src/_index.js` (see Verify below for why it's not flat `dist/_index.js`).

## File map

Copy from `templates/`, filling `{{PROJECT_NAME}}` and `{{DESCRIPTION}}`:

| Template                                         | Destination                     | Notes                                                                     |
| ------------------------------------------------ | ------------------------------- | ------------------------------------------------------------------------- |
| `common/.gitignore`                              | `.gitignore`                    |                                                                           |
| `common/.gitattributes`                          | `.gitattributes`                |                                                                           |
| `common/.editorconfig`                           | `.editorconfig`                 |                                                                           |
| `common/.cspell.config.yml`                      | `.cspell.config.yml`            | See cspell note below; grow `words` as the project accumulates vocabulary |
| `common/CLAUDE.md`                               | `CLAUDE.md`                     | Fill placeholders; extend once real architecture exists                   |
| `ts/tsconfig.json`                               | `tsconfig.json`                 | Add path aliases beyond `@/*` only when the dirs exist                    |
| `ts/package.json`                                | `package.json`                  | Fill placeholders; apply conditional trims below                          |
| `ts/.prettierrc`                                 | `.prettierrc`                   |                                                                           |
| `ts/.prettierignore`                             | `.prettierignore`               |                                                                           |
| `ts/nodemon.json`                                | `nodemon.json`                  |                                                                           |
| `ts/.depcheckrc`                                 | `.depcheckrc`                   |                                                                           |
| `eslint/eslint.config.mjs`                       | `eslint.config.mjs`             |                                                                           |
| `eslint/eslint.config/`                          | `eslint.config/`                | Shared core — see eslint note below                                       |
| `ts/eslint.config/(object)/*.mjs`                | `eslint.config/(object)/`       | Backend-only additions — see eslint note below                            |
| `husky/pre-commit`, `pre-push`                   | `.husky/`                       | Only if hooks chosen; after `npx husky init`                              |
| `vscode/settings.json`                           | `.vscode/settings.json`         | See settings note below                                                   |
| `vscode/extensions.json`                         | `.vscode/extensions.json`       |                                                                           |
| `ts/test/setup/register.mjs`, `resolveHooks.mjs` | `test/setup/`                   | Always — see Testing note below                                           |
| `ts/test/tsconfig.json`                          | `test/tsconfig.json`            | Always — see Testing note below                                           |
| `ts/eslint.config/(object)/test.mjs`             | `eslint.config/(object)/`       | Always — see Testing note below                                           |
| `ts/stats/tsconfig.json`                         | `stats/tsconfig.json`           | Always — see Stats note below                                             |
| `ts/stats/general/script.ts`                     | `stats/general/script.ts`       | Always; fill `{{PROJECT_NAME}}` — see Stats note below                    |
| `ts/stats/general/config.ts`                     | `stats/general/config.ts`       | Always — see Stats note below                                             |
| `ts/stats/general/test/*.test.ts`                | `stats/general/test/`           | Always — see Stats note below                                             |
| `ts/stats/general/graph.html`                    | `stats/general/graph.html`      | Always; fill `{{PROJECT_NAME}}` — see Stats note below                    |
| `ts/stats/general/graph/script.js`               | `stats/general/graph/script.js` | Always — see Stats note below                                             |
| `ts/eslint.config/(object)/stats.mjs`            | `eslint.config/(object)/`       | Always — see Stats note below                                             |

Settings note: in `.vscode/settings.json`, pick fresh `workbench.colorCustomizations` hues (they are per-project identity) and drop the `markdown.styles` entry. `eslint.runtime` and `js/ts.tsserver.automaticTypeAcquisition.enabled` are deliberately *not* in this file — they're machine-level, not per-project, and already live in Konstantin's VS Code Settings Profile (confirmed 2026-07-16); adding them to workspace settings would just be redundant duplication of a setting that has nothing to do with any one project.

Eslint note: `eslint/eslint.config/` is the shared core (same one `vsc-extension` uses) — `(array)/strict.mjs`, `(object)/{ignores,self,base}.mjs`, `(object)/base/findProjectRootDir.mjs`, `(object)/forPluginImportX/*.mjs`, `(plugin)/*.mjs`, `jsconfig.json`. `base.mjs` exports `baseRules`/`basePlugins` alongside `eslintConfigBase` specifically so `test.mjs`/`stats.mjs` (below) can each reuse the identical ruleset for their own tree rather than duplicating it. This profile then layers its own additions on top, copied from `ts/eslint.config/(object)/` into the same `eslint.config/(object)/` directory: `javascript.mjs` (plain `.js` under `src/**`), `browserScript.mjs` (browser globals for `src/**/asset/**`), `script.mjs` (relaxed rules for a `script/**` dir), `test.mjs` (always — see Testing note below), `stats.mjs` (always — see Stats note below), and — only if Database (Prisma) is chosen — `prisma.mjs` (relaxes type-safety for `generated/prisma/**`). After copying, edit `eslint.config/(array)/strict.mjs`: import each and append to the exported array (`eslintConfigStats` *and* `eslintConfigStatsTests` for stats.mjs — see its own header for why that's two exports, not one; append `eslintConfigPrisma` too, only if Prisma). Nothing else in `eslint.config/` needs editing — there's no more standalone per-project knob file; `base.mjs` itself is where a profile's own settings tweaks would go, if it ever needed one (`vsc-extension` has an example).

Rule-testing note: `(plugin)/noVisibilityWidening.mjs` and `(plugin)/requireOverrideForAbstract.mjs` ship with no tests of their own yet — if either grows a real fix or the project adds its own custom rule, `@typescript-eslint/rule-tester` (add to the Lint dev set once needed; not installed by default since nothing uses it out of the box) is the proven pattern for testing a type-aware custom rule, confirmed end-to-end on `cobalt-loom` (2026-08-07): a colocated `(plugin)/<rule>.test.mjs`, wired to `node:test`'s own `describe`/`it`/`after` via `RuleTester`'s static `TestFramework.describe`/`.it`/`.afterAll` hooks (framework-agnostic by design, no mocha-style globals needed); fixtures under `(plugin)/fixtures/<rule>/` with their own `(plugin)/fixtures/tsconfig.json` boundary — excluded from `jsconfig.json`'s own scope (it has no `include` of its own, so its implicit "everything under this directory" default would otherwise sweep the fixtures into the wrong program); each `RuleTester` case reads its fixture's real on-disk content via `fs.readFileSync` rather than duplicating it inline as a `code` string, since type-aware parsing needs `filename` to resolve to a real project-included file anyway. A `lint:self:test` npm script (`node --test "eslint.config/**/*.test.mjs"`) picks up whatever `.test.mjs` files exist — add it once the first one does; standalone from `validate`, same boundary as `lint:self` itself. See `cobalt-loom`'s `eslint.config/(plugin)/requireBackingMatchesAbstract.mjs` + `.test.mjs` + `fixtures/backing/` for the full worked example, including a real bug the fixtures caught (an alias-resolution gap that only surfaced once ancestor/descendant classes lived in separate files, not the same one).

The AddonEnv/`.env`-for-linting mechanism from the old eslint templates is gone — this core has no dependency on `.env` or a `shared/` runtime helper. `dotenv` and `.env` are still needed here, just for the app's own runtime config (`PORT`, `DATABASE_URL`), not for eslint.

Cspell note: `common/.cspell.config.yml`'s `words` list was audited against what actually renders from the templates (2026-07-16) and pruned to just `ehthumbs`/`eslintcache`/`nodenext` — the only entries that occurred anywhere outside the cspell config file itself (`.gitignore`, `package.json`'s lint scripts, `tsconfig.json`/`jsconfig.json`). Stale entries dropped: `Caaat` (xDom's own npm scope, irrelevant here), `dbname`/`Konstantin`/`noopener`/`noreferrer`/`pids`/`subfolders` (no source), and `dotenv` (a real dependency of this profile, but not present in any static template file — it only becomes literal text in the *installed* `package.json` after `npm install dotenv` runs, so don't pre-add it; let cspell flag it live if it ever does, per "grow as needed" below).

`nodemon.json`'s `exec` is `tsx src/_index.ts` — matches the entry convention; no edit needed.

Testing note: always wired, not conditional — confirmed end-to-end on a real project (`zero-latitude`, 2026-07-30). Unlike `vsc-extension` (which still defers by default — not because its harness is heavy, both profiles use the same plain `node:test` layer, but because that profile's intentionally-empty first cut genuinely has no logic yet worth testing), this profile's `_index.ts`/routes have real behavior (routing, a health check, middleware) from the moment it's scaffolded, so deferring would just be a gap from day one. Node's own native TypeScript execution runs `test/**/*.test.ts` directly (no transpile step, no test-framework dependency beyond Node itself): `npm run test:unit` is `node --import ./test/setup/register.mjs --test "test/unit/**/*.test.ts"`, where `register.mjs` registers `resolveHooks.mjs` (a `node:module` resolution hook retrying a failed relative `.js` import as `.ts` — needed because src/'s own imports use `.js` specifiers per NodeNext convention, matching the real compiled output, but only `.ts` source exists on disk, and Node's native execution resolves specifiers literally rather than remapping them the way `tsc` does). `test/` is deliberately **not** in the root `tsconfig.json`'s own `include` — that `tsc` really emits (`npm run build`), unlike `vsc-extension`'s typecheck-only setup, so including `test/` there would make every build also emit a dead-weight `dist/test/`. `test/tsconfig.json` (extends the root config, `noEmit: true`, its own `include`) exists purely so `npm run type-check:test` can still check it strictly; its `include` already lists `"../src/types/**/*.ts"` unconditionally alongside `"**/*.ts"`, since `src/types/` (see Source tree below) is always scaffolded and an ambient augmentation dropped there (session typing, etc. — see the Database/session-store trim below) only applies within a program that actually includes it — confirmed live on `cobalt-loom` (2026-08-07): a global augmentation invisible under `test/tsconfig.json`'s own program, silently, until a test's import graph finally reached deep enough to need it. Rename `src/types/` and this needs updating too. `eslint.config/(object)/test.mjs` reuses `base.mjs`'s `baseRules`/`basePlugins` against `test/tsconfig.json` (not the root one), with a few explicit, narrow overrides — see that file's own header comments for each and why (filename-case, fs-filename, explicit-function-return-type). Wire `eslintConfigTest`/`eslintConfigTestScripts` into `(array)/strict.mjs` alongside the profile's other additions.

Testability note: a route/handler that reaches straight for a module-level singleton touching an external system (the Prisma client, a live session store) can't be exercised in a test without that system actually being live. The pattern that worked cleanly on `zero-latitude`: give the touching code a narrow interface (e.g. `T_UserRepository` with just the one or two methods actually called) backed by a real, Prisma-backed implementation by default, and have the route/app-factory accept it as an optional constructor/function parameter defaulting to the real one — tests substitute an in-memory fake instead. Apply this only where a route actually reaches an external system directly; it's not a blanket rule to wrap everything in DI up front.

Stats note: always wired, not conditional — a small dev-metrics tool, no interview question needed (same class of "just baseline tooling" as eslint/prettier, not a per-project decision like Database or server stack). `stats/general/script.ts` scans the project (glob patterns from the sibling `config.ts`, default `include: ['src']`) and appends a timestamped snapshot (`stats/general/data/<ISO-timestamp>.json`: total bytes/lines/files, byte-per-line, byte-per-file, line-per-file) each time `npm run stats:general` (or `stats:general:collect`) runs, then `npm run stats:general` (or `stats:general:render`) regenerates `stats/general/latest.md` (a markdown table of the latest snapshot) and `stats/general/graph/data.js` (feeds `stats/general/graph.html`, a static Chart.js dashboard plotting the full history) from every snapshot on disk, popping the graph open in the browser (throttled to once per 30 minutes — see below) unless `--collect-only` is passed. Snapshots are meant to accumulate and be committed over time, not `.gitignore`d — the point is the history. `tsx` is already in this profile's "Always (dev)" dependency set (it's what `nodemon.json` uses too), so stats adds no new dependency beyond `@typescript-eslint/rule-tester` if the rule-testing note above ever gets exercised. Not wired into `lint:*`/`validate` — same reasoning as `test/`'s own boundary-marker configs: `stats/tsconfig.json` (extends the root config, `noEmit: true`, its own `include`, its own `tsBuildInfoFile` kept inside `stats/` itself rather than `dist/`) exists purely so an editor or a manual `tsc -p stats/tsconfig.json --noEmit` can still type-check it. `eslint.config/(object)/stats.mjs` gives it real lint coverage too (a gap that went unnoticed on `cobalt-loom` until 2026-08-07 specifically because nothing wired it — `lint:stats`/`lint:stats:fix` npm scripts, standalone from `validate` like `lint:self`).

Config (`config.ts`) is a typed module — `{ include: readonly string[]; exclude?: readonly string[] }` — deliberately shaped like `tsconfig.json`'s own `include`/`exclude` rather than a single hardcoded path or an env var (an env var can only ever hold one string; this needed to be pattern-capable) or raw JSON (this repo's own `eslint.config/` is `.mjs` modules rather than `.eslintrc.json` for the identical reason: real comments, and a rename is a compile error everywhere it's used instead of a silently stale key). Built on Node's native `fs.globSync` (no new dependency, already typed via `@types/node`) — a bare directory entry with no glob metacharacters is expanded to `<dir>/**/*` by `config.ts`'s own `expandIncludeEntry`, the same default-inclusion shorthand `tsconfig.json`'s `include` uses; `**` already skips dotfiles/dot-directories by default.

Browser-tab reopening: `graph.html` self-refreshes every 60s via `<meta http-equiv="refresh">`, so a left-open tab stays current without a fresh OS-level open on every render — `openInBrowserIfStale` in `script.ts` only actually spawns a new tab if it's been more than 30 minutes since the last one (a heuristic, not a fact: there's no way to ask "is a tab showing this page still open"), tracked via `stats/general/script/-last-window-open` (git-ignored, house `-` prefix convention — nested under `script/`, this tool's own code + private runtime state, rather than sitting alongside `data/`/`graph/`/`latest.md`, this tool's generated output for viewing). `graph.html`'s header shows `raw.at(-1).t` — the last *data point's* own timestamp — not the tab's current wall-clock time: the two diverge (the tab repaints every 60s regardless of whether `collect()` actually ran since the last repaint), and showing the wall clock reads as "current as of now" even when the underlying data could be hours stale. This was the actual bug on `cobalt-loom` (2026-08-07) that prompted the fix — a header literally labeled "reloaded HH:MM:SS" that was telling the truth about the tab, not the data.

Ported from a real project (`cobalt-loom`, 2026-07-31, most recently synced 2026-08-07) after fixing bugs a straight copy-paste had introduced there: a missing `tsx` devDependency, and a `stats/tsconfig.json` whose `extends` pointed at a sibling project's split `tsconfig/tsconfig.base.json` layout that doesn't exist in a flat-root-tsconfig project — this template's own `stats/tsconfig.json` extends `../tsconfig.json` directly instead, and has been run for real against this profile's own shape to confirm it type-checks clean. Whatever project this gets copied into next: don't carry over another project's already-generated `stats/general/data/*.json` snapshots along with the script — those are a different project's history, not this one's (exactly the mistake this port started from).

## Source tree

```text
src/
  _index.ts     ← runnable entry; for the server stack: express app with helmet/cors/morgan wired,
                  a GET /health route, listen on PORT from env (default 3000).
                  Plain-Node variant: a main() that logs startup and exits 0.
                  Must pass house lint as written: explicit `: void` return types on every
                  callback (route handlers, listen), numeric literals extracted to consts.
src/types/      ← empty dir kept for typeRoots (add .gitkeep)
test/
  setup/        ← register.mjs + resolveHooks.mjs, see Testing note above
  tsconfig.json ← see Testing note above
  unit/         ← test/unit/**/*.test.ts; subdirectories as the suite grows
                  (e.g. unit/http/ for supertest-driven app-level tests,
                  mirroring how unit/extension-host/ separates "touches a
                  fake external system" tests in the vsc-extension profile)
  fakes/        ← in-memory fakes for the DI seams above (only once one
                  exists — don't scaffold an empty fakes/ speculatively)
stats/
  tsconfig.json       ← see Stats note above
  general/
    script.ts         ← see Stats note above
    config.ts         ← scan include/exclude, see Stats note above
    test/             ← script.test.ts + config.test.ts, pure-logic coverage
    graph.html        ← template-copied static viewer, see Stats note above
    graph/script.js   ← template-copied Chart.js wiring, see Stats note above
    script/           ← -last-window-open marker, see Stats note above; not
                         part of the template copy, written on first render
    data/, latest.md, ← generated by `npm run stats:general`; not part of the
    graph/data.js       template copy
.env                  ← PORT, and DATABASE_URL placeholder if Prisma chosen; never committed
```

## Dependency sets

Names only — install current versions.

**Always (dev):** `typescript` `@types/node` `tsx` `rimraf` `prettier` `dotenv` `nodemon`
**Lint (dev, always):** `eslint` `@eslint/js` `@typescript-eslint/eslint-plugin` `@typescript-eslint/parser` `eslint-plugin-import-x` `eslint-plugin-promise` `eslint-plugin-security` `eslint-plugin-unicorn` `eslint-import-resolver-typescript` `find-up` `globals` — nice-to-have, matches editor hover info even with ATA off: `@types/eslint-plugin-promise` `@types/eslint-plugin-security`
**Hooks (dev, if husky):** `husky` `lint-staged`
**Server stack (if chosen):** `express` `cors` `helmet` `morgan` `http-status-codes` `zod` + dev `@types/express` `@types/cors` `@types/morgan`
**Logging (if server stack):** `pino` `pino-pretty`
**Database (if Prisma):** `@prisma/client` `@prisma/adapter-pg` `pg` + dev `prisma` `@types/pg`
**Testing — HTTP integration (dev, if server stack):** `supertest` `@types/supertest` — drives the real `createApp()`/equivalent in-memory (no bound port needed), exercising the actual middleware chain. Plain unit tests (`node:test` + `node:assert/strict`) need no extra dependency at all — Node's own test runner is the whole toolchain.

Install `eslint`, `@typescript-eslint/*`, and the `eslint-plugin-*` set with **no version pin** (bare `npm install <name>`, letting npm resolve current majors) — `eslint-plugin-import` (the un-forked package, still occasionally pulled in transitively) caps its peer range below `eslint-plugin-unicorn`'s current floor, which is why `eslint-plugin-import-x` replaces it above and `package.json`'s `overrides` block forces any transitive `eslint-plugin-import` to accept whatever `eslint` is installed. Confirmed working together as of 2026-07-16; if a future install hits a fresh `ERESOLVE`, that's this same class of conflict recurring with a newer version bump.

## Conditional trims

- **No database:** delete `db:*` scripts from package.json; remove `/generated/` handling concerns.
- **Database:** after install run `npx prisma init --datasource-provider postgresql`; add `"postinstall": "prisma generate"` script; copy `ts/eslint.config/(object)/prisma.mjs` and wire `eslintConfigPrisma` into `(array)/strict.mjs` once `generated/` is in lint scope; leave migration for after the user supplies credentials — note it as a follow-up.
- **No husky:** delete the `lint-staged` block from package.json; skip `.husky/`.
- **Husky:** `npx husky init` (adds the `prepare` script), then overwrite `.husky/pre-commit` and copy `.husky/pre-push` from templates.
- **No server stack:** `_index.ts` is the plain main() variant; skip logging set; skip the supertest dep (unit tests via `node:test` alone still apply).
- **Testing:** not conditional — always wired (file map + Testing note above). No interview question for it; this profile has real, scaffolded-in-day-one logic (routing, a health check, middleware) that `vsc-extension`'s intentionally-empty first cut doesn't, so "deferred by default" would leave an immediate gap rather than defer a genuinely-not-yet-existing need.

## Verify

1. `npm run validate` — clean (now includes `type-check:test`, `lint:test`, and `npm run test` — see Testing note above).
2. Smoke: server stack → start `npm run dev` in background, `GET /health` returns 200, stop it. Plain → `npx tsx src/_index.ts` exits 0 with the startup log line.
3. `npm run build` — emits `dist/src/_index.js` (not flat `dist/_index.js` — `tsconfig.json`'s `rootDir: "./"` preserves the `src/` prefix, since it must also cover the sibling `shared` include root; `test/` is deliberately excluded from this same `include`, see Testing note above, so it never emits into `dist/`); `npm start` behaves like the smoke run.
4. `npm run test` — clean, and actually asserts something real (not a placeholder). At minimum: the render/pure-logic layer, both auth middleware branches, and — if server stack chosen — one supertest pass through the real app confirming the happy path and one 401/403 path.
5. `npm run stats:general:test` — clean (the pure `snapshotLabel`/`createMdTable`/`expandIncludeEntry` coverage copied in with the template). `npm run stats:general:collect` — exits 0; confirm it wrote a fresh `stats/general/data/<timestamp>.json` reflecting *this* project's own `src/` (not leftover numbers from whatever project the template was last verified against). `npm run stats:general` (unflagged) — also renders `stats/general/latest.md` + `stats/general/graph/data.js` and pops the graph open in the browser; confirm the page header reads "as of `<the just-written snapshot's own timestamp>`", not a bare wall-clock time.
6. `npm run lint:stats` — clean.
