# Profile: settings-sandbox

A minimal, **non-code** scaffold: a folder whose only job is to be its own VS Code workspace root, so its `.vscode/settings.json` gets VS Code's real JSON-schema completion for some setting the agent is otherwise hand-maintaining a registry for blind (first use case: `workbench.colorCustomizations`, backed by `workbench-color-customization`'s bundled `colorRegistry.json`).

There's no runtime API for an extension to enumerate a setting's full valid-key space when that space is internal (VS Code's own `ColorRegistry`, for instance, isn't exposed to extensions) — so a hand-maintained registry file drifts from the real thing by construction. The IDE's own completion engine, driven by VS Code's actual internal schema, is the most authoritative cross-check available. This profile exists to give that cross-check somewhere safe to run: **never the target project's own root `.vscode/settings.json`** — that file has its own job (the project's actual working configuration, kept visually/functionally coherent) and a completeness probe means throwing the full known key space at it, greyed-out entries and all, which would compromise that. This profile's whole point is a disposable folder with no such constraint.

Reusable beyond colors: anything shaped like "hand-maintained `Record<branch, leaf[]>` registry, cross-checked against a real VS Code setting's schema" fits this profile, not just `workbench.colorCustomizations`.

## File map

Copy from `templates/`, filling placeholders:

| Template                              | Destination               | Notes                                                                |
| -------------------------------------- | -------------------------- | --------------------------------------------------------------------- |
| _(generated, not copied — see below)_ | `.vscode/settings.json`   | Stubbed from the target registry file, not a static template          |
| `settings-sandbox/extensions.json`    | `.vscode/extensions.json` | Fill `{{EXTENSION_ID}}`                                               |
| `settings-sandbox/README.md`          | `README.md`               | Fill `{{PROJECT_NAME}}`, `{{TARGET_EXTENSION}}`, `{{TARGET_SETTING}}` |

No `.gitignore`, `.editorconfig`, `tsconfig.json`, `package.json`, `CLAUDE.md`, or any lint/format tooling — there is no source code here to lint, format, or type-check.

### Generating `.vscode/settings.json`

This is the one part of the scaffold that isn't a static copy. Read the source-of-truth registry file the interview identified (e.g. the target repo's `media/colorRegistry.json`, shape `Record<string /* branch */, string[] /* leaves */>`), and for the target setting key (e.g. `workbench.colorCustomizations`) emit one entry per `${branch}.${leaf}`, all set to the same obviously-fake placeholder value so it reads as a probe, not real intent — e.g. `"#ff00ffff"` for a color setting. Sort the generated keys in ASCII order (house convention, same as everywhere else). Add a one-line top-of-object comment (JSONC is fine in `.vscode/settings.json`) stating this is a completeness probe, not real configuration, so nobody mistakes it for a color scheme later.

Regenerate this file (from the current state of the source registry) every time the registry grows — it's meant to be thrown away and rebuilt each probing session, not maintained by hand.

## Interview

Ask only these (this profile's Phase 1 replaces the generic backend/extension interview entirely — none of database/HTTP-stack/hooks-vs-none apply):

1. Project name (default: directory name, kebab-case) and which target repo/extension this is a testbed for.
2. Path to the source-of-truth registry file to stub from, and the VS Code setting key it targets.
3. Extension ID to recommend in `.vscode/extensions.json` (the extension under test), if any.
4. `git init`? Default **no** — this is disposable scratch, not a tracked project. Only init if the user wants probing-session history.

## Scaffold

- No `git init` unless requested.
- Create the folder if it doesn't exist.
- Generate `.vscode/settings.json` per the algorithm above.
- Copy + fill `.vscode/extensions.json` and `README.md` from templates.
- That's the entire scaffold — no source tree, no entry point.

## Install

None. No `package.json`, no dependencies, nothing to `npm install`.

## Verify

**Fully manual — cannot be automated by the agent**, same class of caveat as `vsc-extension`'s F5 smoke test: ask the user to open this folder as its own workspace window (or add it as an extra root via "Add Folder to Workspace" if they want it alongside another window), then confirm two things themselves:

1. Every stubbed key in `.vscode/settings.json` shows as a valid, recognized setting (no red squiggly / "unknown configuration setting" warning) — confirms the registry hasn't drifted into naming something that doesn't actually exist.
2. Placing the cursor inside the target setting's object and triggering completion (Ctrl+Space) offers suggestions **not** already present in the stubbed set — each one is a registry gap to backport into the source-of-truth file.

Do not report this step as verified without the user's own confirmation of what the IDE actually showed them.

## Commit

Only if `git init` was chosen in the interview. Message: `chore: scaffold settings sandbox`. No remote — this is local-only scratch by default; only push if explicitly asked.

## Conditional trims

None — this profile has no optional subsystems (no database, no HTTP stack, no hooks, no webview). It is already the minimal case.
