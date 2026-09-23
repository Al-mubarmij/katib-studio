/**
 * The first letter of a name, the way an initial reads in every account avatar the precedent
 * products draw one from: an Arabic name's first letter is still its own first character,
 * never a Latin fallback. One home for the account corner's avatar (S-4) and the faces of the
 * people in a shared project (S-6b).
 */
export function initialOf(name: string): string {
  return [...name.trim()][0]?.toLocaleUpperCase() ?? '?'
}
