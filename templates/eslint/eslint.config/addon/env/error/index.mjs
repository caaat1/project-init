export class EnvConfigNotLoaded extends Error {
  constructor(err) {
    super(`Failed to load environment config: \n${err}`)
  }
}
export class EnvFileNotFound extends Error {
  constructor() {
    super('Could not find .env file')
  }
}
export class NodeEnvNotSet extends Error {
  constructor() {
    super(
      `NODE_ENV is not set or is invalid. Please set NODE_ENV to a valid environment (e.g., 'dev' or 'prod').`
    )
  }
}
export class PackageJsonNotFound extends Error {
  constructor() {
    super('Could not find project root (package.json)')
  }
}
