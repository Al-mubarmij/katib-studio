/** WORDS THAT WAIT TO BE WRITTEN, in square brackets as they are typed: "[price]" (ADR 0259 point 9). Each once. */
export const wordsInBrackets = (texts: readonly string[]): string[] => [...new Set(texts.flatMap((text) => text.match(/\[[^\][\n]+\]/g) ?? []))]
