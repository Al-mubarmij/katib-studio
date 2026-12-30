import { Suspense, lazy, useRef } from 'react'
import {
  addLexiconEntry,
  removeLexiconEntry,
  updateLexiconEntry,
  type LexiconEntry,
} from '@katib/core'
import type { ChangeEveryDocument, JobWideOutcome } from '@/features/session/StudioProvider'
import { fieldDir } from '@katib/ui'
import { HelpLink } from '@/shared/helpLink'
import { useWrites } from '@/shared/projectLimit'
import { useCompactShell } from '@/shared/useCompactShell'
import type { PhoneTermsSeam } from './PhoneTerms'
import { TermMerge, useTermActs } from './termActs'
import { NotRenamed, TermPage } from './TermPage'
import { TermRenameResult } from './TermRenameResult'
import type { OpenTerm, TermJob } from './termPlaces'

const PhoneTermPlaces = lazy(() => import('./PhoneTermPlaces').then((m) => ({ default: m.PhoneTermPlaces })))
const PhoneTerms = lazy(() => import('./PhoneTerms').then((m) => ({ default: m.PhoneTerms })))

/**
 * NAMES AND TERMS (ADR 0186) — the words this project spells its own way.
 *
 * A writer's own work carries words no dictionary knows: the people in it, the places, a
 * coined term, a product, a character, the spelling this particular piece has settled on
 * for a foreign name. The studio had nowhere to be told so, which cost twice — the Arabic
 * spelling check spoke about words that were never wrong, and the person who receives the
 * finished script received no list of them.
 *
 * THE FORM IS TRANSCRIBED, not composed, and from two places at once because the trade
 * keeps this list in two different ways.
 *
 *  · The SHAPE of the page is the checker's own: a standing list of every word added,
 *    each with a remove beside it, plus one control that adds a row. That is Word's
 *    Custom Dictionaries ▸ Edit Word List, Google Docs' personal-dictionary page and
 *    ProWritingAid's own — every product checked ships the same list-with-a-remove, and
 *    every one of them is reachable both from a flag in the text and from a page of its
 *    own, which is why this list has three ways in rather than one.
 *  · The CONTENT of a row is the editorial trade's: a copyeditor's style sheet keeps the
 *    word as decided AND the decision beside it, and a show's glossary handed to a
 *    translator keeps a line of background beside each name. So a row here is the word
 *    plus one plain line, where every checker's is a bare word with nowhere to say why.
 *
 * TWO FIELDS AND NO MORE. A termbase (TBX/ISO 30042) would add a status, a definition and
 * per-language equivalents; World Anvil would add twenty-five templates. Both are real,
 * both are richer, and both are built for someone whose whole job is the list. A row a
 * writer will not fill in ships empty, so everything past the word has to earn its typing
 * — and the two things that already have a home here do not get a second one: how to SAY
 * a name is the Pronunciation list (ADR 0073), and what must not be translated is the
 * translator's own mark (ADR 0100).
 *
 * The record belongs to the PROJECT, not to a document and not to the studio. One job's
 * names are not another's, which is the scope the trade itself keeps — a style sheet is
 * built for one book (or one series), a termbase is attached per project, a show's
 * glossary belongs to that show. The account-wide dictionary every checker ships instead
 * is the shape this deliberately refuses, and the research names its cost in the vendors'
 * own terms: a word taught while writing one thing stops being flagged while writing
 * every other thing, for ever, with nowhere to look at what was taught.
 *
 * THE ROW ALSO ACTS NOW (ADR 0225). Until this unit the list was read and never applied:
 * the writer could change a name here and every document in the job kept the old one. The
 * act on the row changes the word in every document of the job at once, and answers with
 * the places it changed.
 *
 * A ROW OPENS AS A PAGE (ADR 0257 VD-2). The cells stay fields; Open beside the word shows the
 * name's own page in the list's place, with its other spellings and every place the job writes
 * it (`TermPage.tsx`).
 *
 * TWO NAMES CAN BE ONE (ADR 0257 VD-3). A row whose word is already another entry's says so, with
 * Merge beside it, and its rename merges the two (`termActs.tsx`, the page's own acts).
 *
 * Precedent: research/writers-own-words-dictionaries-and-glossaries.md — §1 for the
 * list-with-a-remove page and the add-from-the-flag route, §2 for the style sheet's
 * word-plus-decision row and its scope of one work, §3 for the termbase richness this
 * refuses, §4 for the list travelling on to whoever receives the script. And for the act
 * on the row, research/copywriting-discovery-reviewers-eye-and-adjacent-trades.md F7: the
 * legal-drafting tools (Litera's Contract Companion, Definely, Spellbook, CrossCheck,
 * Contract Tools) that work a document against its own list of named terms, one of which
 * updates a term across several files at once, named for the failure it exists to stop —
 * one document's term drifting from its siblings. That entry records the CAPABILITY and
 * not the screen: no vendor's control is described in it, so nothing here is transcribed
 * from one. The list of places wears the form this studio already ships for a list of
 * places, the jumpable Findings row (`FindingsPanel.tsx`,
 * research/bottom-panels-across-studios.md).
 */
