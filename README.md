# project-init

Personal project-scaffolding kit, packaged as a Claude Code skill. Templates carry the fixed house conventions; `SKILL.md` carries the judgment (phases, interview, verification); `profiles/` map project kinds to dependency sets and file picks.

Harvested from `backend-2` (the xDom dev harness), July 2026.

## Install

Junction the repo into the personal skills directory (no admin needed):

```powershell
New-Item -ItemType Junction -Path "$env:USERPROFILE\.claude\skills\project-init" -Target "d:\Users\kgolo\OneDrive\creative\coding\project-init"
```

Then in any empty project directory, tell Claude Code: *"set up a new TS backend project"* (or `/project-init`).

## Layout

```text
SKILL.md          orchestrator — phases: interview → scaffold → install → verify → commit
profiles/         one file per project kind; currently ts-monorepo, ts-node-backend, vsc-extension, settings-sandbox
templates/
  common/         .gitignore, .gitattributes, .editorconfig, .npmrc, cSpell, CLAUDE.md skeleton
  ts/             ts-node-backend: tsconfig (+ build), package.json, eslint.config.ts, nodemon
  monorepo/       ts-monorepo: the destination tree (root package.json, test/, packages/shared, server, client)
  husky/          pre-commit (lint-staged), pre-push (validate, delete-only guard)
  vscode/         settings + extensions
  vsc-ext/        vsc-extension: tsconfig, package.json, eslint.config.ts, launch/tasks
  settings-sandbox/ extensions.json + README templates for the non-code settings-sandbox profile
```

## Maintenance

- When a scaffold run reveals a template defect, patch it **here**, not just in the scaffolded project — the Verify phase instructs the agent to report such discrepancies.
- Add a new profile by copying `profiles/ts-node-backend.md` and adjusting; templates are shared across profiles.
- Templates ship maximal; profiles subtract. Prefer a conditional trim in a profile over forking a template.
