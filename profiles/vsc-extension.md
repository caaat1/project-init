# Profile: vsc-extension

Strict-TypeScript VS Code extension, esbuild-bundled for the extension host. Entry point: `src/extension.ts`; bundle to `out/extension.cjs`. Deliberately thin first cut — enough for an extension that activates and runs one command in the Extension Development Host. Webview scaffolding is explicitly out of scope until a real prototype has shaped what it needs. Lint is taut, as in `ts-node-backend`: read that profile's Lint note; this one adds only what an extension needs.

## File map

Copy from `templates/`, filling `{{PROJECT_NAME}}`, `{{DESCRIPTION}}` and `{{DATE}}`:

| Template                           | Destination                     | Notes |
| ---------------------------------- | ------------------------------- | ----- |
| `common/.gitignore`                | `.gitignore`                    | Grows from `node_modules/` and the lockfile: add `/out/`, `/dist/` and `*.vsix` under their reason lines (see Output-folder note) |
| `common/.gitattributes`            | `.gitattributes`                | |
| `common/.editorconfig`             | `.editorconfig`                 | |
| `common/.npmrc`                    | `.npmrc`                        | `allow-git=root`: taut and code-growth install from git tags |
| `vsc-ext/.cspell.config.yml`       | `.cspell.config.yml`            | Profile-specific, not `common/`'s — see cspell note below |
| `common/CLAUDE.md`                 | `CLAUDE.md`                     | Fill placeholders; **replace the Commands section** — it's backend-specific (nodemon/tsx) |
| `common/stats/general/config.json` | `stats/general/config.json`     | Always; fill `{{PROJECT_NAME}}` — see Stats note below |
| `vsc-ext/tsconfig.json`            | `tsconfig.json`                 | Type-checker only, never emits; esbuild bundles |
| `vsc-ext/package.json`             | `package.json`                  | Fill placeholders; set `engines.vscode` (see Dependency sets); apply conditional trims below |
| `vsc-ext/eslint.config.ts`         | `eslint.config.ts`              | Fill `{{DATE}}` (today); see Lint note below |
| `husky/pre-commit`, `pre-push`     | `.husky/`                       | Only if hooks chosen; after `npx husky init` |
| `vsc-ext/vscode/launch.json`       | `.vscode/launch.json`           | "Run Extension" config; F5 launches the Extension Development Host. See "Dev Host config note" below. Also disables Konstantin's locally-broken `codeium.codeium` install so it stops spamming the Debug Console — a personal-machine workaround, not a house rule; drop that one arg if it no longer applies |
| `vsc-ext/vscode/tasks.json`        | `.vscode/tasks.json`            | Background `watch` task with an inline problem matcher for esbuild's own CLI output (no dependency on the `connor4312.esbuild-problem-matchers` extension) |
| `vscode/settings.json`             | `.vscode/settings.json`         | Same settings note as the backend profile (fresh `workbench.colorCustomizations` hues, drop `markdown.styles`) |
| `vscode/extensions.json`           | `.vscode/extensions.json`       | |

Lint note: as in `ts-node-backend`, with two extension-specific parts in `eslint.config.ts`. `vscode` is no installed package — the extension host provides it, and only its ambient types exist (`@types/vscode`) — so a closing config object tells import-x and eslint-plugin-n it is a core module (`settings`: `'import-x/core-modules': ['vscode']`, `n: { allowModules: ['vscode'] }`); that states the environment, it relaxes no rule. And one relaxation, decided 2026-11-29: VS Code's types are mutable, so `prefer-readonly-parameter-types` reports `activate(context: ExtensionContext)`; the record extends taut's own readonly-parameter entry with an allow list of named `vscode` types (`ExtensionContext` to start). Add each further VS Code type a parameter takes to `vscodeTypeMutable`, not a disable comment. `out/`, `dist/` and the stats output are ignored.

Packaging note: `package.json`'s `"files": ["out/extension.cjs"]` is the VSIX's allow list: `vsce` ships that, `package.json`, and a README, CHANGELOG or LICENSE if present, nothing else. It replaced `.vscodeignore` (2026-11-29), whose exclude list had needed patching every time something new leaked into a real VSIX (`out/.tsbuildinfo`, `test/.gitkeep`, `-*` scratch folders, `stats/**`, a nested `media/.cspell.config.yml`, a `scripts/` dir); `vsce` refuses both strategies at once. `files` also tells eslint-plugin-n what is published, so tooling files may import dev dependencies. Add a file to `files` only when the extension loads it at runtime (a `media/` sample, `public/` webview scripts). The package script passes `--no-dependencies`: the bundle carries everything the extension imports, and without the flag `vsce` 4.1 under npm 12 collects no files at all, then fails with "Extension entrypoint(s) missing" (2026-11-29). Still read the "Files included in the VSIX" listing after `npm run package` rather than trusting a clean exit.

