/**
 * A pure function of a text, with its answers kept (ADR 0131): the word count, the letters, the
 * grapheme edges, the minutes. Each is asked for every section on every key pressed, and one section
 * changed.
 *
 * Kept by the exact text, which is already value equality in JavaScript, so it is right whichever layer
 * rebuilt an unchanged section. The bound counts BYTES, not entries (ADR 0153): the section being
 * written is a new key at every letter. The least used goes first, since a hit puts its key back at the
 * newest end, and one large entry may put out several small ones. An answer larger than the whole budget
 * is still kept, alone. An answer is shared between callers, so none may be changed in place.
 */
export function remembered<T extends number | object>(budgetBytes: number, compute: (text: string) => T, bytesOf: (text: string, answer: T) => number): (text: string) => T {
  const kept = new Map<string, T>()
  let bytes = 0
  return (text) => {
    const known = kept.get(text)
    if (known !== undefined) {
      kept.delete(text)
      kept.set(text, known)
      return known
    }
    const answer = compute(text)
    bytes += bytesOf(text, answer)
    for (const [oldest, its] of kept) {
      if (bytes <= budgetBytes) break
      kept.delete(oldest)
      bytes -= bytesOf(oldest, its)
    }
    kept.set(text, answer)
    return answer
  }
}
