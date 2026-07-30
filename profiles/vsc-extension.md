# Profile: vsc-extension

Strict-TypeScript VS Code extension, esbuild-bundled for the extension host. Entry point: `src/extension.ts`; bundle to `out/extension.cjs`. Deliberately thin first cut — enough for an extension that activates and runs one command in the Extension Development Host. Webview scaffolding is explicitly out of scope until a real prototype has shaped what it needs.

## File map

Copy from `templates/`, filling `{{PROJECT_NAME}}` and `{{DESCRIPTION}}`:

| Template                        | Destination               | Notes                                                                 |
| -------------------------------- | ------------------------- | --------------------------------------------------------------------- |
| `common/.gitignore`               | `.gitignore`              | `/out/`, `/dist/`, and `*.vsix` are already generic entries — nothing to add (see note below) |
| `common/.gitattributes`          | `.gitattributes`          |                                                                        |
| `common/.editorconfig`           | `.editorconfig`           |                                                                        |
| `vsc-ext/.cspell.config.yml`     | `.cspell.config.yml`      | Profile-specific, not `common/`'s — see cspell note below             |
| `common/CLAUDE.md`               | `CLAUDE.md`               | Fill placeholders; **replace the Commands section** — it's backend-specific (nodemon/tsx), not actually profile-agnostic despite living under `common/` |
| `vsc-ext/tsconfig.json`          | `tsconfig.json`           |                                                                        |
| `vsc-ext/package.json`           | `package.json`            | Fill placeholders; apply conditional trims below                     |
| `ts/.prettierrc`                 | `.prettierrc`             | Reused verbatim from the backend profile                             |
| `ts/.prettierignore`             | `.prettierignore`         | Reused verbatim from the backend profile                             |
| `ts/.depcheckrc`                 | `.depcheckrc`             | Reused verbatim from the backend profile                             |
| `vsc-ext/esbuild.js`             | `esbuild.js`              | Bundler entry; `node esbuild.js [--watch] [--production]`             |
| `vsc-ext/.vscodeignore`          | `.vscodeignore`           | VSIX packaging exclude-list, incl. `dist/**`, `test/**`, and `out/**/*.tsbuildinfo` — no equivalent in the backend profile |
| `eslint/eslint.config.mjs`       | `eslint.config.mjs`       | Reused verbatim from the backend profile                              |
| `eslint/eslint.config/`          | `eslint.config/`          | Shared core — then one required edit, see eslint note below           |
| `husky/pre-commit`, `pre-push`   | `.husky/`                 | Only if hooks chosen; after `npx husky init`                          |
| `vsc-ext/vscode/launch.json`     | `.vscode/launch.json`     | "Run Extension" config; F5 launches the Extension Development Host. See "Dev Host config note" below re: why this profile deliberately never depends on the Dev Host reading live workspace configuration. Also disables Konstantin's locally-broken `codeium.codeium` install so it stops spamming the Debug Console — a personal-machine workaround, not a house rule; drop that one arg if it no longer applies |
| `vsc-ext/vscode/tasks.json`      | `.vscode/tasks.json`      | Background `watch` task with an inline esbuild problem matcher (no dependency on the `connor4312.esbuild-problem-matchers` extension) |
| `vscode/settings.json`           | `.vscode/settings.json`   | Same settings note as the backend profile (fresh `workbench.colorCustomizations` hues, drop `markdown.styles`) |
| `vscode/extensions.json`         | `.vscode/extensions.json` |                                                                        |

Packaged-contents note: confirmed by actually running `vsce package` and inspecting its file listing (2026-07-16) — the original `.vscodeignore` shipped `out/.tsbuildinfo` (tsc's incremental-build cache, unrelated to runtime, and the single largest file in the package for a project this small) and `test/.gitkeep` (a placeholder for a directory the "Testing deferred" trim means doesn't have anything in it yet). `out/**/*.d.ts` was also dead weight in the other direction — excluding a file type this profile's `declaration: false` never emits in the first place. Don't trust the exclude list is complete just because `vsce package` exits zero; read its own "Files included in the VSIX" listing.

