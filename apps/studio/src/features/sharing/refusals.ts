/**
 * WHAT A SHARED PROJECT'S REFUSAL SAYS (S-6b, G-2, C9-12). Fetched with the shared projects' own code, the
 * only one that is ever refused; the provider says it (`change.text`).
 *
 * Precedent: `reference/patterns/a-limit-on-use.md`, and `roleLimits.ts` for what a role may not do.
 */
import { LIMITS_ON_USE } from '@katib/core/sharedProject/limits'
import type { ProjectRole } from '@katib/core/sharedProject/roles'
import { projectIdOf, projectLexiconOf, type DocumentSummary, type Project } from '@katib/core'
import type { ProjectType } from '@katib/packs'
import type { LiveRefusal, PagesLimit } from '@/shared/persistence/studioStorage'
import { OWN_COMMENTS_ONLY, roleLimit } from './roleLimits'

/** Why somebody who was given some of a project's pages may not change what is the project's (C9-12). */
const THEIR_PAGES_ONLY = 'You can change only the pages you see.'

/** The commands that make, order, name, send or remove what is the project's: a page more or less, a folder,
 *  a fact, the names and terms, the language, the hand-off. `on.` is a view and all that stands in it: Find in
 *  project and Catch up act on pages, and the others on what the project keeps. */
const THE_PROJECTS = /^(on\.(terms|type\.(?!find$|catch-up$))|file\.(addD|newF|sendP|publish|lang|delete)|document\.(useIn|set|bring)|edit\.(addToTerms|promoteS)|type\.(new|keep\.fact|project|document\.(folder|guest|idea|questions|move)|section\.(idea|episode)))/

/** Why a command is not for somebody with some pages (ADR 0259 point 10), or null; with none named, why
 *  nothing of the project's own is. The server's wall refuses the same ones (`mayChangeHere`). */
const why = (keeps: (materialId: string) => boolean) => (command?: string, materialId?: string): string | null =>
  command === undefined || THE_PROJECTS.test(command) || (materialId !== undefined && command === 'edit.removeMaterial' && keeps(materialId)) ? THEIR_PAGES_ONLY : null

/**
 * The type as they have it: the Brief and the order of the steps are never sent to them, a list with none
 * of its pages would stand empty, and the hand-off is the whole project's. So is what stands in Ads, a list
 * of no pages of its own: what each went out as and what came back of it, none of which they are sent.
 */
function type(whole: ProjectType, project: Project | null, documents: readonly DocumentSummary[]): ProjectType {
  const formats = new Set(documents.filter((page) => projectIdOf(page) === project?.id).map(({ formatId }) => formatId))
  const rootNodes = whole.rootNodes.filter((node) =>
    typeof node !== 'string'
      ? node.formatIds.some((id) => formats.has(id))
      : node === 'facts'
        ? (project?.facts ?? []).length > 0
        : node === 'terms'
          ? projectLexiconOf(project ?? {}).length > 0
          : node !== 'brief' && node !== 'sequence',
  )
  return { ...whole, rootNodes, handsOff: false, opensOn: rootNodes.some((node) => typeof node !== 'string' && node.view?.id === whole.opensOn) ? whole.opensOn : undefined }
}
/** `keeps`: is this material the project's own, and not one of their pages'? */
export const theirPages = (keeps: (materialId: string) => boolean): PagesLimit => Object.assign(why(keeps), { type })

/**
 * The one sentence for a change a shared project's server would not take (S-6b), or null
 * when nothing is said. What the person's role allows and their own comments only are greyed
 * on the control that asks (`shared/projectLimit.ts`); a change that still gets here, from a
 * control that forgot or from a role taken away while it was on its way, goes back with the
 * same sentence, never with no word (ADR 0236 §1.8).
 */
export function refusalText(reason: LiveRefusal, role: ProjectRole | null, somePages: boolean): string | null {
  switch (reason) {
    case 'gone':
      return "That section is gone, so it wasn't moved."
    case 'too-large':
      return 'That change is too large to save to the project.'
    // G-2: a new document at the owner's storage limit (`a-limit-on-use.md`), the number the
    // server counts.
    case 'storage-full':
      return `Your projects are over the ${LIMITS_ON_USE.storageGigabytes} GB limit.`
    case 'not-allowed':
      return roleLimit(role, 'edit') ?? (somePages ? THEIR_PAGES_ONLY : null)
    case 'others-comment':
      return OWN_COMMENTS_ONLY
    case 'stays-in-project':
      return null
  }
}
