/**
 * REVIEW WRITING ON A PHONE (ADR 0247; the phone design's §6.13, mocks 25, 25b, 26, 27 and 27b):
 * the desk's Shelf as a panel sheet over the page, medium first. Its bar holds the segmented
 * control "Findings · Rhythm" and the close glyph "Hide shelf". More ▸ Review writing opens it at
 * Findings and runs the checks, as Tools ▸ Review writing does on the desk.
 *
 * FINDINGS: the desk's readout with Run or Run again trailing; a row per kind that has findings,
 * its count trailing, All first and Ignored last; the desk's two conditional notes as the list's
 * footer; then Find sections by role. A kind pushes its findings, a row each: the flagged words
 * in their line, the word in semibold, then the section's title.
 *
 * A FINDING AT THE PAGE'S FOOT (Docs for Android's spelling bar): a tap on a finding lowers the
 * sheet, marks the words on the page and shows the finding bar at the page's foot, in the bar on
 * the keyboard's place while the keyboard is up. Line 1 the kind and the words, and the close
 * glyph; line 2 the check's sentence; then the fix (when there is one), Ignore and More. After
 * an act the next finding of that kind comes; the close glyph, or the browser's Back, ends the
 * round and brings the sheet back.
 *
 * A NAME IN TWO FORMS (ADR 0257 VD-4) pushes a page: the forms and their counts, Change all,
 * Ignore, and the places written otherwise, whose round has the kept form as its fix. Spelling
 * variations is the pass over every word, its rows the same page with Add to Names and terms.
 *
 * RHYTHM: SENTENCES, a row per section with a bar per sentence; then each lane the format
 * declares, as a group of rows, a tap going to the section. Exposure stays one bar across the
 * width; Curves is a row per section, its bar and its percentage. The lanes' standing captions
 * and their second sentences are Help's.
 *
 * Every act is the desk's own, handed in by the page (`EditorPage`), one ⌘Z step as there. What
 * the lists hold and what they say is the desk's own model (`findingsModel.ts`,
 * `timelineCards.ts`, `rhythm.ts`), so a kind, a count or a lane is never worded twice.
 *
 * Its own module, fetched the first time a phone opens Review writing (ADR 0129's budget).
 *
 * Precedent: `reference/patterns/a-sheet-and-its-heights.md` (the Shelf's sheet), with
 * `reference/patterns/the-navigation-stack.md` for a page pushed inside it,
 * `reference/patterns/rows-and-lists-on-a-phone.md`, `reference/patterns/controls-on-a-phone.md`
 * (the segmented control), `reference/patterns/a-finding-at-the-pages-foot.md` (the bar) and
 * `reference/patterns/one-name-in-two-forms.md` (a name in two forms).
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import {
  dismissalKey,
  formatHeldSeconds,
  inForms,
  openingLikeness,
  placesToChange,
  writeAsForm,
  type CheckFinding,
  type DocTakes,
  type FindingDismissal,
  type FindingDismissalGrain,
  type FormPlace,
  type Format,
  type LexiconEntry,
  type MaterialPassageLink,
  type ScreenNote,
  type Section,
  type ShotListRow,
  type StudioDocument,
  type TermPlace,
  type TimelineLane,
  type WordForms,
  type WrittenForm,
} from '@katib/core'
import { Bidi, autoDir } from '@katib/ui'
import { type CanvasMatch } from '@/pages/editor/canvas/find'
import { ContextMenu } from '@/pages/editor/ContextMenu'
import {
  CHECK_LABELS,
  CONDITION_LABEL,
  categoryLabel,
  checkLabel,
  checksIn,
  detachedEnds,
  dismissalScope,
  ENGLISH_ONLY_NOTE,
  findingsReadout,
  IGNORED,
  PROMISES,
  roundFinding,
  SCREEN_NOTES,
  screenNoteKindLabel,
  SHOT_ROWS,
  SOURCE_LINKS,
  tallyFindings,
  WHOLE_JOB_NOTE,
  type FindingCategory,
  type FindingsLists,
  type OpenPromiseRow,
  type PhoneReviewRound,
  type StructuralCondition,
} from '@/pages/editor/findingsModel'
import { roleLabel } from '@/pages/editor/InspectorTab'
import { type MenuBarItem } from '@/pages/editor/MenuBar'
import { CHOOSE_SPELLING, PlaceLine, SPELLING_VARIATIONS, hasForm, placeKey, useKeptForm, useSpellingVariations } from '@/pages/editor/spellingForms'
import { useExactQuotes } from '@/pages/editor/useExactQuotes'
import { analyzeRhythm, rhythmStats, rhythmStripLabel } from '@/pages/editor/rhythm'
import { SHELF_TABS, type ShelfTab } from '@/pages/editor/shelfTabs'
import { TabPanel } from '@/pages/editor/TabStrip'
import { exposureSpans, LANE_EMPTY, LANE_LABELS, laneCards } from '@/pages/editor/timelineCards'
import { ADD_TO_TERMS_LABEL, findingFixLabel, placesChanged } from '@/shared/commandFacts'
import { FactsDot, namesIsolated } from '@/shared/FactsDot'
import { CloseIcon } from '@/shared/icons'
import { FailedLine } from '@/shared/NoticeToast'
import { ChoiceRow, OptionList } from '@/shared/phone/controls'
import { HistoryLayer } from '@/shared/phone/historyStack'
import { backTo, CLOSE_LABEL } from '@/shared/phone/phoneWords'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { Sheet, type SheetHeight } from '@/shared/phone/Sheet'
import { Tooltip } from '@/shared/Tooltip'
import { ActsRow } from './ActsRow'
import { SegmentedControl } from './SegmentedControl'
// Exposure's bar and its spans are the desk's (`TimelineLanes`), drawn by the desk's rules.
import '@/pages/editor/tension.css'
import './reviewSheet.css'
import { OpenToAll, useWrites } from '@/shared/projectLimit'
import { toastFoot } from '@/shared/phone/toastFoot'

/** A panel's heights: about half the screen first, then the full height (§6.13). */
const HEIGHTS: readonly SheetHeight[] = ['medium', 'large']

