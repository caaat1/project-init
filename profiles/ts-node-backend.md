# Profile: ts-node-backend

Strict-TypeScript Node service (ESM, NodeNext). Entry point: `src/index.ts`; build to `dist/src/index.js` (see Verify below for why it's not flat `dist/index.js`).

## File map

Copy from `templates/`, filling `{{PROJECT_NAME}}` and `{{DESCRIPTION}}`:

| Template                                         | Destination                     | Notes                                                                     |
| ------------------------------------------------ | ------------------------------- | ------------------------------------------------------------------------- |
| `common/.gitignore`                              | `.gitignore`                    | Grows from `node_modules/` and the lockfile: add each producer's entry, under its reason line, as the scaffold brings it (see Gitignore note) |
| `common/.gitattributes`                          | `.gitattributes`                |                                                                           |
| `common/.editorconfig`                           | `.editorconfig`                 |                                                                           |
| `common/.cspell.config.yml`                      | `.cspell.config.yml`            | See cspell note below; grow `words` as the project accumulates vocabulary |
| `common/CLAUDE.md`                               | `CLAUDE.md`                     | Fill placeholders; extend once real architecture exists                   |
| `common/stats/general/config.json` | `stats/general/config.json` | Always; fill `{{PROJECT_NAME}}` — see Stats note below |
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
| `ts/tsconfig.test.json`                          | `tsconfig.test.json`            | Always — see Testing note below                                           |
| `ts/eslint.config/(object)/test.mjs`             | `eslint.config/(object)/`       | Always — see Testing note below                                           |

Settings note: in `.vscode/settings.json`, pick fresh `workbench.colorCustomizations` hues (they are per-project identity) and drop the `markdown.styles` entry. `eslint.runtime` and `js/ts.tsserver.automaticTypeAcquisition.enabled` are deliberately *not* in this file — they're machine-level, not per-project, and already live in Konstantin's VS Code Settings Profile (confirmed 2026-07-16); adding them to workspace settings would just be redundant duplication of a setting that has nothing to do with any one project.

Eslint note: `eslint/eslint.config/` is the shared core (same one `vsc-extension` uses) — `(array)/strict.mjs`, `(object)/{ignores,self,base}.mjs`, `(object)/base/findProjectRootDir.mjs`, `(object)/forPluginImportX/*.mjs`, `(plugin)/*.mjs`, `jsconfig.json`. `base.mjs` exports `baseRules`/`basePlugins` alongside `eslintConfigBase` specifically so `test.mjs` (below) can reuse the identical ruleset for their own tree rather than duplicating it. This profile then layers its own additions on top, copied from `ts/eslint.config/(object)/` into the same `eslint.config/(object)/` directory: `javascript.mjs` (plain `.js` under `src/**`), `browserScript.mjs` (browser globals for `src/**/asset/**`), `script.mjs` (relaxed rules for a `script/**` dir), `test.mjs` (always — see Testing note below), and — only if Database (Prisma) is chosen — `prisma.mjs` (relaxes type-safety for `generated/prisma/**`). After copying, edit `eslint.config/(array)/strict.mjs`: import each and append to the exported array (`eslintConfigPrisma` too, only if Prisma). Nothing else in `eslint.config/` needs editing — there's no more standalone per-project knob file; `base.mjs` itself is where a profile's own settings tweaks would go, if it ever needed one (`vsc-extension` has an example).

Rule-testing note: `(plugin)/noVisibilityWidening.mjs` and `(plugin)/requireOverrideForAbstract.mjs` ship with no tests of their own yet — if either grows a real fix or the project adds its own custom rule, `@typescript-eslint/rule-tester` (add to the Lint dev set once needed; not installed by default since nothing uses it out of the box) is the proven pattern for testing a type-aware custom rule, confirmed end-to-end on `cobalt-loom` (2026-08-07): a colocated `(plugin)/<rule>.test.mjs`, wired to `node:test`'s own `describe`/`it`/`after` via `RuleTester`'s static `TestFramework.describe`/`.it`/`.afterAll` hooks (framework-agnostic by design, no mocha-style globals needed); fixtures under `(plugin)/fixtures/<rule>/` with their own `(plugin)/fixtures/tsconfig.json` boundary — excluded from `jsconfig.json`'s own scope (it has no `include` of its own, so its implicit "everything under this directory" default would otherwise sweep the fixtures into the wrong program); each `RuleTester` case reads its fixture's real on-disk content via `fs.readFileSync` rather than duplicating it inline as a `code` string, since type-aware parsing needs `filename` to resolve to a real project-included file anyway. A `lint:self:test` npm script (`node --test "eslint.config/**/*.test.mjs"`) picks up whatever `.test.mjs` files exist — add it once the first one does; standalone from `validate`, same boundary as `lint:self` itself. See `cobalt-loom`'s `eslint.config/(plugin)/requireBackingMatchesAbstract.mjs` + `.test.mjs` + `fixtures/backing/` for the full worked example, including a real bug the fixtures caught (an alias-resolution gap that only surfaced once ancestor/descendant classes lived in separate files, not the same one).

The AddonEnv/`.env`-for-linting mechanism from the old eslint templates is gone — this core has no dependency on `.env` or a `shared/` runtime helper. `dotenv` and `.env` are still needed here, just for the app's own runtime config (`PORT`, `DATABASE_URL`), not for eslint.

Cspell note: `common/.cspell.config.yml`'s `words` list was audited against what actually renders from the templates (2026-07-16) and pruned to just `eslintcache`/`nodenext` (`ehthumbs` went with the grown `.gitignore`, 2026-11-24) — the only entries that occurred anywhere outside the cspell config file itself (`.gitignore`, `package.json`'s lint scripts, `tsconfig.json`/`jsconfig.json`). Stale entries dropped: `Caaat` (xDom's own npm scope, irrelevant here), `dbname`/`Konstantin`/`noopener`/`noreferrer`/`pids`/`subfolders` (no source), and `dotenv` (a real dependency of this profile, but not present in any static template file — it only becomes literal text in the *installed* `package.json` after `npm install dotenv` runs, so don't pre-add it; let cspell flag it live if it ever does, per "grow as needed" below).

