import dotenv from 'dotenv'
import { findUp } from 'find-up'
import { dirname } from 'path'
import { fileURLToPath } from 'url'

import * as error from './error/index.mjs'
import { addonEnvDev } from './rule/dev.mjs'
import { addonEnvProd } from './rule/prod.mjs'
import { isEnvModeDev } from '../../../shared/isEnvModeDev.mjs'

export class AddonEnv {
  /**
   * Loads environment additions by auto-detecting the project root.
   * @returns {Promise<Array<object>>}
   */
  static async load() {
    const __filename = fileURLToPath(import.meta.url)
    const __dirname = dirname(__filename)
    // Find the nearest .env file
    const envPath = await findUp('.env', { cwd: __dirname }) // tip: ⌘ multiple files { path: ['.env.local', '.env'] }
    if (envPath === undefined) {
      throw new error.EnvFileNotFound()
    }
    dotenv.config({ path: [envPath] })
    const addonEnv = isEnvModeDev ? addonEnvDev : addonEnvProd
    console.info(
      `ESLint configuration loaded with ${isEnvModeDev ? 'dev' : 'prod'} environment addition.`
    )
    try {
      return addonEnv
    } catch (err) {
      throw new error.EnvConfigNotLoaded(err)
    }
  }
}