/** The dock's close, the desk's word (`Shelf.tsx`). */
const HIDE_SHELF = 'Hide shelf'

/** A page pushed inside the sheet. */
type Page =
  | { kind: 'findings'; category: FindingCategory | 'all' }
  | { kind: 'structural' }
  | { kind: 'structural-role' }
  | { kind: 'structural-condition' }
  | { kind: 'variations' }
  /** One name or word in its forms, known by one of them. */
  | { kind: 'forms'; text: string }

export interface PhoneReviewProps {
  onClose: () => void
  tab: ShelfTab
  onTab: (tab: ShelfTab) => void
  /** The finding a round stands on, and its kind; null while the sheet shows. */
  round: PhoneReviewRound | null
  /** A finding was tapped: the sheet lowers and the round starts at it. */
  onStartRound: (round: PhoneReviewRound) => void
  /** The close glyph, or the browser's Back: the round ends and the sheet comes back. */
  onEndRound: () => void
  /** The words the round stands on, marked on the page as find marks them; null for none. */
  onMark: (match: CanvasMatch | null) => void

  // The desk's Findings, as `Shelf` takes them.
  findings: CheckFinding[] | null
  documentWord: string
  onRunChecks: () => void
  arabicManuscript?: boolean
  readsWholeJob?: boolean
  /** Go to a section (a lane's card, a matching section, a promise): the heading at the top, no caret. */
  onJump: (sectionId: string) => void
  onFixFinding: (finding: CheckFinding) => string | null
  onAddOwnWord: (word: string) => void
  onIgnoreFinding: (finding: CheckFinding, grain: FindingDismissalGrain) => string | null
  dismissals: readonly FindingDismissal[]
  onRestoreDismissal: (key: string) => void
  /** A name in two forms (ADR 0257 VD-4), as the desk's Shelf takes it. */
  terms: readonly LexiconEntry[]
  onGoToPlace: (place: TermPlace) => void
  onChangeWords: (change: (document: StudioDocument) => StudioDocument) => string | null
  promises: OpenPromiseRow[]
  sourceLinks: MaterialPassageLink[]
  onJumpSourceLink: (link: MaterialPassageLink) => void
  screenNotes: ScreenNote[]
  onJumpScreenNote: (note: ScreenNote) => void
  shotRows: ShotListRow[]
  onJumpShotRow: (row: ShotListRow) => void
  noMaterialSectionIds?: ReadonlySet<string>
  noTranslationSectionIds?: ReadonlySet<string>

  // The desk's Rhythm.
  sections: Section[]
  format: Format | null
  document: StudioDocument
  takes: DocTakes
  timelineTempoWpm: number
}

const capitalize = (s: string): string => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s)
const titleOf = (title: string): string => title.trim() || 'Untitled section'
/** A lane's empty sentence, its first sentence only (§6.13). */
const firstSentence = (text: string): string => text.match(/^.*?[.!?](\s|$)/)?.[0]?.trim() ?? text