`-*` gap, found and fixed (2026-07-20): `.gitignore` and `tsconfig.json`'s `exclude` both carry the house `-`-prefix scratch convention, but `.vscodeignore` never did — confirmed by actually shipping a `-registry-probe/` scratch folder into a real VSIX and reading its file listing. `vsce` does not fall back to `.gitignore` once `.vscodeignore` exists; each ignore file is independent, so the convention needs restating in every one of them, not just git/tsc. Added `-*/**` to the template (ASCII order: right after `*.vsix`, before `.cspell.config.yml`).

`types/` moved out of `src/`, decided 2026-07-20: a `src/types/` typeRoots dir kept visually breaking `src/`'s "these are all real script folders" scan for Konstantin — it's a service/config directory (same category as `.vscode/`, `eslint.config/`, etc.), not executable code, so it doesn't belong nested one level inside the folder that's supposed to mean "importable modules live here." Moved to a root-level `types/` sibling instead. Three things all had to move together, or the typeRoots dir silently stops being picked up: `tsconfig.json`'s `typeRoots` (`"src/types"` → `"types"`) and `include` (add `"types"`, ASCII slot after `"test"`), plus `.vscodeignore` (add `types/**`, ASCII slot after `tsconfig.json` — otherwise the placeholder `.gitkeep` ships uselessly into the VSIX, confirmed by reading a real package's file listing same as the `-*` fix above).

`.vscodeignore` bare patterns don't recurse into subdirectories, found the hard way (2026-07-20): a slash-less entry like `.cspell.config.yml` only matches that file at the package root — a same-named file one directory down (e.g. a project-specific `media/.cspell.config.yml`) still shipped into a real VSIX despite the root-level rule already being present. Unlike plain `.gitignore` semantics (where a slash-less pattern matches at any depth), `vsce`'s ignore matching needed the nested path spelled out explicitly (`media/.cspell.config.yml`, not a bare `.cspell.config.yml` relied on to recurse). Worth checking for on any file this template lists without a leading `**/` or trailing `/**`, if a downstream project ever nests a same-named file — don't assume the root-level entry already covers it.

Output-folder note: `out/` holds transpiled/bundled JS (`esbuild.js`'s output — parallels the backend profile's `/dist/`); `dist/vsix/` holds packaged `.vsix` distributables (`vsce package --out dist/vsix/`'s output) — same split as the `lock-all-groups` extension project. `common/.gitignore`'s `/out/`, `/dist/`, and `*.vsix` entries already cover both without any per-profile edit (the `*.vsix` pattern matches regardless of which directory it's in, so `/dist/` doesn't need a more specific `/dist/vsix/` entry).

Version-bump note: use `npm run package:bump` (`npm version patch --no-git-tag-version && npm run package`), not bare `npm run package`, for every test install during active iteration — a real-install test cycle reinstalls over whatever's already there, and without a version bump VS Code's Extensions view shows the same version number regardless of whether the new build actually landed, which is exactly the kind of thing that's easy to misread when tired. `--no-git-tag-version` keeps this a pure `package.json` edit — no commit, no tag — since this isn't a release, just a disposable test build. Bare `npm run package` still exists for whenever a real release is being cut and the version bump should be a deliberate, reviewed choice (`npm version major`/`minor`/`patch` on its own, not folded into packaging).

Version-bump collision, hit twice for real (2026-07-20): because `package:bump`'s bump is never committed, a `patch` bump always increments from whatever's in the *last commit* — so two separate disposable test builds done in the same session without an intervening commit can both land on the identical version number (e.g. two different `0.1.23` builds, hours apart, with completely different content). VS Code's installed-extension folder is named by version, so the second install can silently collide with the first rather than cleanly replacing it. Before trusting any reinstall during a long iteration session, check the actual installed extensions folder (or `dist/vsix/`'s existing filenames) for a same-numbered artifact already there — if found, bump again rather than assuming the new content landed.