Build note: esbuild runs from its CLI in `package.json`'s scripts (`compile`, `compile:production`, `watch`), no build script to lint. `watch` uses `--watch=forever`, since plain `--watch` stops when its stdin closes. `tasks.json`'s matcher reads esbuild's own output, probed 2026-11-29: the first build ends `[watch] build finished, watching for changes...`, each rebuild starts `[watch] build started (change: "…")`, an error line starts `✘ [ERROR]` (`X [ERROR]` when piped) and is followed by an indented `file:line:column:` line; so the begin and end patterns are unanchored at the end and the error pattern accepts either mark.

Output-folder note: `out/` holds the bundle (the backend profile's `/dist/`, in role); `dist/vsix/` holds packaged `.vsix` distributables (`vsce package --out dist/vsix/`'s output) — same split as the `lock-all-groups` extension project. Add `/out/` (esbuild), `/dist/` and `*.vsix` (vsce) to `.gitignore`, each under its reason line (gitignore-hygiene skill). The `*.vsix` pattern matches regardless of which directory it's in, so `/dist/` doesn't need a more specific `/dist/vsix/` entry.

Version-bump note: use `npm run package:bump` (`npm version patch --no-git-tag-version && npm run package`), not bare `npm run package`, for every test install during active iteration — a real-install test cycle reinstalls over whatever's already there, and without a version bump VS Code's Extensions view shows the same version number regardless of whether the new build actually landed. `--no-git-tag-version` keeps this a pure `package.json` edit — no commit, no tag — since this isn't a release, just a disposable test build. Bare `npm run package` still exists for whenever a real release is being cut and the version bump should be a deliberate, reviewed choice.

Version-bump collision, hit twice for real (2026-07-20): because `package:bump`'s bump is never committed, a `patch` bump always increments from whatever's in the *last commit* — so two separate disposable test builds done in the same session without an intervening commit can both land on the identical version number. VS Code's installed-extension folder is named by version, so the second install can silently collide with the first rather than cleanly replacing it. Before trusting any reinstall during a long iteration session, check the actual installed extensions folder (or `dist/vsix/`'s existing filenames) for a same-numbered artifact already there — if found, bump again rather than assuming the new content landed.

Dev Host config note (learned the hard way, 2026-07-16): if the project folder is *already open* in another VS Code window (the normal case while actively developing the extension), VS Code's single-instance reuse logic can prevent the Extension Development Host from ever properly attaching that folder as its workspace — confirmed via `vscode.workspace.workspaceFolders` coming back `undefined` and `getConfiguration(...).inspect(...)` showing no `workspaceFolderValue` at all. A `--user-data-dir` + `--new-window` workaround was tried and did get a real second window with the folder attached via a raw CLI test, but was never confirmed to work through the actual F5/debug-launch flow before being abandoned as not worth the fight.

The decision instead: **this profile's F5 workflow never depends on the Dev Host reading live workspace configuration at all.** Any feature whose logic needs to read/write settings-shaped data gets built and tested first against a bundled sample file (`context.extensionUri`-relative, e.g. `media/*.sample.json`, listed in `files`) — file I/O has no dependency on ambient window/workspace state and Just Works under F5, confirmed repeatedly. Only once that logic is solid does it get pointed at the real target (e.g. actual `workbench.colorCustomizations` via `vscode.workspace.getConfiguration`) — and that swap gets verified by running the extension for real (installed/linked, not through the Dev Host), specifically because the Dev Host is the one execution context already shown to be unreliable for this.