export function PhoneReview(props: PhoneReviewProps) {
  const { onClose, tab, onTab, round, onEndRound, onMark, onJump } = props
  const [pages, setPages] = useState<readonly Page[]>([])
  const page = pages[pages.length - 1] ?? null
  const push = (next: Page) => setPages((was) => [...was, next])
  const pop = () => setPages((was) => was.slice(0, -1))
  // Find sections by role: the query outlives its pages, as the desk's two selects do.
  const [role, setRole] = useState('')
  const [condition, setCondition] = useState<StructuralCondition>('')
  const words = useSpellingVariations(pages.some((at) => at.kind === 'variations'), props.document, props.terms, props.findings)
  const lists: FindingsLists = {
    findings: props.findings,
    promises: props.promises,
    sourceLinks: props.sourceLinks,
    screenNotes: props.screenNotes,
    shotRows: props.shotRows,
    dismissals: props.dismissals,
  }

  // The finding a round stands on: after an act the checks run again and the next of the
  // kind takes the place, as the list stands after the run (`roundFinding`).
  const current = useMemo((): RoundFinding | null => {
    if (!round) return null
    return round.kept === undefined ? roundFinding(props.findings, round) : placeOf(props.findings, props.document, round.kept, round.index)
  }, [round, props.findings, props.document])
  const at = current?.change?.place ?? current?.at
  const markKey = current ? `${current.sectionId}:${at ? `${at.start}-${at.end}` : ''}` : ''
  const inRound = round !== null
  useEffect(() => {
    if (!round) return
    // The kind has no findings left: the round ends and the sheet comes back.
    if (!current) {
      onEndRound()
      return
    }
    if (at) {
      onMark({ sectionId: current.sectionId, field: current.change?.place.field ?? 'body', start: at.start, end: at.end })
      return
    }
    // A finding with no words of its own (an empty section) brings its section up; one that
    // points at the brief (a line it asks for) has no place on the page.
    onMark(null)
    if (!current.sectionId.startsWith('brief:')) onJump(current.sectionId)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `markKey` stands for `current`: a new run of the checks makes new findings of the same words
  }, [inRound, markKey])

  if (round) {
    return current ? (
      <>
        <FindingBar {...props} finding={current} />
        <HistoryLayer onBack={onEndRound} />
      </>
    ) : null
  }

  const pageTitle = (at: Page): string => {
    switch (at.kind) {
      case 'findings':
        return at.category === 'all' ? 'All' : categoryLabel(at.category, props.findings ?? [])
      case 'structural':
        return 'Find sections by role'
      case 'structural-role':
        return 'Role'
      case 'structural-condition':
        return 'Condition'
      case 'variations':
        return SPELLING_VARIATIONS
      case 'forms':
        return at.text
    }
  }
  const rootTitle = tab === 'rhythm' ? 'Rhythm' : 'Findings'
  const below = pages.length > 1 ? pageTitle(pages[pages.length - 2]!) : rootTitle

  return (
    <>
      <Sheet
        open
        onClose={onClose}
        title={page ? pageTitle(page) : 'Review writing'}
        heading={page !== null}
        modal={false}
        heights={HEIGHTS}
        className="phone-review phone-dock-sheet"
        close={{ label: HIDE_SHELF }}
        back={page ? { accessibleName: backTo(below), onBack: pop } : undefined}
        barContent={page ? undefined : <SegmentedControl container="Shelf" segments={SHELF_TABS} active={tab} onChange={onTab} />}
      >
        <div className="phone-dock-sheet__body">
          {page ? (
            <PageBody
              key={pages.length}
              page={page}
              props={props}
              role={role}
              condition={condition}
              onRole={setRole}
              onCondition={setCondition}
              push={push}
              pop={pop}
              replace={(next) => setPages((was) => [...was.slice(0, -1), next])}
              words={words}
            />
          ) : tab === 'rhythm' ? (
            <TabPanel container="Shelf" active="rhythm" flush>
              <Rhythm {...props} />
            </TabPanel>
          ) : (
            <TabPanel container="Shelf" active="findings" flush>
              <FindingsRoot props={props} lists={lists} push={push} />
            </TabPanel>
          )}
        </div>
      </Sheet>
      {/* One entry a page, after the sheet's own, so the system's Back leaves a page first. */}
      {pages.map((_, index) => (
        <HistoryLayer key={index} onBack={() => setPages((was) => was.slice(0, index))} />
      ))}
    </>
  )
}

/* ---- Findings (mock 25) ------------------------------------------------------------------ */

function FindingsRoot({ props, lists, push }: { props: PhoneReviewProps; lists: FindingsLists; push: (page: Page) => void }) {
  const { counts, kinds, total } = tallyFindings(lists)
  const notes = [props.arabicManuscript ? ENGLISH_ONLY_NOTE : null, props.readsWholeJob ? WHOLE_JOB_NOTE : null].filter(
    (note): note is string => note !== null,
  )
  const searchable = props.noMaterialSectionIds !== undefined && props.noTranslationSectionIds !== undefined
  const asks = (
    <>
      <ListRow title={SPELLING_VARIATIONS} chevron onPress={() => push({ kind: 'variations' })} />
      {searchable ? <ListRow title="Find sections by role" chevron onPress={() => push({ kind: 'structural' })} /> : null}
    </>
  )
  const run = (
    <button type="button" className="phone-review__run" onClick={props.onRunChecks}>
      {props.findings === null ? 'Run' : 'Run again'}
    </button>
  )
  return (
    <>
      <ListGroup
        footer={
          notes.length > 0
            ? notes.map((note) => (
                <span key={note} className="phone-review__note">
                  {note}
                </span>
              ))
            : undefined
        }
      >
        <ListRow title={findingsReadout(lists, total)} trailing={run} className="phone-review__readout" />
        {kinds.length > 0 ? (
          <>
            <ListRow title="All" count={total} chevron onPress={() => push({ kind: 'findings', category: 'all' })} />
            {kinds.map((kind) => (
              <ListRow
                key={kind}
                title={categoryLabel(kind, props.findings ?? [])}
                count={counts.get(kind)}
                chevron
                onPress={() => push({ kind: 'findings', category: kind })}
              />
            ))}
          </>
        ) : null}
        {notes.length === 0 ? asks : null}
      </ListGroup>
      {notes.length > 0 ? <ListGroup>{asks}</ListGroup> : null}
    </>
  )
}

