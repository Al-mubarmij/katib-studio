/**
 * THE SHEET SOMEBODY POSTS FROM, out of a campaign's posts (ADR 0258 point 14; jobs 28 and 69): the file in
 * the folder and the page behind a link are both made here. How it reads is `core/postingSheet.ts`'s to
 * say, and which parts of which kind are pasted is the pack's (`packs/postingSheet.ts`).
 *
 * Each text is the one Copy caption gives (`core/postText.ts`). A post with no day is not on it, and one
 * that may not go out yet carries its name, its hour and its stage alone.
 *
 * Drawn from `reference/social-media-in-the-campaign-2026-12-26/07-the-sheet-to-post-from.png`.
 */
import type { Project, PublishLanguage, StudioDocument } from '@katib/core'
import { stageOf } from '@katib/core/episodes'
import { zoneHere, zoneName, type PostingSheet, type SheetPost } from '@katib/core/postingSheet'
import { dayOf, dayWordsIn, hourOf, inOrder, isPinned, makesOf, timeZoneOf } from '@katib/core/posts'
import { isFilmed, POST_STAGES } from '@katib/packs/posts'
import { MAY_GO_OUT, PASTED, PICTURE_ROLE, STAGES_AR } from '@katib/packs/postingSheet'
import { asItGoesOut, postText } from './asPasted'
import { postSaid } from './postSaid'
import { sheetNumerals } from './sheetWords'

const WORDS = {
  en: {
    picture: (name: string, by: string) => (name ? `Picture: ${name}${by && `, by ${by}`}` : by && `Picture by ${by}`),
    film: (by: string) => by && `Film by ${by}`,
  },
  ar: {
    picture: (name: string, by: string) => (name ? `الصورة: ${name}${by && `، من ${by}`}` : by && `الصورة من ${by}`),
    film: (by: string) => by && `الفيلم من ${by}`,
  },
}

const rankOf = (role: string | undefined) => PASTED.findIndex((roles) => role !== undefined && roles.includes(role))

/** `platforms` are the accounts chosen; none given is every one. */
export function postingSheetOf(posts: readonly StudioDocument[], project: Pick<Project, 'id' | 'title' | 'metadata'> | null, language: PublishLanguage, platforms?: ReadonlySet<string>): PostingSheet {
  const arabic = language.dir === 'rtl'
  const words = arabic ? WORDS.ar : WORDS.en
  const numerals = sheetNumerals(project, arabic)
  const zone = timeZoneOf(project) ?? zoneHere()

  const sheetPost = (written: StudioDocument): SheetPost[] => {
    const day = dayOf(written)
    const doc = asItGoesOut(written, project)
    const post = postSaid(doc, project, arabic)
    if (!post || !day || (platforms && !platforms.has(post.platform.id))) return []

    const stage = stageOf(doc, POST_STAGES)
    const state = stage.out ? 'published' : MAY_GO_OUT.includes(stage.id) ? 'ready' : 'held'
    const pasted = doc.sections.flatMap((section, at) => (rankOf(section.role) < 0 ? [] : [{ section, at, text: postText(doc, section) }])).filter(({ text }) => text !== '')
    pasted.sort((a, b) => rankOf(a.section.role) - rankOf(b.section.role) || a.at - b.at)
    const picture = doc.sections.find(({ role }) => role === PICTURE_ROLE)?.body.trim().split('\n')[0]?.trim() ?? ''
    const by = makesOf(doc).trim()
    return [
      {
        on: doc.id,
        day,
        hour: hourOf(doc),
        title: doc.title.trim() || post.said,
        place: post.place,
        pinned: isPinned(doc),
        made: isFilmed(doc.formatId) ? words.film(by) : words.picture(picture, by),
        state,
        stage: (arabic && STAGES_AR[stage.id]) || stage.label,
        texts: state === 'held' ? [] : pasted.map(({ section: { id, role }, at, text }) => ({ id, name: post.numbered(at, rankOf(role) === 1) ?? post.labelOf(role), text })),
      },
    ]
  }

  return {
    id: project?.id ?? '',
    project: project?.title.trim() ?? '',
    zone: { id: zone, name: zoneName(zone, arabic) },
    posts: inOrder(posts).flatMap(sheetPost),
    language,
    numerals,
    days: dayWordsIn(language.code, project),
  }
}