Cspell note: this profile has its **own** `.cspell.config.yml`: `dbaeumer` (`.vscode/extensions.json`'s ESLint extension ID, added 2026-12-22), `esbuild` (`package.json`'s scripts) and `katex` (`package.json`'s `overrides`, which pin it with `minimatch` to clear npm audit's findings; added 2026-12-22), the only template words a dictionary lacks (2026-11-29; `depcheckrc`, `eslintcache` and `unwired` went with the old eslint tree and `.vscodeignore`, and `nodenext` on 2026-12-22: cSpell splits `tsconfig.json`'s `NodeNext` into two known words). As with the backend profile: grow `words` further only once something's actually flagged.

## Deliberate divergences from `ts-node-backend`

- **`"type": "module"` is required, not omitted.** `verbatimModuleSyntax` + `module: NodeNext` forbid `import`/`export` in a file TypeScript treats as CommonJS — and without `"type": "module"`, `.ts` files default to CommonJS. The runtime concern is solved by esbuild: it outputs `out/extension.cjs`, and `package.json`'s `main` points there. The `.cjs` extension forces CommonJS interpretation at the file level regardless of the package's own `"type"` — so `tsc` sees ESM source while the extension host still gets a CommonJS entry.
- **One `tsconfig.json`, `noEmit`, no build config.** `tsc` is a type-checker only (`npm run type-check`); esbuild does the only real emit. Nothing outside this repo ever imports its build output as a library. `types` lists `vscode` beside `node`.
- **`isolatedModules: true`.** esbuild transpiles file-by-file with no cross-file type information, so it can't safely handle constructs that need whole-program knowledge (e.g. `const enum`); `isolatedModules` makes `tsc` flag those at type-check time.
- **No `test` script by default** (see Conditional trims), so `validate` is type-check, lint, `taut-check` and the stats check.
- **New file categories with no backend-profile equivalent:** `.vscode/launch.json` + `.vscode/tasks.json` (F5 debug/watch wiring).

Stats note: always wired, not conditional, the same as the `ts-node-backend` profile, whose own Stats note holds the rationale: the `code-growth` package as a pinned dev dependency, `common/stats/general/config.json` copied with `{{PROJECT_NAME}}` filled, the hook's one line in `husky/pre-commit`, and the `stats:general` scripts in `package.json`. The VSIX never ships `stats/`, since `files` lists only the bundle.

## Source tree

```text
src/
  extension.ts  ← exports `activate(context: ExtensionContext): void`, importing
                  named members from 'vscode' (`ExtensionContext`, `commands`,
                  `window`; no namespace import). Registers one command
                  ({{PROJECT_NAME}}.helloWorld, matching package.json's
                  contributes.commands) whose handler returns the message's
                  promise, `(): Thenable<string | undefined> =>
                  window.showInformationMessage(...)` — explicit return type,
                  no `void`, no floating promise. No `deactivate`: VS Code's API
                  makes it optional, and an empty one is an empty function.
                  The whole point is a visible, manually-confirmable smoke
                  signal in the Extension Development Host, not real
                  functionality yet.
stats/
  general/
    config.json       ← template-copied, see Stats note above
    data/, latest.md, ← written by `npm run stats:general`, all committed; not
    graph.html, graph/   part of the template copy
```

## Dependency sets

Names only — install current versions, the pinned ones aside. Pinned exactly as in `ts-node-backend` (read its Dependency sets): `@fibber/eslint-config-taut` at its newest tag, `eslint` and `typescript` at taut's peers, `@types/node` at the oldest Node major `engines.node` allows, `code-growth` at its tag. taut carries every ESLint plugin, Prettier and the parser.

**Always (dev):** `typescript` `eslint` `@fibber/eslint-config-taut` `@types/node` `@types/vscode` `esbuild` `rimraf`
**Stats (dev, always):** `code-growth`, pinned — see Stats note
**Packaging (dev, always):** `@vscode/vsce`
**Hooks (dev, if husky):** `husky` `lint-staged`
**Testing (dev, only once test framework is actually wired — see Conditional trims):** nothing extra for the unit layer (Node's own `node:test` + `node:assert/strict`). Once a webview exists: `@playwright/test`.

`engines.vscode` and `@types/vscode` go together: `vsce package` hard-fails when `@types/vscode` is newer than `engines.vscode` (`ERROR  @types/vscode ^X greater than engines.vscode ^Y`, hit for real 2026-07-16), and `@types/vscode` lags VS Code itself (1.146 against VS Code 1.148, 2026-11-29). Install `@types/vscode` at its newest (`npm view @types/vscode version`) pinned to that minor (`@types/vscode@~1.146.0`), and set `engines.vscode` to the same `^1.146.0`; check `code --version` is at least that.

No `dotenv` here — nothing in this profile reads `.env`; if the extension later grows a real runtime env-var need, add it then, with the backend profile's `n/no-process-env` policy.

## Conditional trims

- **No husky:** delete the `lint-staged` block and the `prepare` script from package.json; skip `.husky/`.
- **Husky:** `npx husky init`, then overwrite `.husky/pre-commit` and copy `.husky/pre-push` from templates (the template already holds `"prepare": "husky"`).
- **Testing deferred (default for a first prototype):** no `test/`, no `test` script. This profile's first cut is deliberately a single command wrapping `showInformationMessage` — genuinely nothing worth unit-testing yet. Revisit the moment the extension gains its first real, pure-logic function (a render function, a parser, a type guard — the shape doesn't matter, "does this file have logic that isn't `vscode.*` calls" does).
- **Testing wired** (what `workbench-color-customization` built and proved out, 2026-07-30):
  - **Unit layer, always the first thing wired:** Node's own test runner, as in `ts-node-backend` (`test` → `test:unit`, `node --test "src/**/*.test.ts"`; add `npm run test` to `validate`). Tests sit beside their units, `test/` holding the fakes they share. One addition specific to this profile: the bare `vscode` specifier resolves to nothing outside the extension host, so `test/setup/` registers a `node:module` resolve hook redirecting just `vscode` to `test/fakes/vscode.ts` (a hand-written in-memory fake of the `vscode` surface the extension actually calls: `Uri`, `workspace.fs`, `workspace.getConfiguration()`, `window.createOutputChannel`, ... — grown incrementally, never speculatively), loaded with `node --import ./test/setup/register.ts --test …`. Test-only helper exports on the fake (e.g. `resetVscodeFake()`, `seedConfig()`) let `node --test` share one process across sub-tests without state leaking between them.
  - **Browser/webview layer, only once a webview exists:** `@playwright/test` driving the real webview HTML/CSS/JS in an actual Chromium against a small purpose-built fixture (not the full real data) — almost every bug this shape of UI actually ships is a DOM/layout/z-index/scroll-geometry problem a fake DOM (jsdom) can't catch. A global setup renders static fixture HTML once via the extension's own real render functions; spec files never import `src/`/`vscode` at all. Needs its own `test/browser/tsconfig.json` (`lib` with `DOM` — `page.evaluate()` callbacks run browser-side) and its own Playwright config; `npx playwright install chromium` is a one-time local setup step, not part of `npm install`.
- **Webview added (no webview by default — this profile's first cut is scriptless):** once a webview needs real client-side script, don't inline it as a JS-in-a-TS-template-string — write it as genuine `.js` file(s) under `public/` (not `media/` — that name is reserved for extension-host-only data files like bundled sample JSON that never get served to the webview), add `public/` to `files`, reference via `<script nonce="${nonce}" src="${scriptSrc}">`, and:
  - Set `localResourceRoots: [Uri.joinPath(context.extensionUri, 'public')]` in the panel's `WebviewOptions` — without it, `webview.asWebviewUri(...)`-resolved local files won't load.
  - Compute `scriptSrc` via `webview.asWebviewUri(Uri.joinPath(context.extensionUri, 'public', '<file>.js')).toString()`; the CSP's existing `script-src 'nonce-${nonce}'` already covers `<script src>` elements bearing that nonce, same as inline ones.
  - Any per-render data the script needs (e.g. a mode value) goes on a `data-*` attribute in the rendered HTML, read by the static script at runtime (`element.dataset.foo`) — not spliced into the script text server-side. Keeps the `.js` file genuinely static and lintable.
  - `npm run lint` already covers `public/` (it lints `.`), but with Node's globals and environment: add a config object for `public/**/*.js` with browser globals and `acquireVsCodeApi: 'readonly'` (injected by the webview host) and `sourceType: 'script'`, and decide with the user, one at a time, whatever taut's Node layers then report there (the `globals` package becomes a dev dependency if the object imports it).
  - Text-input UX convention worth carrying forward regardless of a field's commit/debounce mode: always bind `Enter` to `input.blur()`, not to an explicit commit call. If the field already commits on `change` (fired by blur when the value changed), blurring alone triggers that commit — calling both would double-send. If the field instead commits on every `input` event, the value's already saved before Enter is pressed, so blur is just the natural "done" acknowledgment. Leaving Enter unbound entirely reads as broken.

## Verify

1. `npm run validate` — clean: type-check, lint, `taut-check` (every change decided, no record stale, no inline disables) and the stats check; add `npm run test` once testing is wired.
   And `node ~/.claude/skills/gitignore-hygiene/scripts/check.mjs` exits 0.
2. `npm run compile` — emits `out/extension.cjs` with no esbuild errors.
3. `npm run package` (create `dist/vsix/` first — `vsce` doesn't create nested output dirs itself; it asks before packaging without a `repository` field or LICENSE) — confirm it exits zero and read its own "Files included in the VSIX" listing: `package.json` and `out/extension.cjs`, nothing else (see Packaging note).
4. `npm run stats:general` — exits 0 and prints the path of `stats/general/graph.html`; confirm a fresh `stats/general/data/<timestamp>.json` measuring *this* project's own `src/`, and the page reading the project's name and "as of `<that snapshot's timestamp>`". `npm run stats:general:check` — exits 0.
5. **Manual smoke test — cannot be automated by the agent.** The Extension Development Host is an interactive GUI session; ask the user to press F5 (or run the "Run Extension" launch config), then trigger the contributed command from the Command Palette and confirm the information message appears. Do not report this step as verified without the user's own confirmation.
