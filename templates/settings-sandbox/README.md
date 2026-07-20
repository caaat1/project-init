# {{PROJECT_NAME}}

Disposable testbed for **{{TARGET_EXTENSION}}** — not a real project. Its only job is to be a workspace root so `.vscode/settings.json` gets VS Code's real JSON-schema completion for `{{TARGET_SETTING}}`, used to manually cross-check a hand-maintained registry file's completeness against what VS Code's own schema actually accepts and suggests.

Regenerate `.vscode/settings.json` from the source-of-truth registry whenever it grows — nothing here is meant to be hand-edited or kept long-term.
