/** A fact to show once its project is open (`facts/factParts.ts`), which a press in the copy asked for. */
let wanted: { fact: string; notIn: string } | null = null
export const want = (one: typeof wanted): void => void (wanted = one)
/** The fact wanted here, once. */
export function takeWanted(project: { id: string; facts?: readonly { id: string }[] }): string | null {
  const fact = wanted && wanted.notIn !== project.id && project.facts?.some(({ id }) => id === wanted!.fact) ? wanted.fact : null
  if (fact !== null) wanted = null
  return fact
}
