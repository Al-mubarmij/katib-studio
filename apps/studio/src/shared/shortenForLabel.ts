/** How much of a title a menu label shows before it trails off. */
const MAX_TARGET_CHARS = 24

/** Fit a title into a menu label without letting it run off the menu. */
export function shortenForLabel(text: string): string {
  const trimmed = text.trim()
  if (trimmed.length <= MAX_TARGET_CHARS) return trimmed
  return `${trimmed.slice(0, MAX_TARGET_CHARS - 1).trimEnd()}…`
}