`scripts/**` gap, found and fixed in a real downstream project (2026-07-20, not yet reflected in this template since a base scaffold has no `scripts/` dir): once a project grows its own dev-tooling scripts folder (build helpers, data-mining/sync scripts run via a git hook or manually — never imported by the extension's own runtime code), remember to exclude it in `.vscodeignore` too, same class of oversight as the `-*` and `types/` gaps above — confirmed by an actual `vsce package` shipping a whole unused script into a real VSIX. Not added to the template's default `.vscodeignore` itself since the directory doesn't exist until a project creates one; ASCII slot for the entry would be right after `out/**/*.tsbuildinfo`, before `src/**`.

Dev Host config note (learned the hard way, 2026-07-16): if the project folder is *already open* in another VS Code window (the normal case while actively developing the extension — editing it in one window, pressing F5 to test it), VS Code's single-instance reuse logic can prevent the Extension Development Host from ever properly attaching that folder as its workspace — confirmed via `vscode.workspace.workspaceFolders` coming back `undefined` and `getConfiguration(...).inspect(...)` showing no `workspaceFolderValue` at all. A `--user-data-dir` + `--new-window` workaround was tried and did get a real second window with the folder attached via a raw CLI test, but was never confirmed to work through the actual F5/debug-launch flow before being abandoned as not worth the fight.

The decision instead: **this profile's F5 workflow never depends on the Dev Host reading live workspace configuration at all.** Any feature whose logic needs to read/write settings-shaped data gets built and tested first against a bundled sample file (`context.extensionUri`-relative, e.g. `media/*.sample.json`) — file I/O has no dependency on ambient window/workspace state and Just Works under F5, confirmed repeatedly. Only once that logic is solid does it get pointed at the real target (e.g. actual `workbench.colorCustomizations` via `vscode.workspace.getConfiguration`) — and that swap gets verified by running the extension for real (installed/linked, not through the Dev Host), specifically because the Dev Host is the one execution context already shown to be unreliable for this.

Cspell note: this profile has its **own** `.cspell.config.yml` rather than reusing `common/`'s. Audited against what this profile's scaffold actually renders (2026-07-16): `ehthumbs`/`eslintcache`/`nodenext` are the shared base (same words `common/`'s carries, for the same reason — they occur in every profile's `.gitignore`/`tsconfig`-family files); `depcheckrc`/`esbuild` are specific to this profile (`.vscodeignore`'s own contents name both files it excludes; `esbuild` also appears in `package.json`, `esbuild.js`, `CLAUDE.md`). None of the backend profile's words apply here (no `dotenv`, no database, no `Caaat`/`Konstantin`/etc. — those turned out to be stale everywhere, see `common/.cspell.config.yml`'s own prune). As with the backend profile: grow `words` further only once something's actually flagged, don't pre-add guesses.

Eslint note: `eslint/eslint.config/` is the same shared core `ts-node-backend` uses — copy it unmodified, **except** one required addition to `(object)/base.mjs`: `'vscode'` isn't a real installed package (only its ambient types exist via `@types/vscode`), so `import/no-unresolved` can never resolve it. Add it as a core module in `base.mjs`'s `settings` block:

```js
settings: {
  ...forPluginImportX.settings,
  'import-x/core-modules': ['vscode'],
},
```

(Key is `import-x/core-modules`, not `import/core-modules` — the plugin's rules hardcode the `-x` prefix regardless of the local name it's registered under in `plugins`.) This profile carries no backend-only `(object)/` additions by default (no `javascript.mjs`/`script.mjs`/`prisma.mjs` — none apply to a single-entry-point extension with no webview yet) — but see "Webview scaffolding" under Conditional trims below once one exists; that's no longer hypothetical, it's exactly what happened on this profile's first real project.

There is no more standalone per-project knob file (no `profile.mjs`) — `base.mjs` itself is where a profile's own settings tweaks go, as above. There is also no `.env`/`shared/isEnvModeDev.*` requirement anymore — the old AddonEnv eslint mechanism this profile previously needed purely to satisfy the linter is gone entirely in the current core.

## Deliberate divergences from `ts-node-backend`

- **`"type": "module"` is required, not omitted.** `verbatimModuleSyntax` + `module: NodeNext` forbid `import`/`export` in a file TypeScript treats as CommonJS — and without `"type": "module"`, `.ts` files default to CommonJS. (An earlier draft of this profile tried leaving `"type"` unset to keep the extension host happy with a CommonJS `main`; that doesn't actually type-check. Verified by running `tsc --noEmit` against it, not just reasoned about.) The runtime concern is solved differently: `esbuild.js` outputs `out/extension.cjs`, and `package.json`'s `main` points there. The `.cjs` extension forces CommonJS interpretation at the file level regardless of the package's own `"type"` — so `tsc` sees ESM source (satisfying `verbatimModuleSyntax`) while the extension host still gets a CommonJS entry. `esbuild.js` itself must use `import` (not `require`) for the same reason — it's a plain `.js` file in a `"type": "module"` package.
- **`tsconfig.json` has `"noEmit": true`, no `declaration`/`declarationMap`, no `@shared/*` path alias.** `tsc` here is a type-checker only (`npm run type-check`); `esbuild.js` does the only real emit. Nothing outside this repo ever imports its build output as a library, so declaration output is pointless. There's no `@shared/*` alias because there's no `shared/` directory at all in this profile (see eslint note above).
- **`isolatedModules: true`, which the backend profile doesn't set.** Matters more here specifically because `tsc` never emits — `esbuild` transpiles file-by-file with no cross-file type information, so it can't safely handle constructs that need whole-program knowledge (e.g. `const enum`). `isolatedModules` makes `tsc` flag those at type-check time instead of esbuild silently mishandling them at build time. `verbatimModuleSyntax` already covers the import/export half of this; `isolatedModules` covers the rest.
- **No `emitDecoratorMetadata`/`experimentalDecorators`.** Carried in the backend profile for potential DI/ORM use; nothing in a minimal extension needs decorators, so they're trimmed rather than carried out of habit.
- **New file categories with no backend-profile equivalent:** `.vscodeignore` (VSIX packaging), `.vscode/launch.json` + `.vscode/tasks.json` (F5 debug/watch wiring) — the backend profile never needed a way to "launch a second window to test itself."

## Source tree

```text
src/
  extension.ts  ← exports `activate(context: vscode.ExtensionContext): void` and
                  `deactivate(): void {}`. Registers one command
                  ({{PROJECT_NAME}}.helloWorld, matching package.json's
                  contributes.commands) whose handler is itself explicitly
                  typed `(): void =>` — house lint requires explicit return
                  types everywhere, including inline callbacks. Calls
                  vscode.window.showInformationMessage(...) — the whole point
                  is a visible, manually-confirmable smoke signal in the
                  Extension Development Host, not real functionality yet.
types/          ← empty dir kept for typeRoots (add .gitkeep) — sibling to
                  src/, NOT nested inside it (2026-07-20: moved out after
                  it kept visually breaking src/'s "these are all real,
                  importable script folders" scan — types/ isn't a script
                  folder, it's a service/config directory like the others
                  living at project root)
test/           ← empty dir, deferred (see Conditional trims — no test runner wired yet)
```

## Dependency sets

Names only — install current versions.

**Always (dev):** `typescript` `@types/node` `@types/vscode` `esbuild` `rimraf` `prettier`
**Packaging (dev, always):** `@vscode/vsce`
**Lint (dev, always):** `eslint` `@eslint/js` `@typescript-eslint/eslint-plugin` `@typescript-eslint/parser` `eslint-plugin-import-x` `eslint-plugin-promise` `eslint-plugin-security` `eslint-plugin-unicorn` `eslint-import-resolver-typescript` `find-up` `globals` — nice-to-have, matches editor hover info even with ATA off: `@types/eslint-plugin-promise` `@types/eslint-plugin-security`
**Hooks (dev, if husky):** `husky` `lint-staged`
**Testing (dev, only once test framework is actually wired — see Conditional trims):** nothing extra for the unit layer (Node's own `node:test` + `node:assert/strict` — no framework install). Once a webview exists: `@playwright/test`.

No `dotenv` here — nothing in this profile reads `.env` (see eslint note above); if the extension later grows a real runtime env-var need, add it then.

Install the lint set with **no version pin** (bare `npm install <name>`) — `eslint-plugin-import` (the un-forked package, still occasionally pulled in transitively) caps its peer range below `eslint-plugin-unicorn`'s current floor, which is why `eslint-plugin-import-x` replaces it above and `package.json`'s `overrides` block forces any transitive `eslint-plugin-import` to accept whatever `eslint` is installed. Confirmed working together as of 2026-07-16; if a future install hits a fresh `ERESOLVE`, that's this same class of conflict recurring with a newer version bump.

Confirm `engines.vscode` in `package.json` against the actually-installed VS Code (`code --version`) rather than trusting a stale placeholder — don't defer this to Verify. `vsce package` hard-fails on it (not a warning): `ERROR  @types/vscode ^X greater than engines.vscode ^Y. Either upgrade engines.vscode or use an older @types/vscode version`, since `engines.vscode` can never be lower than the installed `@types/vscode` version. Confirmed by hitting this for real (2026-07-16) — the placeholder had been left at `^1.90.0` from scaffold time while `@types/vscode` (installed with no version pin) had drifted to `^1.125.0`.

## Conditional trims

- **No husky:** delete the `lint-staged` block from package.json; skip `.husky/`.
- **Husky:** `npx husky init` (adds the `prepare` script), then overwrite `.husky/pre-commit` and copy `.husky/pre-push` from templates.
- **Testing deferred (default for a first prototype):** no `test/`, no `test` script. This profile's first cut is deliberately a single command wrapping `showInformationMessage` — genuinely nothing worth unit-testing yet. Revisit the moment the extension gains its first real, pure-logic function (a render function, a parser, a type guard — the shape doesn't matter, "does this file have logic that isn't `vscode.*` calls" does).
- **Testing wired — corrected from an earlier, never-actually-exercised plan for this profile (`@vscode/test-electron`+`mocha`; superseded here 2026-07-30 by what a real project on this profile actually built and proved out, `workbench-color-customization`):**
  - **Unit layer, always the first thing wired:** same `test/setup/register.mjs` + `resolveHooks.mjs` pattern as the `ts-node-backend` profile (Node's own native TypeScript execution under `node --test`, no framework dependency), with one addition specific to this profile — `resolveHooks.mjs`'s `resolve()` also redirects the bare `vscode` specifier to `test/fakes/vscode.ts` (a hand-written in-memory fake of just the `vscode` surface the extension actually calls: `Uri`, `workspace.fs`, `workspace.getConfiguration()`, `window.createOutputChannel`, ... — grown incrementally as new `vscode.*` calls get exercised, never speculatively). `vscode` isn't installed as a real package outside the extension host — only `@types/vscode`'s ambient types exist — so there's nothing else a bare `import 'vscode'` could resolve to in a test process. `test/tsconfig.json` (`noEmit: true`, own `include`) keeps `test/` out of a real `npm run compile`/`package` the same way `ts-node-backend`'s does out of its `npm run build`. Test-only helper exports on the fake (e.g. `resetVscodeFake()`, `seedConfig()`) let `node --test` share one process across sub-tests without state leaking between them (`node --test` isolates *files*, not `t.test()` sub-tests within one).
  - **Browser/webview layer, only once a webview exists:** `@playwright/test` driving the real webview HTML/CSS/JS in an actual Chromium against a small purpose-built fixture (not the full real data) — almost every bug this shape of UI actually ships is a DOM/layout/z-index/scroll-geometry problem a fake DOM (jsdom) can't catch, confirmed the hard way on a real project before this layer existed. A `globalSetup.mjs` renders static fixture HTML once via the extension's own real render functions; spec files never import `src/`/`vscode` at all, only path-math and page-setup harness helpers with zero such dependency. Needs its own `test/browser/tsconfig.json` (`lib: ["ES2022","DOM"]` — `page.evaluate()` callbacks run browser-side) and its own `playwright.config.mjs`; `npx playwright install chromium` is a one-time local setup step, not part of `npm install`.
  - Either layer: `test`/`test:unit`/`test:browser` scripts follow the exact same shape as `ts-node-backend`'s (see that profile for the literal script text) — copy the pattern, not `@vscode/test-electron`, which as far as this kit's own history shows was never actually installed on a real project scaffolded from this profile.
- **Webview added (no webview by default — this profile's first cut is scriptless):** once a webview needs real client-side script, don't inline it as a JS-in-a-TS-template-string — write it as genuine `.js` file(s) under `public/` (not `media/` — that name is reserved for extension-host-only data files like bundled sample/mock JSON that never get served to the webview at all; splitting the two avoids mixing "gets wrapped in `asWebviewUri` and shipped to a browser context" with "gets read straight off disk by `vscode.workspace.fs`"), reference via `<script nonce="${nonce}" src="${scriptSrc}">`, and:
  - Set `localResourceRoots: [Uri.joinPath(context.extensionUri, 'public')]` in the panel's `WebviewOptions` — without it, `webview.asWebviewUri(...)`-resolved local files won't load.
  - Compute `scriptSrc` via `webview.asWebviewUri(Uri.joinPath(context.extensionUri, 'public', '<file>.js')).toString()`; the CSP's existing `script-src 'nonce-${nonce}'` already covers `<script src>` elements bearing that nonce, same as inline ones — no CSP change needed, just add the nonce attribute to the tag.
  - Any per-render data the script needs (e.g. a mode value) goes on a `data-*` attribute in the rendered HTML, read by the static script at runtime (`element.dataset.foo`) — not spliced into the script text server-side. Keeps the `.js` file genuinely static and lintable.
  - Copy `vsc-ext/eslint.config/(object)/webviewScript.mjs` into `eslint.config/(object)/` and wire `eslintConfigWebviewScript` into `(array)/strict.mjs` (same pattern as the backend profile's own extras) — webview scripts run in a real browser context (`globals.browser`, plus `acquireVsCodeApi: 'readonly'`, which isn't a standard global), not Node, and this profile has no other section that would cover `public/**/*.js` otherwise.
  - Add `lint:public`/`lint:public:fix` scripts (mirroring `lint:src`'s pattern, targeting `./public`), fold `lint:public` into `validate` and `lint:public:fix` into `validate:fix`, and add `npm run lint:public:fix` alongside `lint:src:fix` in the `lint-staged` `*.{js,...}` step.
  - Text-input UX convention worth carrying forward regardless of a field's commit/debounce mode: always bind `Enter` to `input.blur()`, not to an explicit commit call. If the field already commits on `change` (fired by blur when the value changed), blurring alone triggers that commit — calling both would double-send. If the field instead commits on every `input` event (debounce-free live typing), the value's already saved before Enter is pressed, so blur is just the natural "done" acknowledgment, not a second save. Leaving Enter unbound entirely reads as broken — every text input trains users to expect Enter to *do* something.

## Verify

1. `npm run validate` — clean (`type-check` + `lint:src` + `format:check`; add `type-check:test`/`lint:test`/`test` once testing is wired, same as `ts-node-backend`).
2. `npm run lint:self` — clean (`eslint.config.mjs` + `eslint.config/` itself).
3. `npm run compile` — emits `out/extension.cjs` with no esbuild errors.
4. `npm run package` (create `dist/vsix/` first if it doesn't exist yet — `vsce` doesn't create nested output dirs itself) — confirm it exits zero and read its own "Files included in the VSIX" listing rather than trusting a clean exit alone (see the packaged-contents note above for what that listing has already caught here).
5. **Manual smoke test — cannot be automated by the agent.** The Extension Development Host is an interactive GUI session; ask the user to press F5 (or run the "Run Extension" launch config), then trigger the contributed command from the Command Palette and confirm the information message appears. Do not report this step as verified without the user's own confirmation.