/** Where the flagged words sit in a finding's snippet, to set them in semibold (mock 25b). */
function flaggedParts(finding: CheckFinding, body: string | undefined): { before: string; words: string; after: string } | null {
  if (!finding.at || body === undefined || !finding.snippet) return null
  const words = body.slice(finding.at.start, finding.at.end).replace(/\s+/g, ' ').trim()
  if (!words) return null
  const { snippet } = finding
  // The snippet is the words with a little of their line on each side (`contextSnippet` in
  // core): of the places the words occur in it, the one after about as much as came before
  // them in the section.
  const lead = body.slice(0, finding.at.start).replace(/\s+/g, ' ').length
  const expected = Math.min(lead + (snippet.startsWith('… ') ? 2 : 0), snippet.length)
  let best = -1
  for (let at = snippet.indexOf(words); at >= 0; at = snippet.indexOf(words, at + 1)) {
    if (best < 0 || Math.abs(at - expected) < Math.abs(best - expected)) best = at
    if (at > expected) break
  }
  if (best < 0) return null
  return { before: snippet.slice(0, best), words: snippet.slice(best, best + words.length), after: snippet.slice(best + words.length) }
}

/**
 * A check finding's line 1: its words in their line, in quotes, the words in semibold. The row's
 * line takes the snippet's own direction (`titleText`), so an Arabic line reads from the right
 * and is cut at its end.
 */
function FlaggedLine({ finding, body }: { finding: CheckFinding; body: string | undefined }) {
  const parts = flaggedParts(finding, body)
  if (!finding.snippet) return <>{finding.message}</>
  if (!parts) return <>“{finding.snippet}”</>
  return (
    <>
      “{parts.before}
      <strong className="phone-review__flagged">{parts.words}</strong>
      {parts.after}”
    </>
  )
}

/** A name or a word in more than one form: what is said of it, and each form with its count. */
function FormsRow({ forms, onPress }: { forms: readonly WrittenForm[]; onPress: () => void }) {
  return (
    <ListRow
      title={namesIsolated(inForms(forms))}
      titleWraps
      detail={forms.map((form, index) => (
        <span key={form.text}>
          {index > 0 ? <FactsDot /> : null}
          <Bidi>{form.text}</Bidi> {form.places.length}
        </span>
      ))}
      chevron
      onPress={onPress}
    />
  )
}

/** What a round stands on: a finding, or one place of a name in two forms with the form kept. */
type RoundFinding = CheckFinding & { change?: { place: FormPlace; places: readonly FormPlace[]; kept: string } }

/** The place a round over one name stands on, as a finding of its own; null when none is left. */
function placeOf(findings: readonly CheckFinding[] | null, document: StudioDocument, kept: string, index: number): RoundFinding | null {
  const finding = findings?.find((other) => other.name && hasForm(other.name.forms, kept))
  if (!finding?.name) return null
  const places = placesToChange(document, finding.name.forms, kept)
  const place = places[index] ?? places[0]
  return place ? { ...finding, sectionId: place.sectionId, sectionTitle: place.sectionTitle, change: { place, places, kept } } : null
}

/**
 * One name or word in its forms: the one kept, then the places written otherwise. A name's places
 * start a round, and it has Change all and Ignore; a word on no list has the act that adds it, and
 * once added it is a name's, on this same page.
 */
function FormsPage({ text, props, words, pop, onKept }: { text: string; props: PhoneReviewProps; words: readonly WordForms[]; pop: () => void; onKept: (text: string) => void }) {
  const finding = props.findings?.find(({ name }) => name && hasForm(name.forms, text))
  const forms = finding?.name?.forms ?? words.find((word) => hasForm(word.forms, text))?.forms
  const [kept, keep] = useKeptForm(forms ?? [])
  const [why, setWhy] = useState<string | null>(null)
  // One form is left, or it was set aside: there is nothing here to choose.
  const [adding, setAdding] = useState(false)
  const gone = forms === undefined && !adding
  useEffect(() => {
    if (gone) pop()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, as it goes
  }, [gone])
  useEffect(() => {
    if (finding) setAdding(false)
  }, [finding])
  if (!forms) return null
  const places = placesToChange(props.document, forms, kept)
  return (
    <>
      <h2 className="phone-group__heading phone-forms__heading">{CHOOSE_SPELLING}</h2>
      <OptionList
        legend={CHOOSE_SPELLING}
        options={forms.map((form) => ({ id: form.text, label: form.text, help: placesChanged(form.places.length) }))}
        value={kept}
        onChoose={keep}
      />
      <ListGroup>
        {finding ? (
          <>
            <ListRow title="Change all" label={`Change all to “${kept}”`} tone="act" disabled={places.length === 0} writes onPress={() => setWhy(props.onChangeWords((doc) => writeAsForm(doc, places, kept)))} />
            <ListRow title="Ignore" label="Ignore this finding" tone="act" writes onPress={() => setWhy(props.onIgnoreFinding(finding, 'instance'))} />
          </>
        ) : (
          <ListRow
            title={ADD_TO_TERMS_LABEL}
            label={`${ADD_TO_TERMS_LABEL}: ${kept}`}
            tone="act"
            writes
            onPress={() => {
              setAdding(true)
              onKept(kept)
              props.onAddOwnWord(kept)
            }}
          />
        )}
      </ListGroup>
      <FailedLine why={why} className="phone-failed" />
      <ListGroup>
        {places.map((place, index) => (
          <ListRow
            key={placeKey(place)}
            className="phone-forms__place"
            title={<PlaceLine place={place} whole={false} />}
            titleText={place.paragraph}
            titleWraps
            onPress={() => {
              if (finding) props.onStartRound({ category: finding.check, index, kept })
              else {
                props.onClose()
                props.onGoToPlace(place)
              }
            }}
          />
        ))}
      </ListGroup>
    </>
  )
}

