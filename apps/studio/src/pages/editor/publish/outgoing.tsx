/**
 * HOW DIGITS AND DATES GO OUT, SET IN HAND OFF (ADR 0257 VD-19): Numerals and Dates, beside the
 * delivery language, on the desk and on a phone. They are the project's, so the prompter, Preview,
 * the captions and File ▸ Export show the same (`@katib/core/shownNumerals`).
 *
 * Precedent: Word's Numeral option (Arabic, Hindi, Context, System) and the Hijri calendar of its
 * dates, in the select this view's Delivery language already is.
 */
import { useEffect, useId, useMemo, useState } from 'react'
import { inShownNumerals, inItsVariety, outgoingOf, withOutgoing, type Outgoing, type PublishLanguage, type StudioDocument } from '@katib/core'
import { publishLanguageFor, type OutgoingOption } from '@katib/packs'
import { Bidi } from '@katib/ui'
import { Tooltip } from '@/shared/Tooltip'
import type { prepPageOf } from '../brief/prepFile'
import type { PublishViewProps } from './PublishView'

export interface OutgoingSetting {
  field: keyof Outgoing
  label: string
  options: readonly OutgoingOption[]
  value: string
  choose: (value: string) => void
}

/** What both Hand off screens make the folder from, and the two settings they draw. */
export function useOutgoing({ project, onChangeProject, deliverablesProfile, scriptVariety }: Pick<PublishViewProps, 'project' | 'onChangeProject' | 'deliverablesProfile' | 'scriptVariety'>, languageCode: string) {
  const { numerals, calendar } = outgoingOf(project)
  const language = useMemo<PublishLanguage>(() => ({ ...publishLanguageFor(languageCode), ...(calendar && { calendar }) }), [languageCode, calendar])
  /** A document as the folder has it, and as typed where that is another. */
  const written = useMemo(
    () => (doc: StudioDocument) => {
      const typed = inItsVariety(doc, scriptVariety)
      return { document: inShownNumerals(typed, numerals), ...(numerals && { typed }) }
    },
    [scriptVariety, numerals],
  )
  /** A title as the folder's first page has it. */
  const shownTitle = numerals ? (title: string, of: StudioDocument) => inShownNumerals({ ...of, title }, numerals).title : undefined
  const setting = (field: keyof Outgoing, label: string, options: readonly OutgoingOption[] = []): OutgoingSetting => ({
    field,
    label,
    options,
    value: { numerals, calendar }[field] ?? '',
    choose: (value) => onChangeProject?.((now) => withOutgoing(now, field, value)),
  })
  const settings = deliverablesProfile ? [setting('numerals', 'Numerals', deliverablesProfile.scriptNumerals), setting('calendar', 'Dates', deliverablesProfile.calendars)] : []
  return { language, written, shownTitle, settings }
}

/** The folder's file name. An Arabic title would turn the date after it round (24-12-2026.zip), so
 *  the date and the ending stand on their own, left to right and on one line. */
export function ArchiveName({ name }: { name: string }) {
  const tail = /[\d-]*\.\w+$/.exec(name)?.index ?? name.length
  return (
    <Bidi text={name}>
      {name.slice(0, tail)}
      <bdi dir="ltr" style={{ whiteSpace: 'nowrap' }}>
        {name.slice(tail)}
      </bdi>
    </Bidi>
  )
}

/** The project's prep sheet as the folder has it (VD-20), from every document that has been read.
 *  What makes it is fetched here, so the rest of the folder does not carry it (ADR 0129). */
export function useHandedPrepSheet(
  { briefProfile, brief, ownWords, project, projectDocuments }: Pick<PublishViewProps, 'briefProfile' | 'brief' | 'ownWords' | 'project' | 'projectDocuments'>,
  documentOf: (id: string) => StudioDocument | null,
  languageCode: string,
): string | undefined {
  const [make, setMake] = useState<{ prepPageOf: typeof prepPageOf }>()
  const wanted = briefProfile?.prepSheet !== undefined
  useEffect(() => {
    if (wanted) void import('../brief/prepFile').then(setMake, () => undefined)
  }, [wanted])
  return useMemo(() => {
    if (!make || !briefProfile) return undefined
    const documents = projectDocuments.flatMap(({ id }) => documentOf(id) ?? []).map((document) => ({ document, title: document.title }))
    return make.prepPageOf({ profile: briefProfile, brief, documents, names: ownWords, project }, languageCode)
  }, [make, briefProfile, brief, ownWords, project, projectDocuments, documentOf, languageCode])
}

/** The keys that open a select or pick in it. */
const PICKS = /^(.|Enter|F4|Arrow\w+|Home|End|Page\w+)$/

/** One of them on the desk. For someone who may not change the project it stands greyed, its list
 *  kept shut, and says why (ADR 0236 §1.8). */
export function OutgoingSelect({ setting: { label, options, value, choose }, limit }: { setting: OutgoingSetting; limit: string | null }) {
  const why = useId()
  return (
    <label className="pb-head__lang">
      <span className="w-label">{label}</span>
      <Tooltip label={limit ?? undefined}>
        <select
          className="ed-input pb-head__lang-select"
          value={value}
          onChange={(event) => limit ?? choose(event.target.value)}
          {...(limit !== null && {
            'aria-disabled': true,
            'aria-describedby': why,
            onMouseDown: (event) => {
              event.preventDefault()
              event.currentTarget.focus()
            },
            onKeyDown: (event) => {
              if (PICKS.test(event.key) && !event.metaKey && !event.ctrlKey) event.preventDefault()
            },
          })}
        >
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
      </Tooltip>
      {limit !== null ? (
        <span id={why} hidden>
          {limit}
        </span>
      ) : null}
    </label>
  )
}
