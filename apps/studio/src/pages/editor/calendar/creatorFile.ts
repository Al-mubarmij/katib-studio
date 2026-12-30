/**
 * A CREATOR'S OWN PAGE IN THE FOLDER (ADR 0258 point 19; job 33), as a page and in Word, for each creator the
 * campaign has. It is the page they are sent (`postsToApprove.ts`), with nothing to press: what to say and
 * not to say, and the posts that go out on their account.
 *
 * Drawn from `reference/social-media-in-the-campaign-2026-12-26.md`, part c.
 */
import { manuscriptBlocks, withDeliveryTitles, writtenSections, type ManuscriptBlock, type Project, type PublishLanguage, type PublishMade, type StudioDocument } from '@katib/core'
import { approvalSheetHtml, type ApprovalText, type ApprovalThing } from '@katib/core/approvalSheet'
import { directionOfText } from '@katib/core/passageLanguage'
import { formatFor } from '@katib/packs'
import { CREATOR_ROLES } from '@katib/packs/posts'
import type { useStudio } from '@/features/session/StudioProvider'
import { picturesToSend } from '../pictures/toSend'
import { asItGoesOut } from './asPasted'
import { isCreatorPage } from './creators'
import { placedOn } from './postPictures'
import { postsOf, sheetToApprove } from './postsToApprove'

const FILES = ['publish.campaign.creator-html', 'publish.campaign.creator-docx'] as const

/** One post as a script's own blocks: its name, when and where, and each part of its words. */
function blocksOf({ title, when, place, look }: ApprovalThing, dir: 'ltr' | 'rtl'): ManuscriptBlock[] {
  const line = (kind: ManuscriptBlock['kind'], text: string): ManuscriptBlock[] =>
    text ? [{ kind, text, runs: [{ text, marks: [] }], rtl: (directionOfText(text) ?? dir) === 'rtl' }] : []
  const words = ({ name = '', text }: ApprovalText) => [...line('cue', name), ...text.split(/\n+/).flatMap((one) => line('paragraph', one))]
  return [
    ...line('section-title', title),
    ...line('cue', [when, place].filter(Boolean).join(' · ')),
    ...look.flatMap((one) => {
      if ('picture' in one) return []
      if ('texts' in one) return one.texts.flatMap(words)
      if ('rows' in one) return one.rows.flatMap(({ head, parts }) => [...line('cue', head), ...parts.flatMap(words)])
      return one.plates.flatMap(({ on, shows }) => [...on, ...shows].flatMap(words))
    }),
  ]
}

/** What must be seen stands out in Word too. */
const withSeen = (page: StudioDocument): StudioDocument => ({
  ...page,
  sections: writtenSections(page).map((section) => (section.role === CREATOR_ROLES.seen ? { ...section, marks: [...(section.marks ?? []), { kind: 'bold', start: 0, end: section.body.length }] } : section)),
})

/** Both files of every creator's page, or why the page that is open has none. */
export async function creatorPages(seam: ReturnType<typeof useStudio>['materialSeam'], job: readonly StudioDocument[], open: StudioDocument, project: Pick<Project, 'id' | 'title' | 'metadata'> | null, language: PublishLanguage): Promise<Record<string, Omit<PublishMade, 'of'>>> {
  const made: Record<string, Omit<PublishMade, 'of'>> = {}
  if (!isCreatorPage(open)) made[open.id] = { files: {}, why: { [FILES[0]]: 'This is not a creator’s page.' } }
  for (const page of job.filter(isCreatorPage)) {
    const posts = postsOf(page.id, job)
    if (!project || (posts.length === 0 && writtenSections(page).length === 0)) {
      made[page.id] = { files: {}, why: { [FILES[0]]: 'Nothing written yet.' } }
      continue
    }
    const pictures = (await picturesToSend(seam, posts.flatMap(({ document }) => placedOn(document)), 'small', 'file')).of
    const { sheet } = sheetToApprove(posts, project, language, undefined, posts.map((_, index) => String(index + 1)), { job, creator: page, pictures })
    const { blocksDocxBytes } = await import('@/shared/exportDocx')
    const blocks = [...manuscriptBlocks(withSeen(withDeliveryTitles(asItGoesOut(page, project), formatFor(page.formatId), language))), ...sheet.things.flatMap((thing) => blocksOf(thing, language.dir))]
    made[page.id] = { files: { [FILES[0]]: approvalSheetHtml(sheet), [FILES[1]]: await blocksDocxBytes(page.title.trim() || project.title, blocks) } }
  }
  return made
}
