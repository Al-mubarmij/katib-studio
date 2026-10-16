/**
 * THE ASK TO SHARE, WHEN A COMMENT NAMES SOMEONE OUTSIDE THE PROJECT (S-15; ADR 0236 §6; the
 * invention audit's finding 16).
 *
 * A comment or a reply in a shared project may name, after `@`, the address of someone who is
 * not in the project. Once it is posted, an owner or an editor is asked to share the project
 * with them: the Share window opens in its invite view with those addresses in the field and
 * Commenter as their role (`pages/share/ShareWindow.tsx`, `invite`). Send shares it and the
 * invitation goes; Cancel shares nothing. The comment stands either way.
 *
 * Precedent: `reference/patterns/mentioning-someone-without-access.md`. Google Docs asks at the
 * moment the comment is posted ("you're asked to share the file", its screen-reader help today;
 * "you will be asked to share the file", its help from 2016 to 2024), as Word does ("you'll be
 * asked to provide that"); Docs' ask opens its sharing settings with the person in them and
 * commenting access to give (2014), and can be declined ("You can share the document at that
 * time or decline", 2020). A commenter or a viewer, who cannot share, is asked nothing.
 *
 * Nothing here loads at start-up: the studio's comment actions import this file when a posted
 * text holds an `@`, and the @ list with the project's people at the first `@`, the dynamic
 * import every sharing call uses (ADR 0188). The server is asked who is in only when the text
 * names an address.
 */

/** An address after `@`: something, an `@`, a domain with a dot. Punctuation at its end belongs
 *  to the sentence and is dropped. */
const NAMED_ADDRESS = /(?:^|\s)@([^\s@]+@[^\s@]+\.[^\s@]+)/gu

/** The addresses `text` names after `@`, each once, in the order they come. */
export function addressesNamed(text: string): string[] {
  const found: string[] = []
  for (const match of text.matchAll(NAMED_ADDRESS)) {
    const address = match[1]!.replace(/[.,;:!?)\]»”’'"،؛؟]+$/u, '')
    if (/^[^@]+@[^@]+\.[^@.]+$/u.test(address) && !found.some((one) => one.toLowerCase() === address.toLowerCase())) found.push(address)
  }
  return found
}

/** Of the addresses `text` names, those not in the shared project `sharedId`: neither one of its
 *  people nor an address still waiting for its first sign-in. `[]` when the project's people
 *  cannot be read: nothing is asked. */
export async function addressesOutside(sharedId: string, text: string): Promise<string[]> {
  const named = addressesNamed(text)
  if (named.length === 0) return []
  const { fetchPeople } = await import('./sharingClient')
  const people = await fetchPeople(sharedId)
  if (!people) return []
  const inside = new Set([...people.people.map((person) => person.email), ...people.waiting.map((row) => row.email)].map((email) => email.toLowerCase()))
  return named.filter((address) => !inside.has(address.toLowerCase()))
}