function FindingsPage({ category, props, push, pop }: { category: FindingCategory | 'all'; props: PhoneReviewProps; push: (page: Page) => void; pop: () => void }) {
  const all = category === 'all'
  // The last of the kind was fixed, ignored or restored: the kinds that are left are a page back.
  const { counts, total } = tallyFindings(props)
  const gone = !(all ? total : counts.get(category))
  useEffect(() => {
    if (gone) pop()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, as it goes
  }, [gone])
  const bodies = useMemo(() => new Map(props.document.sections.map((section) => [section.id, section.body])), [props.document.sections])
  // Line 2 on All names the kind too, as the desk's stamp does on every row of its list.
  const where = (kind: string, place: string): string => (all ? `${kind} · ${place}` : place)
  const lower = (go: () => void) => () => {
    props.onClose()
    go()
  }
  const shows = (kind: FindingCategory) => all || category === kind
  const checks = checksIn(props.findings, category)
  return (
    <ListGroup>
      {shows(SOURCE_LINKS)
        ? props.sourceLinks.map((link) => (
            <ListRow
              key={`source-link-${link.id}`}
              title={`“${link.material.quote}” ↔ “${link.manuscript.quote}”`}
              detail={where(categoryLabel(SOURCE_LINKS), capitalize(`${detachedEnds(link)} endpoint detached`))}
              onPress={lower(() => props.onJumpSourceLink(link))}
            />
          ))
        : null}
      {shows(SCREEN_NOTES)
        ? props.screenNotes.map((note) => (
            <ListRow
              key={`screen-note-${note.id}`}
              title={`“${note.anchor.quote}”`}
              detail={where(categoryLabel(SCREEN_NOTES), `${screenNoteKindLabel(note.kind)} detached`)}
              onPress={lower(() => props.onJumpScreenNote(note))}
            />
          ))
        : null}
      {shows(SHOT_ROWS)
        ? props.shotRows.map((row) => (
            <ListRow
              key={`shot-row-${row.id}`}
              title={`“${row.passage}”`}
              detail={where(categoryLabel(SHOT_ROWS), 'Shot-list row detached')}
              onPress={lower(() => props.onJumpShotRow(row))}
            />
          ))
        : null}
      {shows(PROMISES)
        ? props.promises.map((promise) => (
            <ListRow
              key={`promise-${promise.id}`}
              title={promise.text ? `“${promise.text}”` : 'Open promise — nothing is marked as its payoff yet.'}
              detail={where(categoryLabel(PROMISES), titleOf(promise.sectionTitle))}
              onPress={lower(() => props.onJump(promise.sectionId))}
            />
          ))
        : null}
      {checks.map((finding, index) => finding.name ? (
        <FormsRow key={`name-${finding.name.entryId}`} forms={finding.name.forms} onPress={() => push({ kind: 'forms', text: finding.name!.forms[0]!.text })} />
      ) : (
        <ListRow
          key={`${finding.check}-${finding.sectionId}-${finding.at?.start ?? index}-${index}`}
          title={<FlaggedLine finding={finding} body={bodies.get(finding.sectionId)} />}
          titleText={finding.snippet || finding.message}
          detail={where(checkLabel(finding), titleOf(finding.sectionTitle))}
          onPress={() => props.onStartRound({ category, index })}
        />
      ))}
      {category === IGNORED ? <IgnoredRows props={props} /> : null}
    </ListGroup>
  )
}

/** What was set aside, each row's Restore (the desk's word, ADR 0177) its swipe and its ⋯. */
function IgnoredRows({ props }: { props: PhoneReviewProps }) {
  return (
    <>
      {props.dismissals.map((dismissal) => {
        const key = dismissalKey(dismissal)
        const kind = CHECK_LABELS[dismissal.check]
        const title = dismissal.text ? `“${dismissal.text}”` : kind
        return (
          <ActsRow
            key={key}
            title={title}
            detail={`${kind} · ${dismissalScope(dismissal)}`}
            menuLabel={title}
            acts={[{ id: 'restore', label: 'Restore', onAct: () => props.onRestoreDismissal(key) }]}
          />
        )
      })}
    </>
  )
}

/* ---- Find sections by role ------------------------------------------------------------- */

