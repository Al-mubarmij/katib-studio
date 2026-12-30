/**
 * EXACT QUOTES (ADR 0257 VD-5), what every surface that shows one holds of it: the check, the page's
 * words against the source's, and the acts on a quote. The desk's Findings and Inspector draw them
 * here; a phone's Review writing and Properties, and a quote card, take the parts they need. What a
 * quote is, and what its acts do to the document, is core's (`exactQuotes.ts`).
 *
 * Precedent: `reference/patterns/an-exact-quote-against-its-source.md` (Lexis' Check Quotes and
 * Thomson Reuters' QuoteRight in Word). The words struck and added are drawn as Compare versions
 * draws them (`VersionLens.tsx`).
 *
 * Fetched when the checks run over a document with an exact quote, when a passage is put in from a
 * material, or with the first link looked at; never at the start (ADR 0129).
 */
import { Fragment, useState, type ComponentProps } from 'react'
import { QUOTE_CHANGED, changedOnCard, compareQuote, findChangedQuotes, findingsOutsideQuotes, markQuoteEdited, readQuote, restoreQuote, setExactQuote, type CheckFinding, type Format, type MaterialPassageLink, type QuoteReading, type ScreenNote, type Section, type StudioDocument } from '@katib/core'
import { autoDir, quotesApart, Words } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { useWrites } from '@/shared/projectLimit'
import { FailedLine } from '@/shared/NoticeToast'
import { useFetched } from './useFetched'

export { insertPassageIntoSection, markQuoteEdited, readQuote, restoreQuote, setExactQuote } from '@katib/core'

/** What the checks found with the document's quotes read: less what a quote is not asked, and with
 *  the ones that changed where the format declares the check (`Format.checkIds`, ADR 0191). */
export const checkQuotes = (document: StudioDocument, format: Format | undefined, found: readonly CheckFinding[]): CheckFinding[] => [
  ...(format?.checkIds?.includes('quote') ? findChangedQuotes(document) : []),
  ...findingsOutsideQuotes(document, found),
]

/**
 * Where a source's words go: where they were dropped, over the words selected, at the caret, or at the
 * end of the section chosen. Words selected are replaced only where the writer can see them: from a
 * view that hides the writing (a material's own page, at a desk or on a phone) the words go after the
 * selection, and nothing out of sight is written over (ADR 0230 §3, ADR 0247 P2G).
 */
export function whereAPassageGoes(
  dropped: { sectionId: string; at: number } | undefined,
  writing: { read: () => { sectionId: string; start: number; end: number } | null; readCaret: () => { sectionId: string; position: number } | null } | null,
  chosen: Section | null,
  inSight: boolean,
): { sectionId: string; at: number; replaceTo?: number } | null {
  if (dropped) return dropped
  const selection = writing?.read()
  if (selection) return inSight ? { sectionId: selection.sectionId, at: selection.start, replaceTo: selection.end } : { sectionId: selection.sectionId, at: selection.end }
  const caret = writing?.readCaret()
  if (caret) return { sectionId: caret.sectionId, at: caret.position }
  return chosen && { sectionId: chosen.id, at: chosen.body.length }
}

export const EXACT_QUOTE = 'Exact quote'
export const RESTORE_WORDS = 'Restore the source’s words'
export const MARK_EDITED = 'Mark as edited'

/** About five words stand on each side of a change where a quote is not shown whole. */
const NEAR = 32
const start = (text: string) => (text.length > NEAR * 1.5 ? `${text.slice(0, text.lastIndexOf(' ', NEAR) + 1 || NEAR)}…` : text)
const end = (text: string) => (text.length > NEAR * 1.5 ? `…${text.slice(text.indexOf(' ', text.length - NEAR))}` : text)

/** The source's words against the page's: struck where only the source has them, underlined where
 *  only the page does. `whole` shows all of it; without it, the words around each change. */
export function QuoteCompare({ source, words, whole = false }: { source: string; words: string; whole?: boolean }) {
  const parts = compareQuote(source, words)
  return parts.map(({ kind, text }, index) => {
    if (kind === 'source') return <del key={index}>{text}</del>
    // A space between the two, or Arabic letters would join across them.
    if (kind === 'page') return <Fragment key={index}>{parts[index - 1]?.kind === 'source' && ' '}<ins>{text}</ins></Fragment>
    if (whole) return text
    if (index === 0) return end(text)
    if (index === parts.length - 1) return start(text)
    return text.length > NEAR * 3 ? start(text) + end(text) : text
  })
}

