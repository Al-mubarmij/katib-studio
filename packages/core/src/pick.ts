/**
 * Katib core — the deterministic pick, shared by the two places that draw.
 *
 * It sits in its own module rather than in either caller because both need it and
 * neither should pull the other in: `ideaSets.ts` is the Craft drawer's catalogue,
 * loaded only when a writer opens the drawer, and `craft.ts` §6 keeps the saved-lines
 * memory the app shell reads at start (ADR 0180). It is not part of the package's
 * public surface — `index.ts` does not re-export it.
 */

/** Pick one, deterministically, from any seed (negative or huge included). */
export function pickIndex(length: number, seed: number): number {
  if (length <= 0) return 0
  const n = Math.trunc(seed)
  return ((n % length) + length) % length
}

/** The list rotated to start at the seed's pick — distinct items, stable order. */
export function rotate<T>(list: readonly T[], seed: number): T[] {
  const start = pickIndex(list.length, seed)
  return [...list.slice(start), ...list.slice(0, start)]
}