function StructuralPage({ props, role, condition, push }: { props: PhoneReviewProps; role: string; condition: StructuralCondition; push: (page: Page) => void }) {
  const matches = useMemo(() => {
    if (role === '' && condition === '') return null
    return props.sections.filter((section) => {
      if (role && section.role !== role) return false
      if (condition === 'no-material' && !props.noMaterialSectionIds?.has(section.id)) return false
      if (condition === 'no-translation' && !props.noTranslationSectionIds?.has(section.id)) return false
      return true
    })
  }, [props.sections, props.noMaterialSectionIds, props.noTranslationSectionIds, role, condition])
  return (
    <>
      <ListGroup>
        <OpenToAll>
          <ChoiceRow label="Role" answer={role ? roleLabel(role, props.format) : 'Any role'} onPress={() => push({ kind: 'structural-role' })} />
          <ChoiceRow label="Condition" answer={condition ? CONDITION_LABEL[condition] : 'Any condition'} onPress={() => push({ kind: 'structural-condition' })} />
        </OpenToAll>
      </ListGroup>
      {matches === null ? null : (
        <ListGroup>
          {matches.length === 0 ? (
            <ListRow title="No sections match." className="phone-item--none" />
          ) : (
            matches.map((section) => (
              <ListRow
                key={section.id}
                title={titleOf(section.title)}
                detail={section.role ? roleLabel(section.role, props.format) : 'Section'}
                onPress={() => {
                  props.onClose()
                  props.onJump(section.id)
                }}
              />
            ))
          )}
        </ListGroup>
      )}
    </>
  )
}

function PageBody({
  page,
  props,
  role,
  condition,
  onRole,
  onCondition,
  push,
  pop,
  replace,
  words,
}: {
  page: Page
  props: PhoneReviewProps
  role: string
  condition: StructuralCondition
  onRole: (role: string) => void
  onCondition: (condition: StructuralCondition) => void
  push: (page: Page) => void
  pop: () => void
  /** Another page in this one's place. */
  replace: (page: Page) => void
  /** The pass over every word, once it has been asked for. */
  words: readonly WordForms[] | null
}) {
  switch (page.kind) {
    case 'findings':
      return <FindingsPage category={page.category} props={props} push={push} pop={pop} />
    case 'variations':
      return words === null ? null : (
        <ListGroup>
          {words.length === 0 ? <ListRow title="Nothing flagged" className="phone-item--none" /> : null}
          {words.map(({ key, forms }) => (
            <FormsRow key={key} forms={forms} onPress={() => push({ kind: 'forms', text: forms[0]!.text })} />
          ))}
        </ListGroup>
      )
    case 'forms':
      return <FormsPage text={page.text} props={props} words={words ?? []} pop={pop} onKept={(text) => replace({ kind: 'forms', text })} />
    case 'structural':
      return <StructuralPage props={props} role={role} condition={condition} push={push} />
    case 'structural-role': {
      const roles = [...new Set(props.sections.map((section) => section.role).filter((r): r is string => Boolean(r)))]
      return (
        <OpenToAll>
          <OptionList
            legend="Role"
            options={[{ id: '', label: 'Any role' }, ...roles.map((r) => ({ id: r, label: roleLabel(r, props.format) }))]}
            value={role}
            onChoose={(id, how) => {
              onRole(id)
              if (how === 'tap') pop()
            }}
          />
        </OpenToAll>
      )
    }
    case 'structural-condition':
      return (
        <OpenToAll>
          <OptionList
            legend="Condition"
            options={[
              { id: '', label: 'Any condition' },
              ...(Object.keys(CONDITION_LABEL) as (keyof typeof CONDITION_LABEL)[]).map((id) => ({ id, label: CONDITION_LABEL[id] })),
            ]}
            value={condition}
            onChoose={(id, how) => {
              onCondition(id as StructuralCondition)
              if (how === 'tap') pop()
            }}
          />
        </OpenToAll>
      )
  }
}

/* ---- The finding at the page's foot (mock 26) ----------------------------------------- */