Gitignore note: `.gitignore` is grown, not scaffolded (gitignore-hygiene skill). The template holds `node_modules/` and the lockfile; add each entry the scaffold makes live, under a `# <producer>: <why>` reason line: `.eslintcache` (the lint script's `--cache`), `/.husky/_/` (husky, if hooks), `/dist/` (the build), `.env` (dotenv, the app's config), and `/generated/` only if Prisma. Scratch files, OS droppings and `.claude/settings.local.json` live in git's global excludes file, `~/.config/git/ignore`, never in the project.

`nodemon.json`'s `exec` is `tsx src/index.ts` — matches the entry convention; no edit needed.

Testing note: always wired, not conditional — confirmed end-to-end on a real project (`zero-latitude`, 2026-07-30). Unlike `vsc-extension` (which still defers by default — not because its harness is heavy, both profiles use the same plain `node:test` layer, but because that profile's intentionally-empty first cut genuinely has no logic yet worth testing), this profile's `index.ts`/routes have real behavior (routing, a health check, middleware) from the moment it's scaffolded, so deferring would just be a gap from day one. Node's own native TypeScript execution runs `src/**/*.test.ts` directly (no transpile step, no test-framework dependency beyond Node itself): `npm run test:unit` is `node --import ./test/setup/register.mjs --test "src/**/*.test.ts"`, where `register.mjs` registers `resolveHooks.mjs` (a `node:module` resolution hook retrying a failed relative `.js` import as `.ts` — needed because src/'s own imports use `.js` specifiers per NodeNext convention, matching the real compiled output, but only `.ts` source exists on disk, and Node's native execution resolves specifiers literally rather than remapping them the way `tsc` does). Tests live beside their units (`src/x/y.test.ts`, and a fixture owned by one test in a `fixture/` folder beside it), so removing a module's folder leaves nothing behind; `test/` keeps only what several tests share (`setup/`, `fakes/`). They are excluded from the root `tsconfig.json` (`**/*.test.ts`, `**/fixture`), since that `tsc` really emits (`npm run build`), unlike `vsc-extension`'s typecheck-only setup, and every build would otherwise emit dead-weight test files into `dist/`. `tsconfig.test.json` (extends the root config, `noEmit: true`, `include: ["src", "test"]`, the root's excludes minus the tests) exists purely so `npm run type-check:test` can still check them strictly. `eslint.config/(object)/test.mjs` reuses `base.mjs`'s `baseRules`/`basePlugins` against `tsconfig.test.json` (not the root one; `base.mjs` ignores tests and fixtures), with a few explicit, narrow overrides — see that file's own header comments for each and why (filename-case, fs-filename, explicit-function-return-type). Wire `eslintConfigTest`/`eslintConfigTestScripts` into `(array)/strict.mjs` alongside the profile's other additions.

Testability note: a route/handler that reaches straight for a module-level singleton touching an external system (the Prisma client, a live session store) can't be exercised in a test without that system actually being live. The pattern that worked cleanly on `zero-latitude`: give the touching code a narrow interface (e.g. `T_UserRepository` with just the one or two methods actually called) backed by a real, Prisma-backed implementation by default, and have the route/app-factory accept it as an optional constructor/function parameter defaulting to the real one — tests substitute an in-memory fake instead. Apply this only where a route actually reaches an external system directly; it's not a blanket rule to wrap everything in DI up front.

Stats note: always wired, not conditional — a small dev-metrics tool, no interview question needed (same class of "just baseline tooling" as eslint/prettier, not a per-project decision like Database or server stack). It's the `code-growth` package (<https://github.com/caaat1/code-growth>, Konstantin's own, moved out of `indi-loom` 2026-11-01), a dev dependency rather than a template copy: the copies had drifted from 350 to 844 lines across projects. Each commit staging something `stats/general/config.json` measures gets one size snapshot in `stats/general/data/`, and `stats/general/graph.html` plots the whole history, with `latest.md` beside it. Snapshots are meant to accumulate and be committed, not `.gitignore`d — the point is the history; so is everything the tool writes.

Install it pinned to a tag, the newest of `gh api repos/caaat1/code-growth/tags --jq '.[0].name'` (v0.1.1 when this was written): `npm install --save-dev github:caaat1/code-growth#v0.1.1`. npm notes the package's `prepare` script as it installs: that's the tool building itself, and needs nothing. Pinned because the lockfile isn't committed, and an unpinned dependency changes under a project without saying so (2026-10-23: an unpinned Chart.js did exactly that to the trend curves).

`husky/pre-commit` carries the hook's one line, `npx --no-install code-growth pre-commit || true`: it stages exactly the files it writes and never blocks a commit. Without husky, run `npm run stats:general` by hand. `config.json` names the project so a checkout in a folder named otherwise (CI's) still reads the same; `stats:general:check`, in `validate`, reports what's rendered differing from the snapshots. Tests are told apart by the package's default patterns.




