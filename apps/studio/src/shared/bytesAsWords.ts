/**
 * A text file's bytes as words, in the ways Arabic text files come: UTF-8, with its mark or without;
 * UTF-16, which Excel writes as "Unicode text"; and windows-1256, the Arabic Windows page that its plain
 * CSV is still written in. `null` for bytes that are not text.
 */
export function bytesAsWords(bytes: Uint8Array): string | null {
  const wide = bytes[0] === 0xff && bytes[1] === 0xfe ? 'utf-16le' : bytes[0] === 0xfe && bytes[1] === 0xff ? 'utf-16be' : null
  let text: string
  try {
    text = new TextDecoder(wide ?? 'utf-8', { fatal: true }).decode(bytes)
  } catch {
    text = new TextDecoder('windows-1256').decode(bytes)
  }
  // eslint-disable-next-line no-control-regex -- these are the marks of a file that is not text
  return /[\u0000-\u0008\u000E-\u001A]/.test(text) ? null : text
}
