/** Small strict localStorage helpers for lifecycle operations that must be verifiable. */
export function readJsonStrict<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(key)
  if (raw === null) return fallback
  return JSON.parse(raw) as T
}

export function writeJsonVerified<T>(key: string, value: T): void {
  const encoded = JSON.stringify(value)
  localStorage.setItem(key, encoded)
  if (localStorage.getItem(key) !== encoded) {
    throw new Error(`Could not verify local state for ${key}`)
  }
}
