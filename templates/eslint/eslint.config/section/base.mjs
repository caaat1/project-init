// @ts-check
import security from 'eslint-plugin-security'

// ===== SIMPLIFIED SECURITY PLUGIN CONFIG =====
/** @type {import('eslint').Linter.Config} */
export const baseConfig = {
  // eslint-plugin-security's types don't structurally satisfy ESLint's Plugin
  // interface (surfaced in-editor via ATA); it is a valid plugin at runtime, so
  // assert the map shape, consistent with the typescript section.
  plugins: /** @type {import('eslint').Linter.Config['plugins']} */ (
    /** @type {unknown} */ ({
      security,
    })
  ),
  // No need to disable rules here - they'll be enabled only in srcConfig
}
