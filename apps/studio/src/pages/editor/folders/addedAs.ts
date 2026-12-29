/** A Format as File ▸ Add document adds it: "a Short", "a Solo episode", "an Ideas page". */
export const addedAs = ({ label, word }: { label: string; word?: string }): string => {
  const named = (word === 'page' || word === 'episode') && !label.toLowerCase().endsWith(word) ? `${label} ${word}` : label
  return `${/^[aeiou]/i.test(named) ? 'an' : 'a'} ${named}`
}