function FindingBar({ finding, document, onFixFinding, onChangeWords, onIgnoreFinding, onAddOwnWord, onEndRound }: PhoneReviewProps & { finding: RoundFinding }) {
  const edits = useWrites()
  const [moreOpen, setMoreOpen] = useState(false)
  const moreRef = useRef<HTMLButtonElement>(null)
  /** The last fix or Ignore pressed, and why it changed nothing (null when it did), said under
   *  the bar's acts (ADR 0237 C-4), the desk's row line. */
  const [unchanged, setUnchanged] = useState<{ finding: CheckFinding; why: string | null } | null>(null)
  const answered = (why: string | null) => setUnchanged({ finding, why })
  const body = document.sections.find((section) => section.id === finding.sectionId)?.body
  const { change } = finding
  // A quote that changed is shown against its source, and has two answers of its own.
  const quotes = useExactQuotes(finding.quote !== undefined)
  const quoteActs = quotes?.quoteActs(finding.quote)
  // Neither that nor the writer's own mark on a claim (VD-15) is set aside: linking or removing answers it.
  const ownAnswers = finding.quote !== undefined || finding.check === 'source-need'
  const words = finding.quote ? '' : change ? change.place.was : finding.at && body !== undefined ? body.slice(finding.at.start, finding.at.end).replace(/\s+/g, ' ').trim() : ''
  const fix = finding.fix ? findingFixLabel(finding.fix) : null
  const changeTo = (places: readonly FormPlace[], kept: string) => answered(onChangeWords((doc) => writeAsForm(doc, places, kept)))
  const more: MenuBarItem[] = [
    ...(change ? [edits.row({ kind: 'action' as const, id: 'change-all', label: 'Change all', run: () => changeTo(change.places, change.kept) })] : []),
    ...(finding.at ? [edits.row({ kind: 'action' as const, id: 'ignore-all', label: 'Ignore all', run: () => answered(onIgnoreFinding(finding, 'class')) })] : []),
    ...(finding.unknownWord
      ? [edits.row({ kind: 'action' as const, id: 'add-to-terms', label: ADD_TO_TERMS_LABEL, run: () => onAddOwnWord(finding.unknownWord!) })]
      : []),
  ]
  return (
    <section ref={toastFoot} className="phone-finding-bar" aria-label="Finding">
      <div className="phone-finding-bar__head">
        <p className="phone-finding-bar__kind">
          {checkLabel(finding)}
          {words ? (
            <>
              {' · '}
              <Bidi>“{words}”</Bidi>
            </>
          ) : null}
        </p>
        <Tooltip label={CLOSE_LABEL}>
          <button type="button" className="phone-sheet__close phone-finding-bar__close" aria-label={CLOSE_LABEL} onClick={onEndRound}>
            <span className="phone-sheet__close-disc" aria-hidden="true">
              <CloseIcon size={14} />
            </span>
          </button>
        </Tooltip>
      </div>
      <p className="phone-finding-bar__message">
        {change ? namesIsolated(finding.message) : <Bidi>{finding.message}</Bidi>}
      </p>
      {quotes && finding.quote ? (
        <p className="phone-finding-bar__message" {...autoDir(finding.quote.words)}>
          <quotes.QuoteCompare source={finding.quote.source} words={finding.quote.words} />
        </p>
      ) : null}
      <div className="phone-finding-bar__acts">
        {change ? (
          <button type="button" className="phone-finding-bar__act" aria-label={`Change to “${change.kept}”`} {...edits.press(() => changeTo([change.place], change.kept))}>
            <Bidi>{change.kept}</Bidi>
          </button>
        ) : null}
        {fix ? (
          <button type="button" className="phone-finding-bar__act" aria-label={fix.accessibleName} {...edits.press(() => answered(onFixFinding(finding)))}>
            <Bidi>{fix.text}</Bidi>
          </button>
        ) : null}
        {quoteActs?.map(({ label, act }) => (
          <button key={label} type="button" className="phone-finding-bar__act" {...edits.press(() => answered(onChangeWords(act)))}>
            {label}
          </button>
        ))}
        {ownAnswers ? null : (
          <button type="button" className="phone-finding-bar__act" aria-label="Ignore this finding" {...edits.press(() => answered(onIgnoreFinding(finding, 'instance')))}>
            Ignore
          </button>
        )}
        {more.length > 0 && !ownAnswers ? (
          <button
            ref={moreRef}
            type="button"
            className="phone-finding-bar__act"
            aria-haspopup="menu"
            aria-expanded={moreOpen}
            onClick={() => setMoreOpen((was) => !was)}
          >
            More
          </button>
        ) : null}
      </div>
      <FailedLine why={unchanged?.finding === finding && unchanged.why} className="phone-failed" />
      {moreOpen ? (
        <ContextMenu label="More" items={more} x={0} y={0} anchor={moreRef.current} onClose={() => setMoreOpen(false)} />
      ) : null}
    </section>
  )
}

/* ---- Rhythm (mocks 27 and 27b) --------------------------------------------------------- */

/**
 * A sentence's bar: the desk's scale (4px a word, 4 at least, the cap at 24 words) drawn in the
 * phone's 32px track (§6.13: 4 to 32 tall), so bars still compare across sections.
 */
const BAR_STEP_PX = 4 / 3
const BAR_MIN_PX = 4
const BAR_MAX_PX = 32
const barHeight = (words: number): string => `${Math.min(BAR_MAX_PX, Math.max(BAR_MIN_PX, words * BAR_STEP_PX)).toFixed(1)}px`

