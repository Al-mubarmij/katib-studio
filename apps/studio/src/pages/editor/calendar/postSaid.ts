/** How a post is called on a page a campaign sends (ADR 0258 points 3 and 14): where it goes and what kind it
 *  is, "X, thread of 6 posts", and what each of its parts is called there. What a kind is called is the
 *  pack's (`packs/postingSheet.ts`). `doc` is the post as it goes out (`asItGoesOut`). */
import { listComma } from '@katib/core/listComma'
import { toNumerals, type Project, type StudioDocument } from '@katib/core'
import { formatFor } from '@katib/packs'
import { placeOf } from '@katib/packs/posts'
import { KINDS_SAID } from '@katib/packs/postingSheet'
import { countedInArabic, sheetNumerals } from './sheetWords'

const WORDS = {
  en: { of: (kind: string, count: string) => `${kind} of ${count}`, each: (one: string, at: string, all: string) => `${one} ${at} of ${all}`, comma: ', ' },
  ar: { of: (kind: string, count: string) => `${kind} من ${count}`, each: (one: string, at: string, all: string) => `${one} ${at} من ${all}`, comma: /* @__PURE__ */ listComma('ar') },
}

export function postSaid(doc: StudioDocument, project: Pick<Project, 'metadata'> | null, arabic: boolean) {
  const place = placeOf(doc.formatId)
  if (!place) return null
  const words = arabic ? WORDS.ar : WORDS.en
  const numerals = sheetNumerals(project, arabic)
  const shown = (count: number) => toNumerals(String(count), numerals)
  const { en, ar, of } = KINDS_SAID[place.formatId] ?? { en: place.kind, ar: place.kind }
  const kind = arabic ? ar : en
  const isOne = (role: string | undefined) => of !== undefined && role !== undefined && of.roles.includes(role)
  const many = doc.sections.filter(({ role, body }) => isOne(role) && body.trim()).length
  const counted = of && many > 0 ? (arabic ? countedInArabic(many, shown(many), of.ar) : `${shown(many)} ${of.en[many === 1 ? 0 : 1]}`) : ''
  const said = !counted ? kind : of!.alone ? counted : words.of(kind, counted)
  const slots = formatFor(doc.formatId)?.structureTemplate ?? []
  const labelOf = (role: string | undefined): string => {
    const slot = slots.find((one) => one.role === role)
    return (arabic ? slot?.labels?.ar : slot?.label) ?? slot?.label ?? ''
  }
  return {
    platform: place.platform,
    said,
    /** "X, thread of 6 posts". */
    place: `${place.platform.label}${words.comma}${said}`,
    labelOf,
    /** Which of the many a part is, or, `inIts`, which one it belongs to: "Post 2 of 6", "Story 1, To tap". */
    numbered: (at: number, inIts: boolean): string | null => {
      const { role } = doc.sections[at]!
      const own = isOne(role)
      if (!of || (!own && !inIts)) return null
      const before = doc.sections.slice(0, at + 1).filter((part) => isOne(part.role) && (!own || part.body.trim())).length
      const one = arabic ? of.one.ar : of.one.en
      return own ? words.each(one, shown(before), shown(many)) : `${one} ${shown(before)}${words.comma}${labelOf(role)}`
    },
  }
}
