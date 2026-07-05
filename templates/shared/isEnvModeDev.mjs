import 'dotenv/config'

const envMode = process.env['IS_DEVELOPMENT']
export const isEnvModeDev =
  envMode !== undefined &&
  envMode !== null &&
  envMode !== '' &&
  envMode.toLowerCase() === 'true'
export default isEnvModeDev
