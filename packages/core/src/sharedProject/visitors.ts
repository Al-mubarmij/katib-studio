/**
 * Someone in a shared project by its link, not invited by name (S-13; ADR 0236 §2a, and
 * `docs/studio/reference/patterns/a-link-visitor-without-an-account.md`). Google Docs shows
 * everyone it did not invite by name as an anonymous animal, signed in or not ("People you
 * didn't invite individually will show as anonymous animals when they're in the file"); the
 * animal is picked for them and they cannot choose it, and no animal is doubled up while
 * there is one free.
 *
 * The animals are the ones of Google's own list that the studio's icon source draws
 * (lucide-static 1.57.0, ISC, as every other glyph in `apps/studio/src/shared/icons.tsx`):
 * four of Google's 73, recorded as a Difference in the pattern record. With more than four
 * here at once, the fifth is given the first again; their colours still tell them apart.
 *
 * A visitor without an account has an id for the visit only. Their studio makes a random
 * token when the page opens, keeps it in memory and never stores it, and sends it with the
 * socket (`?visitor=`). The server and the studio make the same id from it
 * (`signedOutUserId`): a SHA-256 of the token, so the id everyone sees in the project (in who
 * is here, and in each change's client id) cannot be used to open a socket as that visitor.
 */

import { ANONYMOUS_ANIMALS, type AnonymousAnimal } from './frames'
import { may, type ProjectAbility, type ProjectRole } from './roles'

/**
 * What someone in the project without an account may do, whatever the link gives (S-13;
 * `reference/patterns/a-link-visitor-without-an-account.md`): read, and edit when the link
 * makes them an editor. Commenting needs a name, so they are asked to sign in for it (Canva,
 * Notion, FigJam's open sessions and tldraw.com all ask it); sharing, roles and leaving need an
 * account too (Canva's guest "can't access any other share options"; a FigJam visitor may not
 * "Change share settings").
 */
export const SIGNED_OUT_ABILITIES: readonly ProjectAbility[] = ['read', 'edit']

/** May someone in the project without an account, by its link (S-13), at `role`, do `ability`?
 *  Only what `SIGNED_OUT_ABILITIES` holds. Here, apart from `may`, which the studio reads at start. */
export function mayWithoutAccount(role: ProjectRole | null, ability: ProjectAbility): boolean {
  return may(role, ability) && SIGNED_OUT_ABILITIES.includes(ability)
}

/** How each animal is named, in Google's own words ("Anonymous Panda"). */
const ANIMAL_NAMES: Readonly<Record<AnonymousAnimal, string>> = {
  panda: 'Panda',
  rabbit: 'Rabbit',
  squirrel: 'Squirrel',
  turtle: 'Turtle',
}

/** The name the others see: "Anonymous Panda" (Docs' "Anonymous Badger"). */
export function anonymousName(animal: AnonymousAnimal): string {
  return `Anonymous ${ANIMAL_NAMES[animal]}`
}

/** The first animal nobody here has, or the first when every one is taken. */
export function freeAnimal(taken: Iterable<AnonymousAnimal | null>): AnonymousAnimal {
  const used = new Set(taken)
  return ANONYMOUS_ANIMALS.find((animal) => !used.has(animal)) ?? ANONYMOUS_ANIMALS[0]
}

/**
 * How someone came into the project: by name (`member`, a role of their own), or by the link
 * alone, signed in (`link`) or without an account (`signed-out`). Only `member` shows by name.
 */
export const PROJECT_STANDINGS = ['member', 'link', 'signed-out'] as const
export type ProjectStanding = (typeof PROJECT_STANDINGS)[number]

export function isProjectStanding(value: unknown): value is ProjectStanding {
  return typeof value === 'string' && (PROJECT_STANDINGS as readonly string[]).includes(value)
}

/** What every id of someone without an account starts with. No account's id does: Better Auth
 *  makes its ids from letters and digits alone. */
export const SIGNED_OUT_ID_PREFIX = 'visitor-'

/** A visitor's token, as their studio makes it: a UUID, nothing else. */
export function isVisitorToken(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(value)
}

/** The id a visitor without an account has in the project, made from their token. */
export async function signedOutUserId(token: string): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`katib visitor\n${token}`)))
  const hex = [...digest.slice(0, 16)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${SIGNED_OUT_ID_PREFIX}${hex}`
}

/** Is this the id of someone who was in the project without an account? */
export function isSignedOutUserId(userId: string): boolean {
  return userId.startsWith(SIGNED_OUT_ID_PREFIX)
}

/** The name version history gives every change made without an account (Docs' own words). */
export const ALL_ANONYMOUS_USERS = 'All anonymous users'
