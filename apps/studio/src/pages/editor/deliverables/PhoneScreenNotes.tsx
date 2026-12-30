/**
 * ON-SCREEN TEXT AND QUOTE CARDS ON A PHONE (ADR 0247 P3B; the phone design's §7.3, §7.4).
 * One screen for both, because they are the same thing seen twice (`ScreenNotesView.tsx`'s
 * own words): a list of rows of 88 (64, or 48 with even less to show), each a locator to
 * where its words start; a record with the desk's drawn frame in its card (a lower third's
 * name over its role, a quote card's photo slot, quote, speaker and source), the passage row,
 * a quote card's own quote field and its one-row pull state, the pack's two fields, "Hold on
 * screen" as a stepper (steps of 0.5, "5 seconds" until set), and "Previous · Next" at the
 * foot. Remove is the record's More's last row, with Undo in the notice. The desk's split
 * list-and-preview view is untouched (`ScreenNotesView.tsx`); notes are made on the page
 * (Insert ▸ Add on-screen text · Add quote card), not from this screen.
 *
 * Precedent: `reference/patterns/the-instruments-on-a-phone.md` (Numbers' form; YouTube
 * Studio's edit screen) and `reference/patterns/a-table-or-grid-on-a-phone.md`, laid out by
 * the phone design's §7.3 and §7.4 (`reference/phone-design-2026-09-26/phone-design.md`).
 */
import { useEffect, useMemo, useState } from 'react'
import {
  isolateAuto,
  outgoingOf,
  shownFile,
  GRAPHIC_HOLD_FALLBACK_SECONDS,
  handoffSpans,
  materialAttribution,
  onScreenTextCsv,
  quoteCardsText,
  quoteOfCard,
  quoteSourceLookup,
  screenNotesOfKind,
  screenNoteSource,
  screenNoteSourcePull,
  type ScreenNote,
  type ScreenNoteKind,
  type ScreenNoteSourcePull,
  type StudioDocument,
} from '@katib/core'
import { screenNoteSpecFor } from '@katib/packs'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { downloadFile } from '@/shared/download'
import { PhoneField, Stepper } from '@/shared/phone/controls'
import { DockedToolbar } from '@/shared/phone/DockedToolbar'
import { backTo } from '@/shared/phone/phoneWords'
import { ListGroup, ListRow, PlainList } from '@/shared/phone/rows'
import { useExactQuotes } from '../useExactQuotes'
import { useFetched } from '../useFetched'
import { deliveredIn } from './exportLabels'
import { DESTRUCTIVE_ROWS, EmptyLine, FrameCard, InstrumentScreen, REMOVE_ROW, menuAct, useRemovalNotice } from './phoneInstrument'
import type { PhoneNodeProps } from './PhoneShotList'
import { LowerThirdFrame, QuoteCardFrame } from './ScreenNotesView'
import { useWrites } from '@/shared/projectLimit'

/** The pack's own record title ("Lower third", "Quote card"), with the fallback `EditorPage`
 *  already carries when a profile declares no `screenNotes` spec. */
const RECORD_TITLE: Record<ScreenNoteKind, string> = { 'lower-third': 'Lower third', 'quote-card': 'Quote card' }
/** The docked toolbar's noun (Part 11: "Previous lower third", "Previous quote card"). */
const RECORD_WORD: Record<ScreenNoteKind, string> = { 'lower-third': 'lower third', 'quote-card': 'quote card' }
const HELP_TOPIC: Record<ScreenNoteKind, string> = { 'lower-third': 'deliverable.lower-third', 'quote-card': 'deliverable.quote-card' }

export function PhoneOnScreenText(props: PhoneNodeProps) {
  return <ScreenNoteInstrument {...props} kind="lower-third" />
}

export function PhoneQuoteCards(props: PhoneNodeProps) {
  return <ScreenNoteInstrument {...props} kind="quote-card" />
}

/** A round trip to one decimal place, so repeated 0.5 steps never drift (0.1 + 0.2 arithmetic). */
const round1 = (value: number): number => Math.round(value * 10) / 10

