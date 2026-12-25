# Profile: ts-monorepo

A strict-TypeScript full-stack project as npm workspaces: `packages/shared` (types, schemas and pure logic both sides use), `packages/server` (Fastify) and `packages/client` (vanilla TypeScript built with Vite). The house tooling sits once at the root: taut lint, the base `tsconfig.json`, husky, cSpell, codebase-growth stats, VS Code settings. Harvested from avilogic's scaffold, 2026-12-02.

Everything the `ts-node-backend` profile says about taut, testing, cSpell, `.gitignore` growth, stats and bumping taut holds here too; read that profile's notes for the reasons. This file names only what differs.

## Interview

Ask only:

1. Project name (default: directory name, kebab-case), used for the root package and the `@<name>/` workspace scope, and a one-line description.
2. Git hooks (husky + lint-staged), default yes.
3. GitHub remote: create a private repo now, or local only.

The three packages are fixed. A project without a client yet still gets one: an empty page costs nothing and keeps the layout whole. The database is not asked: it comes with the project's first real server work, not with the scaffold.

## File map

`templates/monorepo/` mirrors the destination tree: copy it whole (`cp -r templates/monorepo/. .`), then the shared templates, filling `{{PROJECT_NAME}}`, `{{DESCRIPTION}}` and `{{DATE}}` in every copied file:

| Template                                  | Destination                           | Notes                                                                                                                                |
| ----------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `monorepo/`                               | `.`                                   | Root `package.json`, `test/`, `stats/general/config.json`, and `packages/` with each package's manifest, tsconfig and starter source |
| `common/.gitignore` and the dotfiles      | `.`                                   | As in ts-node-backend; grow `.gitignore` as below                                                                                    |
| `common/cspell.config.json`               | `cspell.config.json`                  | As in ts-node-backend                                                                                                                |
| `common/CLAUDE.md`                        | `CLAUDE.md`                           | Replace its Commands section and add Layout, see the CLAUDE.md note                                                                  |
| `ts/tsconfig.json`                        | `tsconfig.json`                       | The base every package extends; set `"include": ["eslint.config.ts", "test"]`                                                        |
| `ts/eslint.config.ts`                     | `eslint.config.ts`                    | Change the ignore `'dist/'` to `'packages/*/dist/'`                                                                                  |
| `ts/tsconfig.build.json`                  | `packages/server/tsconfig.build.json` | As is                                                                                                                                |
| `husky/pre-commit`, `pre-push`            | `.husky/`                             | Only if hooks chosen; after `npx husky init`                                                                                         |
| `vscode/settings.json`, `extensions.json` | `.vscode/`                            | Fresh `workbench.colorCustomizations` hues, drop `markdown.styles`                                                                   |

Not copied: `ts/package.json` (the root manifest is `monorepo/package.json`), `ts/nodemon.json` (the server's own is in `monorepo/`), `common/stats/general/config.json` (the monorepo one lists each package's `src`).

## How the pieces fit

- Workspaces are listed one by one in the root `package.json` (`packages/client`, `packages/server`, `packages/shared`), not as a glob: `test/engines.test.ts` reads the list.
- `@<name>/shared` is consumed as source: its `exports` points at `src/index.ts`, so it has no build step. Node strips its types at run time (the symlink resolves to `packages/shared`, outside `node_modules`), and Vite bundles it. Keep it pure: no file system, database, secrets or DOM.
- The server runs its `.ts` sources on Node directly, with no tsx or dotenv: nodemon runs `node --env-file-if-exists=.env src/index.ts`, and `npm start` loads the same `.env` beside the built `dist/index.js`. Nodemon also watches `../shared/src/`.
- The server's starter is a `createApp()` returning a Fastify instance with a health route whose path and type come from shared, and a test through `app.inject` (the happy path and a 404). Fastify's lowercase `fastify` export is the factory, since `new-cap` refuses a capitalised call.
- The client's `tsconfig.json` adds the DOM libs, `vite/client` types and bundler resolution. Its `main.ts` imports `renderApp` from `app.ts`, so it is a module (`import-x/unambiguous`).
- taut has no browser layer: the client is linted by the same layers as Node code. The starter client passes; when real browser code trips a Node-only rule, that is a lint decision for the user.
- eslint-plugin-n reads `engines` and `files` from the nearest `package.json`, so every workspace repeats the root's `engines` range and declares `files` (`dist` for server and client, `src` for shared; `[]` at the root). Without `files`, every source counts as published, and `n/no-top-level-await` and `n/no-unpublished-import` fire. `test/engines.test.ts` holds the repeated ranges equal with `assert.partialDeepStrictEqual`, which needs Node 24: the template's range is `^24.15.0 || >=26.0.0`.
- Root scripts fan out: `type-check` runs the root tsconfig, then `npm run type-check --workspaces`; `build` runs `--workspaces --if-present` (shared has none); `test` runs `node --test` over `packages/*/src/**/*.test.ts` and `test/**/*.test.ts`; `dev:server` and `dev:client` start each side.

## Install

Root, dev: taut at its newest tag and `eslint`, `typescript` exactly at taut's peers, as in ts-node-backend; `@types/node@^24` (the oldest major `engines` allows); `rimraf`, `husky`, `lint-staged` (if hooks); `codebase-growth` pinned to its newest version.

Then per workspace:

```sh
npm install --workspace @<name>/shared
npm install fastify "@<name>/shared@*" --workspace @<name>/server
npm install --save-dev nodemon --workspace @<name>/server
npm install "@<name>/shared@*" --workspace @<name>/client
npm install --save-dev vite --workspace @<name>/client
```

Restore the sorted key order in each `package.json` afterwards (npm appends `dependencies` and `devDependencies` at the end).

None of these packages has an install script for npm 12 to block: Vite 8 builds with Rolldown and doesn't bring esbuild (checked 2026-12-02, `npm install-scripts ls`). If one appears after a later install, name it in the close-out for the user to approve or deny.

Write `packages/server/.env` with `PORT=3000`.

## .gitignore

Beyond `node_modules/` and the lockfile, each under its reason line: `/.husky/_/` (husky), `/packages/*/dist/` (the tsc and Vite builds), `.env` (`node --env-file`: the server's local settings).

## CLAUDE.md note

Replace the template's Commands section with the workspace commands (`dev:server`, `dev:client`, `build`, `validate`, `lint:fix`), and add a Layout section naming the three packages, what belongs in each (shared stays pure), that tooling sits at the root, and that `test/` holds repo-wide tests such as the engines check.

## cSpell

Add the project name once it is flagged (it appears in every manifest). Check with `npx cspell --no-progress --gitignore "**/*.{ts,md,json,yml,html}"`.

## Verify

1. `npm run validate` passes clean, and `node ~/.claude/skills/gitignore-hygiene/scripts/check.mjs` exits 0.
2. The engines test fails when one workspace's range is changed (`">=24"`), and passes again once it is restored.
3. Smoke, the server in dev: `npm run dev:server` in the background, `GET /health` answers `200 {"status":"ok"}`, stop it (with its child process, and check the port is free).
4. `npm run build`: `packages/server/dist/index.js` imports `./app.js` and holds no test files, `packages/client/dist/index.html` exists; `npm start --workspace @<name>/server` answers like the dev run.
5. `npm run stats:general` writes a snapshot measuring all three packages' `src`; `npm run stats:general:check` exits 0. With hooks, the first commit then holds a second snapshot, the hook's own (see ts-node-backend's Stats note).
