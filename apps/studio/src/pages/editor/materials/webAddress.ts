/**
 * Where a material's web address opens (ADR 0244 §2): the address as the writer typed it,
 * with `https://` put in front of a bare one ("iaea.org/insag-7"), the way a browser's own
 * address bar reads what is typed into it. Only a web page opens. An address in any other
 * scheme (`javascript:`, `data:`, `file:`) is `null`, so nothing but a page can run from
 * a link a writer pasted in.
 */
export function webAddressHref(address: string): string | null {
  const typed = address.trim()
  if (typed === '') return null
  const withScheme = /^[a-z][a-z0-9+.-]*:/iu.test(typed) ? typed : `https://${typed}`
  try {
    const url = new URL(withScheme)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null
  } catch {
    return null
  }
}