export interface TermsViewProps {
  entries: readonly LexiconEntry[]
  onEdit: (
    updater: (entries: readonly LexiconEntry[]) => readonly LexiconEntry[],
    coalesceKey?: string,
  ) => void
  /** Mint a row id the way every other record in this studio gets one. */
  mintId: () => string
  /**
   * Change this word everywhere in the job (ADR 0225), answering with one row per
   * document that changed and, when part or all of it could not be done, the sentence the
   * row says under itself (ADR 0237 C-4). Absent — a bare mount with no shell behind it —
   * no row offers the act, the rule every other action in this studio follows. `names`, given
   * where the rename also merges two names, changes the list in the same step of Undo; `exact`
   * is a change to one of the name's forms in place of the rename (ADR 0257 VD-4).
   */
  onRenameEverywhere?: (
    from: string,
    to: string,
    names?: (entries: readonly LexiconEntry[]) => readonly LexiconEntry[],
    exact?: ChangeEveryDocument,
  ) => Promise<JobWideOutcome>
  /** Open one of those documents. Absent, a row reports and does not travel. */
  onOpenDocument?: (id: string) => void
  /** The document the writer has open, which is the one Undo can still reach. */
  openDocumentId?: string
  /**
   * The name whose own page shows, held by the shell because the bar's Back reads it too.
   * Absent, no row offers Open.
   */
  open?: OpenTerm | null
  onOpen?: (open: OpenTerm | null) => void
  /** The job's documents, for a name's places. */
  job?: TermJob
  /** The phone's own screen (ADR 0247 P3F), the Brief's own seam. */
  phone?: PhoneTermsSeam
}

export function TermsView(props: TermsViewProps) {
  const compact = useCompactShell()
  if (compact && props.phone) {
    return (
      <Suspense fallback={null}>
        <PhoneTerms {...props} phone={props.phone} Places={PhoneTermPlaces} />
      </Suspense>
    )
  }
  return <DeskTermsView {...props} />
}

function DeskTermsView(props: TermsViewProps) {
  const edits = useWrites()
  const { entries, onEdit, mintId, onRenameEverywhere, onOpenDocument, openDocumentId, open, onOpen } = props
  const acts = useTermActs(props)

  /** The word just added, whose row may be out of sight: the caret goes there, and it comes into view. */
  const added = useRef<string | null>(null)

  const opened = entries.find((entry) => entry.id === open?.id)
  if (opened) return <TermPage {...props} key={opened.id} entry={opened} acts={acts} />

  return (
    <div className="tm-view">
      <header className="tm-head">
        <h1 className="w-page-title tm-head__title">Names and terms</h1>
        <p className="w-meta tm-head__meta">
          <HelpLink topic="names-and-terms" />
        </p>
      </header>

      <div className="tm-actions">
        <button
          type="button"
          className="ed-control tm-btn"
          {...edits.press(() => {
            const id = mintId()
            added.current = id
            onEdit((current) => addLexiconEntry(current, id))
          })}
        >
          Add a word
        </button>
      </div>

      {entries.length === 0 ? (
        <p className="w-empty tm-empty">
          Nothing here yet. Add a name or a term this project spells its own way, and it goes out
          with the script when you hand it off.
        </p>
      ) : (
        <ul className="tm-list">
          {entries.map((entry) => {
            const was = acts.was(entry)
            const now = entry.word.trim()
            return (
              <li className="tm-row" key={entry.id}>
                {/* `dir="auto"` on every field, never a language select: the letters
                    already say which way the word runs, and a writer working in both
                    languages types both into the same list. */}
                <input
                  ref={(field) => {
                    if (!field || added.current !== entry.id) return
                    added.current = null
                    field.focus()
                  }}
                  className="ed-input ed-input--well tm-input tm-input--word"
                  {...fieldDir(entry.word)}
                  value={entry.word}
                  placeholder="Word or name"
                  aria-label="Word or name"
                  {...edits.type((event) =>
                    onEdit(
                      (current) => updateLexiconEntry(current, entry.id, { word: event.target.value }),
                      `lexicon:${entry.id}:word`,
                    ))}
                  onBlur={() => acts.commitWord(entry)}
                />
                {onOpen ? (
                  <button
                    type="button"
                    className="ed-control tm-btn"
                    aria-label={`Open ${now || 'this word'}`}
                    onClick={() => onOpen({ id: entry.id })}
                  >
                    Open
                  </button>
                ) : null}
                <input
                  className="ed-input ed-input--well tm-input"
                  {...fieldDir(entry.note ?? '')}
                  value={entry.note ?? ''}
                  placeholder="What it is (optional)"
                  aria-label="What it is"
                  {...edits.type((event) =>
                    onEdit(
                      (current) => updateLexiconEntry(current, entry.id, { note: event.target.value }),
                      `lexicon:${entry.id}:note`,
                    ))}
                />
                {onRenameEverywhere ? (
                  /* The accessible name carries the word this press acts on, the way the
                     Remove beside it does and the way `Move ${label} up` does in the
                     binder. It reads the visible label first, so someone driving the
                     studio by voice can say the words they can see (WCAG 2.5.3), and the
                     word follows after the colon — the shape the Findings row's own
                     "add this word" control already uses. */
                  <button
                    type="button"
                    className="ed-control tm-btn"
                    aria-label={`Rename in every document: ${now || was || 'this word'}`}
                    {...edits.press(() => acts.rename(entry), !acts.canRename(entry))}
                  >
                    Rename in every document
                  </button>
                ) : null}
                <button
                  type="button"
                  className="ed-control tm-btn tm-btn--quiet"
                  aria-label={`Remove ${entry.word || 'this word'}`}
                  {...edits.press(() => onEdit((current) => removeLexiconEntry(current, entry.id)))}
                >
                  Remove
                </button>
                <TermMerge says={acts.offerInList(entry)} name={now || was || 'this word'} onMerge={() => acts.merge(entry)} />
                <TermRenameResult
                  outcome={acts.outcome(entry)}
                  onOpenDocument={onOpenDocument}
                  openDocumentId={openDocumentId}
                />
                {props.job?.acts && acts.outcome(entry) && acts.renames(entry) ? (
                  <Suspense fallback={null}>
                    <NotRenamed entry={entry} acts={acts} goTo={props.job.acts} />
                  </Suspense>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