function Rhythm(props: PhoneReviewProps) {
  const { document, format, takes, timelineTempoWpm, onJump, onClose } = props
  const perSection = useMemo(
    () => document.sections.map((section) => ({ id: section.id, title: titleOf(section.title), rhythm: analyzeRhythm(section.body) })),
    [document.sections],
  )
  const anySentences = perSection.some((entry) => entry.rhythm.count > 0)
  const lanes = useMemo(
    // Motifs has its list in Properties, and is a lane on the Timeline alone (ADR 0257 VD-16).
    () => [...new Set(format?.timelineLanes ?? [])].filter((lane): lane is TimelineLane => lane !== 'motifs' && Object.hasOwn(LANE_LABELS, lane)),
    [format?.timelineLanes],
  )
  const go = (sectionId: string) => {
    onClose()
    onJump(sectionId)
  }
  return (
    <>
      <ListGroup heading="Sentences">
        {!anySentences ? (
          <ListRow title="Write a few sentences to see the rhythm strip." className="phone-item--none" />
        ) : (
          perSection.map(({ id, title, rhythm }) => (
            <li key={id} className="phone-item phone-rhythm">
              <div className="phone-item__main phone-rhythm__main">
                <Bidi className="phone-rhythm__title">{title}</Bidi>
                {rhythm.count === 0 ? (
                  <span className="phone-rhythm__stats">No sentences yet.</span>
                ) : (
                  <>
                    <span className="phone-rhythm__strip" role="img" aria-label={rhythmStripLabel(rhythm)} style={{ '--bars': rhythm.count } as CSSProperties}>
                      {rhythm.sentences.map((words, index) => (
                        // Bars are positional and can repeat word counts, so the index is the key.
                        <span key={index} className="phone-rhythm__bar" style={{ blockSize: barHeight(words) }} />
                      ))}
                    </span>
                    <span className="phone-rhythm__stats" aria-hidden="true">
                      {rhythmStats(rhythm)}
                    </span>
                  </>
                )}
              </div>
            </li>
          ))
        )}
      </ListGroup>
      {lanes.map((lane) => (
        <Lane key={lane} lane={lane} document={document} takes={takes} tempoWpm={timelineTempoWpm} ladderId={format?.sectionLadderId} format={format} heldDeclared={lanes.includes('held-beats')} onGo={go} />
      ))}
    </>
  )
}

function Lane({
  lane,
  document,
  takes,
  tempoWpm,
  ladderId,
  format,
  heldDeclared,
  onGo,
}: {
  lane: TimelineLane
  document: StudioDocument
  takes: DocTakes
  tempoWpm: number
  ladderId?: string
  format?: Format | null
  heldDeclared: boolean
  onGo: (sectionId: string) => void
}) {
  const heading = LANE_LABELS[lane]
  if (lane === 'curves') return <CurvesLane document={document} />
  if (lane === 'exposure') {
    const { spans } = exposureSpans(document, { tempoWpm, heldDeclared })
    return (
      <ListGroup heading={heading}>
        {spans.length === 0 ? (
          <ListRow title={LANE_EMPTY.exposure} className="phone-item--none" />
        ) : (
          <li className="phone-item phone-exposure">
            <div className="phone-item__main">
              <div className="ed-exposure-bar phone-exposure__bar" aria-label="Footage across the runtime">
                {spans.map((span) => (
                  <Tooltip key={span.id} label={span.sentence}>
                    <button
                      type="button"
                      className="ed-exposure-segment"
                      style={{ '--exposure-left': `${span.left.toFixed(3)}%`, '--exposure-width': `${span.width.toFixed(3)}%` } as CSSProperties}
                      aria-label={span.sentence}
                      onClick={() => onGo(span.sectionId)}
                    />
                  </Tooltip>
                ))}
              </div>
            </div>
          </li>
        )}
      </ListGroup>
    )
  }
  const cards = laneCards(document, lane, { takes, tempoWpm, ladderId, format })
  return (
    <ListGroup heading={heading}>
      {cards.length === 0 ? (
        <ListRow title={firstSentence(LANE_EMPTY[lane])} className="phone-item--none" />
      ) : (
        cards.map((card) =>
          card.kind === 'unavailable' ? (
            <ListRow key={card.key} title="The setup section is gone." detail={card.line} />
          ) : card.kind === 'held' ? (
            <ListRow
              key={card.key}
              title={card.title}
              detail={`Held in this Section · ${formatHeldSeconds(card.seconds)}`}
              extra={card.intention ? card.intention : undefined}
              onPress={() => onGo(card.sectionId)}
            />
          ) : (
            <ListRow
              key={card.key}
              title={card.title}
              detail={card.line || 'Nothing written yet.'}
              extra={card.keywords ? card.keywords.join(' · ') : card.meta}
              onPress={() => onGo(card.sectionId)}
            />
          ),
        )
      )}
    </ListGroup>
  )
}

/** CURVES: a row per section, its title, a bar and its percentage (mock 27b). */
function CurvesLane({ document }: { document: StudioDocument }) {
  const strip = useMemo(() => openingLikeness(document), [document])
  const empty = strip.openingWords === 0 || strip.sections.length === 0
  return (
    <ListGroup heading={LANE_LABELS.curves}>
      {empty ? (
        <ListRow title="Write a little of the opening to compare the rest of the piece with it." className="phone-item--none" />
      ) : (
        strip.sections.map((entry) => {
          const value = Math.round(entry.score * 100)
          return (
            <ListRow
              key={entry.sectionId}
              title={titleOf(entry.title)}
              className="phone-curve"
              trailing={
                <span className="phone-curve__reading">
                  <span className="phone-curve__track" role="img" aria-label={`${value}% of its wording is shared with the opening`}>
                    <span className="phone-curve__fill" style={{ inlineSize: `${value}%` }} />
                  </span>
                  <span className="phone-curve__value" aria-hidden="true">
                    {value}%
                  </span>
                </span>
              }
            />
          )
        })
      )}
    </ListGroup>
  )
}