/** The desk's sentence about a quote card's Source, shown only while the field has focus
 *  (`PhoneField`'s own rule) — `ScreenNotesView.tsx`'s `SourceOrigin`, in words. */
function sourceHelpFor(note: ScreenNote, doc: StudioDocument, materialSource: (materialId: string) => string): string | undefined {
  const source = screenNoteSource(note, doc.passageLinks ?? [], materialSource)
  if (source.origin === 'linked') {
    return `Leave this blank to use the source the script already records for these words: ${source.text}.`
  }
  if (source.origin === 'none') {
    return 'The script records no source for these words. Link the passage to a material, or write the source here.'
  }
  return undefined
}

interface ListEntry {
  title: string
  detail?: string
  extra?: string
}

/** The list row's lines (Part 0's `underLines` rule): the second is the third's place when
 *  there is no second, so a row is never one line with a third. */
function underLines(second: string | undefined, third: string | undefined): { detail?: string; extra?: string } {
  if (second) return third ? { detail: second, extra: third } : { detail: second }
  return third ? { detail: third } : {}
}

/** A lower third's row: the Name (or the passage while it is empty), the Role, the passage
 *  in quotes — dropped once it is already line 1 (§7.3). */
function lowerThirdRow(note: ScreenNote): ListEntry {
  const quoted = `“${note.anchor.quote}”`
  const name = note.primary.trim()
  return { title: name || quoted, ...underLines(note.secondary.trim() || undefined, name ? quoted : undefined) }
}

/** A quote card's row: the quote (or the passage), the Speaker, the Source (§7.4). */
function quoteCardRow(note: ScreenNote): ListEntry {
  const quote = (note.quoteText ?? '').trim()
  return {
    title: `“${quote || note.anchor.quote}”`,
    ...underLines(note.primary.trim() || undefined, note.secondary.trim() || undefined),
  }
}

interface ScreenNoteInstrumentProps extends PhoneNodeProps {
  kind: ScreenNoteKind
}

