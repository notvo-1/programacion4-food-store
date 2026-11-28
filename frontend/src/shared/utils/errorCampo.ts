interface MetaCampo {
  isTouched: boolean
  errors: unknown[]
}

export function errorCampo(meta: MetaCampo): string | undefined {
  if (!meta.isTouched || meta.errors.length === 0) return undefined
  return meta.errors.map(String).join(', ')
}
