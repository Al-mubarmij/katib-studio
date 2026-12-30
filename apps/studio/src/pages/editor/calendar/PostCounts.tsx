/**
 * COUNTS (ADR 0258): each part of the open post against what its platform publishes, in the unit the
 * platform counts in, and the button that copies the caption in one piece. A thread's posts have their
 * room in the Section card already, so there it is the button alone, for the post that is selected.
 * Reading and copying are open to everybody who can open the post.
 *
 * Precedent: `reference/patterns/a-post-as-the-feed-draws-it.md`, in the Inspector's own rows, and on a
 * phone those of `reference/patterns/rows-and-lists-on-a-phone.md`.
 */
import { capCount, capSentence, handoffNoteOf, meaningOf, setPartNote, type CapCount, type LengthCap, type Section, type SectionSlot } from '@katib/core'
import { hashtagsIn, mentionsIn } from '@katib/core/postText'
import { chromeCount } from '@katib/core'
import { lengthSaid, tableLength, tableOf, tableRows } from '@katib/core/tableRows'
import { placeOf } from '@katib/packs/posts'
import { errorNotice, infoNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { FactRow, PhoneField } from '@/shared/phone/controls'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { fieldDir } from '@katib/ui'
import { useWrites } from '@/shared/projectLimit'
import type { TypeRowProps } from '../typeParts'
import { Row } from '../typeViews/facts'
import { secondsShown } from './filmRows'
import { asItGoesOut, postText, xCount } from './asPasted'

/** "290 of 2,200 characters", or what is over in the words every count over says it in. */
const against = (count: CapCount, unit = ''): string => (count.over ? capSentence(count) : `${chromeCount(count.used)} of ${chromeCount(count.max)}${unit}`)
const many = (used: number, cap: LengthCap): string => (used > cap.max ? `${chromeCount(used - cap.max)} too many of ${chromeCount(cap.max)}` : `${chromeCount(used)} of ${chromeCount(cap.max)}`)

type Copied = 'Caption' | 'Post' | 'Bio'
/** Copies a post's words and says how it went, as every Copy does (`notices-that-pass.md`). */
function useCopy() {
  const { showNotice } = useStudio()
  return async (text: string, what: Copied) => {
    try {
      await navigator.clipboard.writeText(text)
      showNotice(infoNotice(`${what} copied.`))
    } catch {
      // Refused, or absent on a page with no secure address.
      showNotice(errorNotice(`The ${what.toLowerCase()} could not be copied.`))
    }
  }
}

export function CopyButton({ text, what, push }: { text: string; what: Copied; push: TypeRowProps['push'] }) {
  const copy = useCopy()
  const label = `Copy ${what.toLowerCase()}`
  if (!text) return null
  return push ? (
    <ListRow title={label} tone="act" onPress={() => void copy(text, what)} />
  ) : (
    <button type="button" className="ed-control cal-copy" onClick={() => void copy(text, what)}>
      {label}
    </button>
  )
}

export function PostCounts({ document, format, tempo, push }: TypeRowProps) {
  const { activeProject } = useStudio()
  const counts = placeOf(format.id)?.platform.counts
  const out = asItGoesOut(document, activeProject)
  const parts = format.structureTemplate.flatMap((slot) => {
    const cap = counts?.parts[slot.role]
    const section = cap && !slot.cap && out.sections.find(({ role }) => role === slot.role)
    return section ? [{ role: slot.role, label: slot.label, cap, text: postText(out, section) }] : []
  })
  const rows = format.structureTemplate.flatMap(({ role, rows: named }) => {
    const cap = named && counts?.many?.[role]
    const used = out.sections.filter((section) => section.role === role).length
    return cap && used > 0 ? [{ label: named.many, value: many(used, cap) }] : []
  })
  // A film's card is its own, by the name its platform has for it: how long it is, and what is said of it.
  const timed = tableOf(format)?.rows.across.times
  const length = timed && tableLength(tableRows(document, format, tempo))
  if (length)
    rows.push(
      ...[
        { label: 'Length', value: lengthSaid(length) },
        { label: 'Said aloud', value: length.words > 0 ? secondsShown(length.words, true) : '' },
      ].filter(({ value }) => value),
    )
  const heading = (timed && placeOf(format.id)?.kind) || 'Counts'
  if (parts.length + rows.length === 0) return null
  const words = parts.find(({ role }) => role === 'caption' || role === 'words')
  const tags = words && counts ? ([['Hashtags', hashtagsIn(words.text).length, counts.hashtags], ['Mentions', mentionsIn(words.text).length, counts.mentions]] as const) : []
  rows.push(...parts.flatMap(({ role, label, cap, text }) => [
    { label, value: against(capCount(text, cap, xCount), ' characters') },
    ...(role === words?.role ? tags.flatMap(([tag, used, most]) => (used > 0 && most ? [{ label: tag, value: many(used, most) }] : [])) : []),
  ]))
  const copy = words && <CopyButton text={words.text} what={words.role === 'words' ? 'Post' : 'Caption'} push={push} />
  if (push)
    return (
      <ListGroup heading={heading}>
        {rows.map((row) => (
          <FactRow key={row.label} {...row} />
        ))}
        {copy}
      </ListGroup>
    )
  return (
    <section className="ed-insp-card" aria-label={heading}>
      <h3 className="w-card-title ed-insp-card-title">{heading}</h3>
      {rows.map(({ label, value }) => (
        <Row key={label} label={label}>
          <span className="w-value ed-insp-val">{value}</span>
        </Row>
      ))}
      {copy}
    </section>
  )
}

/** Copy post, for the post of a thread that is selected. */
export function CopyPostRow({ document, section, push }: TypeRowProps & { section: Section }) {
  const { activeProject } = useStudio()
  const out = asItGoesOut(document, activeProject)
  const post = out.sections.find(({ id }) => id === section.id)
  return <CopyButton text={post ? postText(out, post) : ''} what="Post" push={push} />
}

/** What a person who lays the words out is told of them: what they mean, for one who cannot read them,
 *  and the notes. Both go on the sheet they are sent (`core/slideSheet.ts`). */
export function LayoutCard({ document, section, push, words: { card, label } }: TypeRowProps & { section: Section; words: NonNullable<SectionSlot['meaning']> }) {
  const { changeDocument, setHandoffNote } = useStudio()
  const edits = useWrites()
  const fields = [
    { name: label, value: meaningOf(section), keep: (text: string) => void changeDocument(document.id, (doc) => setPartNote(doc, section.id, 'meaning', text), `meaning:${section.id}`) },
    { name: 'Notes', value: handoffNoteOf(section), keep: (text: string) => setHandoffNote(section.id, text) },
  ]
  if (push)
    return (
      <section className="phone-group phone-properties__note">
        <h2 className="phone-group__heading">{card}</h2>
        {fields.map(({ name, value, keep }) => (
          <PhoneField key={name} label={name} multiline value={value} onChange={keep} />
        ))}
      </section>
    )
  return (
    <section className="ed-insp-card" aria-label={card}>
      <h3 className="w-card-title ed-insp-card-title">{card}</h3>
      {fields.map(({ name, value, keep }) => (
        <label key={name} className="cal-told">
          <span className="w-label">{name}</span>
          <textarea className="ed-input ed-insp-note-input" rows={2} value={value} {...fieldDir(value)} {...edits.type((event) => keep(event.target.value))} />
        </label>
      ))}
    </section>
  )
}
