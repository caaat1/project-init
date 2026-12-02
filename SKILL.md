---
name: project-init
model: sonnet
description: Scaffold a new project from Konstantin's house conventions — git/npm init, dependency sets, strict tsconfig, taut (ESLint at full strictness, Prettier inside it), husky, cSpell, VS Code settings, CLAUDE.md. Use when starting or initializing a new project, or when the user says "new project", "scaffold a project", "project setup", or "init a repo".
---

# Project Init

Scaffold a new project from prepared house-convention templates. Work through the phases in order; never skip Verify.

All paths below are relative to this skill's directory. **Templates are the source of truth for house style — copy them; do not re-author equivalents from memory.**

## Phase 0 — Preconditions

- Confirm the target directory (default: current working directory). If it is not empty, list its contents and confirm with the user before writing anything.
- The target directory's name must be kebab-case (lowercase, digits, and hyphens only — no spaces, no underscores, no mixed case). If it isn't, stop before scaffolding: tell the user the required name and ask whether to create/rename the directory to match, or to pick a different target. Never scaffold into a non-conforming directory name. The rule binds the directory, not the project: the project name the interview asks for may differ (an iteration folder `alpha` holding the project `avilogic`), and it must be kebab-case too.
- Pick a profile from `profiles/` (currently: `ts-monorepo`, `ts-node-backend`, `vsc-extension`, `settings-sandbox`). If nothing fits, say so and offer the closest profile as a base rather than improvising a full setup.
- `settings-sandbox` is a different shape of profile from the others — non-code, no git/npm by default. If it's the pick, skip straight to that profile's own Interview/Scaffold/Install/Verify/Commit sections rather than applying this file's generic Phase 1–5 assumptions (they're written for buildable projects).
- Read the chosen profile file completely before asking any questions — it defines what is fixed vs. what to ask.

## Phase 1 — Interview

Ask with AskUserQuestion, batched (max 4 per call). Ask **only** what the profile leaves open and the context doesn't already answer:

1. Project name (default: directory name, kebab-case) and a one-line description.
2. Database: Prisma + PostgreSQL, or none.
3. HTTP server stack (express + cors + helmet + morgan) or plain Node.
4. Git hooks (husky + lint-staged) — default yes.
5. GitHub remote: create/link now, or local-only.

Record the answers; the profile maps each to dependency sets, template picks, and script trims.

## Phase 2 — Scaffold

- `git init -b main`.
- Copy template files per the profile's file map with shell commands (`cp`, then `sed` for `{{PROJECT_NAME}}` / `{{DESCRIPTION}}` / `{{DATE}}`, today as `YYYY-MM-DD`), never by reading and rewriting them. Open a template only to make a conditional edit or fix a failure.
- Apply the profile's conditional edits (trim scripts, prune deps, adjust ignores) — the templates ship maximal; scaffolding subtracts.
- Create the minimal source tree the profile specifies, including a runnable entry point.

## Phase 3 — Install

- Install the dependency sets the profile maps to the interview answers. Use current versions (`npm install <name>`); the profile lists names, not pins.
- Run the profile's post-install wiring (husky init, prisma init, …).
- If one install or wiring step fails (network, registry, …), do **not** abandon the rest: complete every step that doesn't depend on the failed one, then list the failed step and its dependents as explicit follow-ups in the close-out.

## Phase 4 — Verify

This phase is the point of the whole exercise — a scaffold that hasn't been exercised is not done.

- `npm run validate` must pass clean (what it runs is in the profile's Verify; lint is taut, formatting included, with `taut-check` on its decisions).
- Run the profile's smoke entry and observe the expected output.
- Fix and re-run, at most three rounds; if it's still failing, stop and report what fails rather than keep trying. If a **template** is at fault (not the fill-in), fix the scaffolded copy *and* report the discrepancy to the user so the template repo gets patched — that feedback loop is how this kit improves.

## Phase 5 — Commit

- Initial commit: `chore: scaffold project`.
- Create/push a remote only if the interview said so.
- Close by listing what was set up and any follow-ups deferred (e.g. database credentials in `.env`).

## House conventions (apply throughout)

- Files/dirs starting with `-` are temporary: git-ignored and tsconfig-excluded.
- `package-lock.json` is intentionally not committed.
- Keep JSON keys and config lists (`.gitignore`, `tsconfig` `include`/`exclude`, cSpell `words`, etc.) in **ASCII order** — `&` < `*` < `-` < `.` < digits < uppercase < lowercase — not just "alphabetical" (case matters). Break this only when order is load-bearing (gitignore negations, ESLint cascades, `extends` chains) or within a comment-headed group whose grouping itself conveys meaning (e.g. a section header) — sort entries *within* such a group, but don't necessarily reorder the groups themselves.
- Generic type parameters use a `T_` prefix; further conventions live in the scaffolded CLAUDE.md.
