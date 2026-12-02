type Health = Readonly<{
  status: 'ok'
}>

const healthPath = '/health'

export type { Health }
export { healthPath }