function ScreenNoteInstrument({
  document: doc,
  language,
  project,
  format,
  profile,
  deliverables,
  node,
  documentWord,
  back,
  kind,
  onEditScreenNote,
  onSetScreenNoteHold,
  onPullSourceQuote,
  onRemoveScreenNote,
  onLocateSection,
  onLinkSourcePassage,
  onOpenMaterial,
  newScreenNoteId,
  onNewScreenNoteRevealed,
}: ScreenNoteInstrumentProps) {
  const spec = screenNoteSpecFor(profile, kind)
  const holdDefault = profile.defaultGraphicHoldSeconds ?? GRAPHIC_HOLD_FALLBACK_SECONDS
  const notes = useMemo(() => screenNotesOfKind(deliverables, kind), [deliverables, kind])
  const own = useMemo(() => deliveredIn(profile, { document: doc, language, project }), [profile, doc, language, project])
  const { pace } = usePreferences()
  const spans = useMemo(() => handoffSpans(doc, format, pace, holdDefault), [doc, format, pace, holdDefault])
  const [openId, setOpenId] = useState<string | null>(null)
  const index = notes.findIndex((note) => note.id === openId)
  const notify = useRemovalNotice()

  // A card made on the page (Insert ▸ Add on-screen text / Add quote card) reveals itself
  // here — the same reveal rule a new section or a new term follows, applied to a note that
  // arrives from outside this screen rather than from a create button on it.
  useEffect(() => {
    if (!newScreenNoteId) return
    if (!notes.some((note) => note.id === newScreenNoteId)) return
    setOpenId(newScreenNoteId)
    onNewScreenNoteRevealed?.()
  }, [newScreenNoteId, notes, onNewScreenNoteRevealed])

  // The one lookup core, the desk's views and every export share (ScreenNotesView.tsx).
  const quotedMaterial = useMemo(() => quoteSourceLookup(doc.materials ?? []), [doc.materials])
  const materialSource = useMemo(() => {
    const byId = new Map((doc.materials ?? []).map((material) => [material.id, material]))
    return (materialId: string): string => {
      const material = byId.get(materialId)
      return material ? materialAttribution(material) : ''
    }
  }, [doc.materials])

  const primaryLabel = spec?.primaryLabel ?? 'Line 1'
  const secondaryLabel = spec?.secondaryLabel ?? 'Line 2'
  const recordTitle = spec?.label ?? RECORD_TITLE[kind]
  const helpTopic = HELP_TOPIC[kind]

  const sectionTitleOf = (note: ScreenNote) => doc.sections.find((section) => section.id === note.anchor.sectionId)?.title || 'Untitled section'

  if (index >= 0) {
    const note = notes[index]!
    return (
      <ScreenNoteRecord
        key="record"
        kind={kind}
        note={note}
        doc={doc}
        documentWord={documentWord}
        listTitle={node.label}
        recordTitle={recordTitle}
        recordWord={RECORD_WORD[kind]}
        helpTopic={helpTopic}
        primaryLabel={primaryLabel}
        secondaryLabel={secondaryLabel}
        holdDefault={holdDefault}
        sectionTitle={sectionTitleOf(note)}
        first={index === 0}
        last={index === notes.length - 1}
        pull={kind === 'quote-card' ? screenNoteSourcePull(note, doc.passageLinks ?? [], quotedMaterial) : null}
        sourceHelp={kind === 'quote-card' ? sourceHelpFor(note, doc, materialSource) : undefined}
        materialSource={materialSource}
        onStep={(by) => setOpenId(notes[index + by]?.id ?? note.id)}
        onClose={() => setOpenId(null)}
        onEditField={(field, value) => onEditScreenNote(note.id, field, value)}
        onSetHold={(value) => onSetScreenNoteHold(note.id, value)}
        onPull={() => onPullSourceQuote(note.id)}
        onLink={() => onLinkSourcePassage(note)}
        onOpenMaterial={onOpenMaterial}
        onRemove={() => {
          onRemoveScreenNote(note.id)
          setOpenId(null)
          notify('Removed.')
        }}
        onLocate={() => onLocateSection(note.anchor.sectionId)}
      />
    )
  }

  return (
    <InstrumentScreen
      key="list"
      title={node.label}
      back={back}
      helpTopic={helpTopic}
      rows={[
        menuAct('download', kind === 'quote-card' ? 'Download the text list' : 'Download CSV', () =>
          downloadFile(
            shownFile(doc, outgoingOf(project).numerals, (shown) =>
              kind === 'quote-card' ? quoteCardsText(shown, own.labels, own.language, own.chrome, spans) : onScreenTextCsv(shown, own.labels, own.language, own.chrome, spans),
            ),
          ),
        ),
      ]}
    >
      {notes.length === 0 ? (
        <EmptyLine>Nothing here yet.</EmptyLine>
      ) : (
        <PlainList>
          {notes.map((note) => {
            const row = kind === 'quote-card' ? quoteCardRow(note) : lowerThirdRow(note)
            return <ListRow key={note.id} title={row.title} detail={row.detail} extra={row.extra} chevron onPress={() => setOpenId(note.id)} />
          })}
        </PlainList>
      )}
    </InstrumentScreen>
  )
}

interface ScreenNoteRecordProps {
  kind: ScreenNoteKind
  note: ScreenNote
  doc: StudioDocument
  documentWord: string
  listTitle: string
  recordTitle: string
  recordWord: string
  helpTopic: string
  primaryLabel: string
  secondaryLabel: string
  holdDefault: number
  sectionTitle: string
  first: boolean
  last: boolean
  pull: ScreenNoteSourcePull | null
  sourceHelp: string | undefined
  materialSource: (materialId: string) => string
  onStep: (by: -1 | 1) => void
  onClose: () => void
  onEditField: (field: 'primary' | 'secondary' | 'quoteText', value: string) => void
  onSetHold: (holdSeconds: number | null) => void
  onPull: () => void
  onLink: () => void
  onOpenMaterial: (materialId: string) => void
  onRemove: () => void
  onLocate: () => void
}

const loadTranslations = () => import('./phoneQuoteTranslations')

