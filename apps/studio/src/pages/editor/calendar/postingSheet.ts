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
import { toNumerals, type Project, type PublishLanguage, type StudioDocument } from '@katib/core'
import { stageOf } from '@katib/core/episodes'
import { zoneHere, zoneName, type PostingSheet, type SheetPost } from '@katib/core/postingSheet'
import { dayOf, dayWordsIn, hourOf, inOrder, isPinned, makesOf, timeZoneOf } from '@katib/core/posts'
import { formatFor } from '@katib/packs'
import { isFilmed, placeOf, POST_STAGES } from '@katib/packs/posts'
import { KINDS_SAID, MAY_GO_OUT, PASTED, PICTURE_ROLE, STAGES_AR } from '@katib/packs/postingSheet'
import { asItGoesOut, postText } from './asPasted'
import { countedInArabic, sheetNumerals } from './sheetWords'

const WORDS = {
  en: {
    of: (kind: string, count: string) => `${kind} of ${count}`,
    each: (one: string, at: string, all: string) => `${one} ${at} of ${all}`,
    picture: (name: string, by: string) => (name ? `Picture: ${name}${by && `, by ${by}`}` : by && `Picture by ${by}`),
    film: (by: string) => by && `Film by ${by}`,
    comma: ', ',
  },
  ar: {
    of: (kind: string, count: string) => `${kind} من ${count}`,
    each: (one: string, at: string, all: string) => `${one} ${at} من ${all}`,
    picture: (name: string, by: string) => (name ? `الصورة: ${name}${by && `، من ${by}`}` : by && `الصورة من ${by}`),
    film: (by: string) => by && `الفيلم من ${by}`,
    comma: '، ',
  },
}

const rankOf = (role: string | undefined) => PASTED.findIndex((roles) => role !== undefined && roles.includes(role))

/** `platforms` are the accounts chosen; none given is every one. */
export function postingSheetOf(posts: readonly StudioDocument[], project: Pick<Project, 'id' | 'title' | 'metadata'> | null, language: PublishLanguage, platforms?: ReadonlySet<string>): PostingSheet {
  const arabic = language.dir === 'rtl'
  const words = arabic ? WORDS.ar : WORDS.en
  const numerals = sheetNumerals(project, arabic)
  const shown = (count: number) => toNumerals(String(count), numerals)
  const zone = timeZoneOf(project) ?? zoneHere()

  const sheetPost = (written: StudioDocument): SheetPost[] => {
    const place = placeOf(written.formatId)
    const day = dayOf(written)
    if (!place || !day || (platforms && !platforms.has(place.platform.id))) return []
    const doc = asItGoesOut(written, project)
    const { en, ar, of } = KINDS_SAID[place.formatId] ?? { en: place.kind, ar: place.kind }
    const kind = arabic ? ar : en
    const many = of ? doc.sections.filter(({ role, body }) => role !== undefined && of.roles.includes(role) && body.trim()).length : 0
    const counted = of && many > 0 ? (arabic ? countedInArabic(many, shown(many), of.ar) : `${shown(many)} ${of.en[many === 1 ? 0 : 1]}`) : ''
    const said = !counted ? kind : of!.alone ? counted : words.of(kind, counted)

    const stage = stageOf(doc, POST_STAGES)
    const state = stage.out ? 'published' : MAY_GO_OUT.includes(stage.id) ? 'ready' : 'held'
    const slots = formatFor(doc.formatId)?.structureTemplate ?? []
    const pasted = doc.sections.flatMap((section, at) => (rankOf(section.role) < 0 ? [] : [{ section, at, text: postText(doc, section) }])).filter(({ text }) => text !== '')
    pasted.sort((a, b) => rankOf(a.section.role) - rankOf(b.section.role) || a.at - b.at)
    /** Which one of the many a part belongs to: its own number, or its row's. */
    const numbered = (role: string, at: number) => {
      if (!of) return null
      const own = of.roles.includes(role)
      if (!own && rankOf(role) !== 1) return null
      const before = doc.sections.slice(0, at + 1).filter((part) => part.role !== undefined && of.roles.includes(part.role) && (!own || part.body.trim())).length
      const one = arabic ? of.one.ar : of.one.en
      return own ? words.each(one, shown(before), shown(many)) : `${one} ${shown(before)}${words.comma}${labelOf(role)}`
    }
    const labelOf = (role: string) => {
      const slot = slots.find((one) => one.role === role)
      return (arabic ? slot?.labels?.ar : slot?.label) ?? slot?.label ?? ''
    }
    const picture = doc.sections.find(({ role }) => role === PICTURE_ROLE)?.body.trim().split('\n')[0]?.trim() ?? ''
    const by = makesOf(doc).trim()
    return [
      {
        on: doc.id,
        day,
        hour: hourOf(doc),
        title: doc.title.trim() || said,
        place: `${place.platform.label}${words.comma}${said}`,
        pinned: isPinned(doc),
        made: isFilmed(doc.formatId) ? words.film(by) : words.picture(picture, by),
        state,
        stage: (arabic && STAGES_AR[stage.id]) || stage.label,
        texts: state === 'held' ? [] : pasted.map(({ section: { id, role }, at, text }) => ({ id, name: numbered(role!, at) ?? labelOf(role!), text })),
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
