/**
 * ONE NAME OR WORD IN MORE THAN ONE FORM, A ROW OF THE DESK'S FINDINGS (ADR 0257 VD-4). The row
 * says which, with how often each form is written; pressed, it opens: the forms as radios, the one
 * kept chosen, then the places written otherwise, each a line that goes to those words. A name on
 * the list has Change beside each place and Change all under them; a word on no list has neither
 * until it is added.
 *
 * Precedent: `reference/patterns/one-name-in-two-forms.md` (PerfectIt's "Abbreviations in Two
 * Forms"), with Google Docs' Change, Change all and Ignore.
 */
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { inForms, placesToChange, writeAsForm, type CheckFinding, type FormPlace, type LexiconEntry, type StudioDocument, type TermPlace, type WrittenForm } from '@katib/core'
import { Bidi, autoDir } from '@katib/ui'
import { placesChanged } from '@/shared/commandFacts'
import { FactsDot, namesIsolated } from '@/shared/FactsDot'
import { FailedLine } from '@/shared/NoticeToast'
import { CHOOSE_SPELLING, PlaceLine, SPELLING_VARIATIONS, hasForm, placeKey, useKeptForm, useSpellingVariations } from './spellingForms'
import { useWrites } from '@/shared/projectLimit'

export interface NameFormsProps {
  kind: string
  forms: readonly WrittenForm[]
  document: StudioDocument
  open: boolean
  onToggle: () => void
  onGoToPlace: (place: TermPlace) => void
  /** Change the document, or say why nothing changed; absent for a word on no list. */
  onChange?: (change: (document: StudioDocument) => StudioDocument) => string | null
  /** Bring a changed place into view. */
  onJump?: (sectionId: string) => void
  /** The row's answers, given the form kept. */
  answers: (kept: string) => ReactNode
}

export function NameForms({ kind, forms, document, open, onToggle, onGoToPlace, onChange, onJump, answers }: NameFormsProps) {
  const edits = useWrites()
  const [kept, keep] = useKeptForm(forms)
  const [why, setWhy] = useState<string | null>(null)
  const id = useId()
  // Opened, by a press or by the word just added to the list, it stands at the top of the panel.
  const row = useRef<HTMLLIElement>(null)
  useEffect(() => {
    if (open) row.current?.scrollIntoView({ block: 'start' })
  }, [open])
  const places = open ? placesToChange(document, forms, kept) : []
  const change = (at: readonly FormPlace[]) => setWhy(onChange?.((doc) => writeAsForm(doc, at, kept)) ?? null)
  return (
    <li ref={row} className="ed-findings-item">
      <button type="button" className="ed-findings-row ed-findings-row--forms" aria-expanded={open} aria-controls={open ? id : undefined} onClick={onToggle}>
        <span className="w-stamp w-stamp--accent ed-findings-kind">{kind}</span>
        <span className="w-value ed-findings-msg">{namesIsolated(inForms(forms))}</span>
        <span className="w-meta ed-findings-snippet">
          {forms.map((form, index) => (
            <span key={form.text}>
              {index > 0 ? <FactsDot /> : null}
              <Bidi>{form.text}</Bidi> {form.places.length}
            </span>
          ))}
        </span>
      </button>
      <span className="ed-findings-fix-slot" />
      <span className="ed-findings-actions">{answers(kept)}</span>
      {open ? (
        <div id={id} className="ed-forms">
          <fieldset className="ed-forms__choice">
            <legend className="w-label">{CHOOSE_SPELLING}</legend>
            {forms.map((form) => (
              <label key={form.text} className="w-value" {...edits.around}>
                <input type="radio" name={id} checked={form.text === kept} {...edits.tick(() => keep(form.text))} />
                <span>
                  <Bidi>{form.text}</Bidi> · {placesChanged(form.places.length)}
                </span>
              </label>
            ))}
          </fieldset>
          <ul className="ed-findings-list ed-forms__places">
            {places.map((place, index) => (
              // By its position, so the keyboard stays on Change as each place leaves the list.
              <li key={index}>
                <button type="button" className="ed-findings-row w-value ed-forms__place" {...autoDir(place.paragraph)} onClick={() => onGoToPlace(place)}>
                  <PlaceLine key={placeKey(place)} place={place} whole={false} />
                </button>
                {onChange ? (
                  <button
                    type="button"
                    className="ed-control"
                    aria-label={`Change to “${kept}”`}
                    {...edits.press(() => {
                      change([place])
                      onJump?.(place.sectionId)
                    })}
                  >
                    Change
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
          {onChange && places.length > 0 ? (
            <button type="button" className="ed-control ed-forms__all" aria-label={`Change all to “${kept}”`} {...edits.press(() => change(places))}>
              Change all
            </button>
          ) : null}
          <FailedLine why={why} className="ed-findings-unchanged" />
        </div>
      ) : null}
    </li>
  )
}

/** The pass over every word, asked for in the bar: a row per word, as a name's (ADR 0257 VD-4). */
export function SpellingVariations({
  names,
  findings,
  openForm,
  onToggle,
  answers,
}: {
  names: { document: StudioDocument; terms: readonly LexiconEntry[]; onGoToPlace: (place: TermPlace) => void }
  findings: CheckFinding[] | null
  openForm: string
  onToggle: (text: string, isOpen: boolean) => () => void
  answers: NameFormsProps['answers']
}) {
  const words = useSpellingVariations(true, names.document, names.terms, findings)
  if (words === null) return null
  return words.length === 0 ? (
    <p className="w-empty ed-findings-empty">Nothing flagged</p>
  ) : (
    <ul className="ed-findings-list" aria-label={SPELLING_VARIATIONS}>
      {words.map(({ key, forms }) => (
        <NameForms
          key={key}
          kind={SPELLING_VARIATIONS}
          forms={forms}
          document={names.document}
          open={hasForm(forms, openForm)}
          onToggle={onToggle(forms[0]?.text ?? '', hasForm(forms, openForm))}
          onGoToPlace={names.onGoToPlace}
          answers={answers}
        />
      ))}
    </ul>
  )
}