## Source tree

```text
src/
  index.ts     ← runnable entry; for the server stack: express app with helmet/cors/morgan wired,
                  a GET /health route, listen on PORT from env (default 3000).
                  Plain-Node variant: a main() that logs startup and exits 0.
                  Must pass house lint as written: explicit `: void` return types on every
                  callback (route handlers, listen), numeric literals extracted to consts.
src/types/      ← empty dir kept for typeRoots (add .gitkeep)
src/x/y.test.ts ← a test sits beside its unit y.ts (a supertest-driven app-level
                  test beside the app); see Testing note above
tsconfig.test.json ← see Testing note above
test/           ← only what several tests share
  setup/        ← register.mjs + resolveHooks.mjs, see Testing note above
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

Names only — install current versions, `typescript` and `code-growth` aside.

`typescript` goes in exactly pinned, `npm install --save-dev --save-exact typescript@6.0.3`, not at its current version: `typescript-eslint` caps its peer range (`<6.1.0` as of 2026-11-02, while TypeScript's current is 7), and this kit lints with it. Lift the pin once `npm view @typescript-eslint/parser peerDependencies` allows a newer one.

**Always (dev):** `typescript` `@types/node` `tsx` `rimraf` `prettier` `dotenv` `nodemon`
**Lint (dev, always):** `eslint` `@eslint/js` `@typescript-eslint/eslint-plugin` `@typescript-eslint/parser` `eslint-plugin-import-x` `eslint-plugin-promise` `eslint-plugin-security` `eslint-plugin-unicorn` `eslint-import-resolver-typescript` `find-up` `globals` — nice-to-have, matches editor hover info even with ATA off: `@types/eslint-plugin-promise` `@types/eslint-plugin-security`
**Hooks (dev, if husky):** `husky` `lint-staged`
**Stats (dev, always):** `code-growth`, pinned, not by name alone — see Stats note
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
- **No server stack:** `index.ts` is the plain main() variant; skip logging set; skip the supertest dep (unit tests via `node:test` alone still apply).
- **Testing:** not conditional — always wired (file map + Testing note above). No interview question for it; this profile has real, scaffolded-in-day-one logic (routing, a health check, middleware) that `vsc-extension`'s intentionally-empty first cut doesn't, so "deferred by default" would leave an immediate gap rather than defer a genuinely-not-yet-existing need.

## Verify

1. `npm run validate` — clean (now includes `type-check:test`, `lint:test`, and `npm run test` — see Testing note above).
   And `node ~/.claude/skills/gitignore-hygiene/scripts/check.mjs` exits 0: every `.gitignore` entry live or declared.
2. Smoke: server stack → start `npm run dev` in background, `GET /health` returns 200, stop it. Plain → `npx tsx src/index.ts` exits 0 with the startup log line.
3. `npm run build` — emits `dist/src/index.js` (not flat `dist/index.js` — `tsconfig.json`'s `rootDir: "./"` preserves the `src/` prefix, since it must also cover the sibling `shared` include root; tests are deliberately excluded from this same program, see Testing note above, so they never emit into `dist/`); `npm start` behaves like the smoke run.
4. `npm run test` — clean, and actually asserts something real (not a placeholder). At minimum: the render/pure-logic layer, both auth middleware branches, and — if server stack chosen — one supertest pass through the real app confirming the happy path and one 401/403 path.
5. `npm run stats:general` — exits 0 and prints the path of `stats/general/graph.html`; confirm a fresh `stats/general/data/<timestamp>.json` measuring *this* project's own `src/`, and the page reading the project's name and "as of `<that snapshot's timestamp>`". `npm run stats:general:check` — exits 0. A commit touching `src/` carries a new snapshot, if husky was chosen.