/** What a quote can be asked: its words back while its source has them, and to stay as it is. */
export function quoteActs(quote: QuoteReading | null | undefined): { label: string; act: (document: StudioDocument) => StudioDocument }[] {
  if (!quote || quote.state === 'kept') return []
  const { linkId, words } = quote
  return [
    ...(quote.origin === 'here' ? [{ label: RESTORE_WORDS, act: (doc: StudioDocument) => restoreQuote(doc, linkId, words) }] : []),
    ...(quote.state === 'changed' ? [{ label: MARK_EDITED, act: (doc: StudioDocument) => markQuoteEdited(doc, linkId, words) }] : []),
  ]
}

/** A quote that changed, a row of the desk's Findings: the row goes to its words, and under it
 *  stand what differs and the two answers. */
export function QuoteRow({ finding, kind, onGo, onChange }: { finding: CheckFinding; kind: string; onGo: () => void; onChange: (change: (document: StudioDocument) => StudioDocument) => string | null }) {
  const edits = useWrites()
  const [why, setWhy] = useState<string | null>(null)
  const { source, words } = finding.quote!
  return (
    <li className="ed-findings-item">
      <button type="button" className="ed-findings-row ed-findings-row--forms" onClick={onGo}>
        <span className="w-stamp w-stamp--accent ed-findings-kind">{kind}</span>
        <span className="w-value ed-findings-msg">{quotesApart(finding.message)}</span>
        <Words className="w-meta ed-findings-where">{finding.sectionTitle || 'Untitled section'}</Words>
      </button>
      <span className="ed-findings-fix-slot" />
      <span className="ed-findings-actions" />
      <div className="ed-forms">
        <Words className="w-value" text={words}><QuoteCompare source={source} words={words} /></Words>
        <span className="ed-forms__choice">
          {quoteActs(finding.quote).map(({ label, act }) => (
            <button key={label} type="button" className="ed-control" {...edits.press(() => setWhy(onChange(act)))}>
              {label}
            </button>
          ))}
        </span>
        <FailedLine why={why} className="ed-findings-unchanged" />
      </div>
    </li>
  )
}

/** Under a quote card's words, where they are no longer its source's. */
export function CardWords({ note, link, className }: { note: ScreenNote; link: MaterialPassageLink; className: string }) {
  const words = changedOnCard(note, link)
  return words === null ? null : (
    <div className={className}>
      {QUOTE_CHANGED}
      <div {...autoDir(words)}>
        <QuoteCompare source={link.material.quote} words={words} />
      </div>
    </div>
  )
}

/** The page's words of a source link, against the source's where they differ. */
export function LinkWords({ link }: { link: MaterialPassageLink }) {
  const { activeDocument } = useStudio()
  const quote = activeDocument && readQuote(activeDocument, link)
  return quote && quote.state !== 'kept' ? <QuoteCompare source={quote.source} words={quote.words} whole /> : link.manuscript.quote
}

/* ---- a quote's translations (VD-6), fetched with the first exact quote looked at ------- */

const loadTranslations = () => import('./quoteTranslationForm')
type Translations = Awaited<ReturnType<typeof loadTranslations>>

export function QuoteTranslations(props: ComponentProps<Translations['QuoteTranslations']>) {
  const translations = useFetched(props.link.exact === true, loadTranslations)
  return translations && <translations.QuoteTranslations {...props} />
}
export function CardTranslations(props: ComponentProps<Translations['CardTranslations']>) {
  const translations = useFetched(true, loadTranslations)
  return translations && <translations.CardTranslations {...props} />
}
export function HandoffTranslations(props: ComponentProps<Translations['HandoffTranslations']>) {
  const translations = useFetched(true, loadTranslations)
  return translations && <translations.HandoffTranslations {...props} />
}

/** What the Inspector does with a source link as a quote: the mark, the quote's acts, and its
 *  translations. */
export function LinkQuote({ link, subject }: { link: MaterialPassageLink; subject: string }) {
  const { activeDocument, applyDocumentOperation } = useStudio()
  const edits = useWrites()
  if (!activeDocument) return null
  return (
    <>
      <div className="ed-forms__choice">
        <label className="w-label" {...edits.around}>
          <input type="checkbox" checked={link.exact === true} aria-label={`${EXACT_QUOTE}: ${subject}`} {...edits.tick((event) => applyDocumentOperation((doc) => setExactQuote(doc, link.id, event.target.checked)))} />
          {EXACT_QUOTE}
        </label>
      </div>
      <div className="ed-comment-actions">
        {quoteActs(readQuote(activeDocument, link)).map(({ label, act }) => (
          <button key={label} type="button" aria-label={`${label}: ${subject}`} {...edits.press(() => applyDocumentOperation(act))}>
            {label}
          </button>
        ))}
      </div>
      <QuoteTranslations link={link} subject={subject} />
    </>
  )
}