function ScreenNoteRecord({
  kind,
  note,
  doc,
  documentWord,
  listTitle,
  recordTitle,
  recordWord,
  helpTopic,
  primaryLabel,
  secondaryLabel,
  holdDefault,
  sectionTitle,
  first,
  last,
  pull,
  sourceHelp,
  materialSource,
  onStep,
  onClose,
  onEditField,
  onSetHold,
  onPull,
  onLink,
  onOpenMaterial,
  onRemove,
  onLocate,
}: ScreenNoteRecordProps) {
  const edits = useWrites()
  const quotes = useExactQuotes(pull?.status === 'available')
  const link = kind === 'quote-card' ? quoteOfCard(note, doc.passageLinks) : undefined
  const translations = useFetched(link !== undefined, loadTranslations)
  const [adding, setAdding] = useState(false)
  const holdValue = note.holdSeconds ?? holdDefault
  const holdText = `${holdValue} second${holdValue === 1 ? '' : 's'}`
  if (adding && link && translations) {
    return (
      <InstrumentScreen key="add" title={translations.ADD_TRANSLATION} back={{ accessibleName: backTo(recordTitle), onBack: () => setAdding(false) }} helpTopic={helpTopic} pushed>
        <translations.QuoteLanguages link={link} onDone={() => setAdding(false)} />
      </InstrumentScreen>
    )
  }
  return (
    <InstrumentScreen
      key="record"
      title={recordTitle}
      back={{ accessibleName: backTo(listTitle), onBack: onClose }}
      helpTopic={helpTopic}
      pushed
      rows={[edits.row(menuAct(REMOVE_ROW, 'Remove', onRemove))]}
      destructive={DESTRUCTIVE_ROWS}
    >
      <FrameCard>
        {kind === 'quote-card' ? (
          <QuoteCardFrame note={note} doc={doc} materialSource={materialSource} />
        ) : (
          <LowerThirdFrame note={note} />
        )}
      </FrameCard>

      <ListGroup className="phone-note__passage">
        <ListRow title={`“${note.anchor.quote}”`} detail={sectionTitle} chevron onPress={onLocate} />
      </ListGroup>
      {note.anchor.state !== 'attached' ? (
        <p className="phone-passage__gone">These words are no longer in the {documentWord}.</p>
      ) : null}

      {kind === 'quote-card' ? (
        <>
          <div className="phone-fields">
            <PhoneField label="The quote" value={note.quoteText ?? ''} multiline onChange={(value) => onEditField('quoteText', value)} />
          </div>
          {quotes && pull?.status === 'available' ? <quotes.CardWords note={note} link={pull.link} className="phone-passage__gone" /> : null}
          {pull ? (
            <ListGroup>
              {pull.status === 'available' ? (
                <ListRow title="Pull the source’s exact words" detail={`from ${isolateAuto(pull.materialTitle)}`} tone="act" writes onPress={onPull} />
              ) : pull.status === 'no-quotation' ? (
                <ListRow title="Open the source" tone="act" onPress={() => onOpenMaterial(pull.materialId)} />
              ) : (
                <ListRow title="Link source passage" tone="act" writes onPress={onLink} />
              )}
            </ListGroup>
          ) : null}
          {translations && link ? <translations.PhoneQuoteTranslations link={link} onAdd={() => setAdding(true)} /> : null}
        </>
      ) : null}

      <div className="phone-fields">
        <PhoneField label={primaryLabel} value={note.primary} onChange={(value) => onEditField('primary', value)} />
        <PhoneField label={secondaryLabel} value={note.secondary} help={sourceHelp} onChange={(value) => onEditField('secondary', value)} />
      </div>

      <ListGroup>
        <ListRow
          title="Hold on screen"
          trailing={
            <Stepper
              value={holdText}
              decrementLabel="Shorter hold"
              incrementLabel="Longer hold"
              canDecrement={holdValue > 0.5}
              onDecrement={() => onSetHold(Math.max(0.5, round1(holdValue - 0.5)))}
              onIncrement={() => onSetHold(round1(holdValue + 0.5))}
            />
          }
        />
      </ListGroup>

      <DockedToolbar
        label={recordTitle}
        start={{ label: `Previous ${recordWord}`, onPress: () => onStep(-1), disabled: first }}
        end={{ label: `Next ${recordWord}`, onPress: () => onStep(1), disabled: last }}
      />
    </InstrumentScreen>
  )
}
