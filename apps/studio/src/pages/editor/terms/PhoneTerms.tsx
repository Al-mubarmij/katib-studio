/**
 * NAMES AND TERMS ON A PHONE (ADR 0247 P3F; the phone design's §7.15, mock 65): a plain list
 * of the project's own words and "What it is", the create button "Add a word" pushing a new
 * record with "Word or name" focused and its bar reading "New word" until the word is typed
 * (then the word, an empty one dropped on Back, `PhonePronunciation.tsx`'s own precedent); a
 * record's own two fields, "Rename in every document" as an act row dimmed until the word
 * changes, the desk's own result — a sentence, then a group of rows, each opening its document
 * — once it has run; Remove in the record's own More (red), with Undo in the notice, the
 * shared removal idiom every phone record uses (`phoneInstrument.tsx`). Built on
 * `InstrumentScreen`, `PhonePronunciation.tsx`'s own idiom for a project-level list-and-record.
 *
 * GROUNDED (the owner's rule, 2026-09-28): `onEdit` is `editProjectTerms`
 * (`StudioProvider.tsx`) — documented there as "`editProjectBrief`'s twin", the SAME
 * `commitSnapshot` door P3E already traced. `onRenameEverywhere` is `renameTermEverywhere`
 * (ADR 0225), an ALREADY-SHIPPED two-branch engine (`changeEveryDocumentInTheJob`): the open
 * document goes through that same ordinary edit door, so Undo takes it back; every other
 * document in the job is read, changed and saved straight to the repository with its own
 * restorable version — a fact `changedInTheJob`'s own sentence (`commandFacts.ts`) already
 * tells the writer, reused verbatim below rather than said a second way (ADR 0046). Nothing
 * here opens a second save path, a second undo path, or invents a multi-document mechanism of
 * its own: it calls the desk's own functions unchanged.
 *
 * A record also holds the name's other spellings and every place the job writes it (ADR 0257
 * VD-2, `PhoneTermPlaces.tsx`). A place opens its document at those words; Back returns here,
 * that place marked and in view. Which record is open is the shell's (`open`), so it outlives
 * the visit.
 */
import { Suspense, useEffect, useRef, useState, type ComponentProps, type ComponentType } from 'react'
import { addLexiconEntry, isBlankLexiconEntry, removeLexiconEntry, updateLexiconEntry, type LexiconEntry, type TermRenamePlace } from '@katib/core'
import { changedInTheJob, placesChanged } from '@/shared/commandFacts'
import { CreateButton } from '@/pages/phone/CreateButton'
import { FailedLine } from '@/shared/NoticeToast'
import { PhoneField } from '@/shared/phone/controls'
import { DockedToolbar } from '@/shared/phone/DockedToolbar'
import { backTo } from '@/shared/phone/phoneWords'
import { ListRow, PlainList } from '@/shared/phone/rows'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { DESTRUCTIVE_ROWS, EmptyLine, InstrumentScreen, REMOVE_ROW, menuAct, useRemovalNotice } from '../deliverables/phoneInstrument'
import type { PhoneTermPlaces } from './PhoneTermPlaces'
import type { TermsViewProps } from './TermsView'

export interface PhoneTermsSeam {
  /** Back from the list: the project's own screen. */
  back: TopBarBack
}

export interface PhoneTermsProps extends TermsViewProps {
  phone: PhoneTermsSeam
  /**
   * A record's other spellings and places, fetched as the first record opens (`TermsView.tsx`
   * holds the import, beside this screen's own, so what the two share is listed once).
   */
  Places: ComponentType<ComponentProps<typeof PhoneTermPlaces>>
}

const NEW_WORD = 'New word'
const LIST_TITLE = 'Names and terms'

export function PhoneTerms(props: PhoneTermsProps) {
  const { entries, onEdit, mintId, open, onOpen, phone } = props
  // The word each row held when this page's own visit began — the desk's own seed
  // (`TermsView.tsx`), kept here at the SAME scope: this component stays mounted while the
  // list and every one of its records show, so the map survives a visit to one record, back,
  // and on to another, and resets only when the writer leaves Names and terms entirely.
  const spelledInDocuments = useRef(new Map<string, string>(open?.was ? [[open.id, open.was]] : []))
  const wordInDocuments = (entry: LexiconEntry): string => {
    const known = spelledInDocuments.current.get(entry.id)
    if (known !== undefined) return known
    spelledInDocuments.current.set(entry.id, entry.word)
    return entry.word
  }

  const openId = open?.id
  const setOpenId = (id: string | null) => onOpen?.(id === null ? null : { id })
  // The word made from the create button, focused on open and dropped if it stays empty.
  const [newId, setNewId] = useState<string | null>(null)
  const index = entries.findIndex((entry) => entry.id === openId)
  const notify = useRemovalNotice()

  const add = () => {
    const id = mintId()
    onEdit((current) => addLexiconEntry(current, id))
    setNewId(id)
    setOpenId(id)
  }
  const close = () => {
    const open = entries.find((entry) => entry.id === openId)
    if (open && open.id === newId && isBlankLexiconEntry(open)) {
      onEdit((current) => removeLexiconEntry(current, open.id))
    }
    setNewId(null)
    setOpenId(null)
  }

  if (index >= 0) {
    const entry = entries[index]!
    return (
      <TermRecord
        key="record"
        terms={props}
        entry={entry}
        was={wordInDocuments(entry).trim()}
        onRenamed={(to) => spelledInDocuments.current.set(entry.id, to)}
        onCommitWord={(word) => {
          // A word ADDED on this visit is drawn blank, so its seed is blank too; the first
          // spelling committed (the field loses focus with a word in it) becomes the seed,
          // as on the desk (`TermsView.tsx`'s own note, the walkthrough of 2026-09-11).
          if (word && !spelledInDocuments.current.get(entry.id)) spelledInDocuments.current.set(entry.id, word)
        }}
        first={index === 0}
        last={index === entries.length - 1}
        focusWord={entry.id === newId}
        onStep={(by) => setOpenId(entries[index + by]?.id ?? entry.id)}
        onClose={close}
        onEditWord={(word) => onEdit((current) => updateLexiconEntry(current, entry.id, { word }), `lexicon:${entry.id}:word`)}
        onEditNote={(note) => onEdit((current) => updateLexiconEntry(current, entry.id, { note }), `lexicon:${entry.id}:note`)}
        onRemove={() => {
          onEdit((current) => removeLexiconEntry(current, entry.id))
          setNewId(null)
          setOpenId(null)
          notify(entry.word.trim() ? `Removed "${entry.word.trim()}".` : 'Removed the word.')
        }}
      />
    )
  }

  return (
    <InstrumentScreen title={LIST_TITLE} back={phone.back} helpTopic="names-and-terms">
      {entries.length === 0 ? (
        <EmptyLine>Nothing here yet.</EmptyLine>
      ) : (
        <PlainList>
          {entries.map((entry) => (
            <ListRow
              key={entry.id}
              title={entry.word.trim() || NEW_WORD}
              detail={entry.note?.trim() || undefined}
              chevron
              onPress={() => setOpenId(entry.id)}
            />
          ))}
        </PlainList>
      )}
      <CreateButton label="Add a word" onPress={add} />
    </InstrumentScreen>
  )
}

interface TermRecordProps {
  terms: PhoneTermsProps
  entry: LexiconEntry
  /** The word as the documents still spell it — the rename's own "from". */
  was: string
  /** The rename landed: re-seed with the word that is now in the documents. */
  onRenamed: (to: string) => void
  /** The field lost focus holding this word. */
  onCommitWord: (word: string) => void
  first: boolean
  last: boolean
  /** A fresh record from the create button: focus "Word or name" once. */
  focusWord: boolean
  onStep: (by: -1 | 1) => void
  onClose: () => void
  onEditWord: (word: string) => void
  onEditNote: (note: string) => void
  onRemove: () => void
}

function TermRecord({
  terms,
  entry,
  was,
  onRenamed,
  onCommitWord,
  first,
  last,
  focusWord,
  onStep,
  onClose,
  onEditWord,
  onEditNote,
  onRemove,
}: TermRecordProps) {
  const { onRenameEverywhere, onOpenDocument, openDocumentId } = terms
  const wordRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)
  const noteRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)
  const [running, setRunning] = useState(false)
  const [lastRename, setOutcome] = useState<{ entryId: string; from: string; changed: readonly TermRenamePlace[]; failure: string | null } | null>(null)

  // The arrows step to another word on this same screen; what a rename did stays with its own.
  const outcome = lastRename?.entryId === entry.id ? lastRename : null

  // A new record opens with "Word or name" focused (§7.15), once.
  useEffect(() => {
    if (focusWord) wordRef.current?.focus()
  }, [focusWord])

  const now = entry.word.trim()
  const canRename = was.length > 0 && now.length > 0 && was !== now
  const name = now || NEW_WORD

  const rename = () => {
    if (!onRenameEverywhere) return
    setRunning(true)
    setOutcome(null)
    void onRenameEverywhere(was, now).then(
      ({ changed, failure }) => {
        // A run that could not read the job changed nothing: the documents still spell the old word.
        if (changed.length > 0 || failure === null) onRenamed(now)
        setOutcome({ entryId: entry.id, from: was, changed, failure })
        setRunning(false)
      },
      () => setRunning(false),
    )
  }

  return (
    <InstrumentScreen
      key="record"
      title={name}
      back={{ accessibleName: backTo(LIST_TITLE), onBack: onClose }}
      helpTopic="names-and-terms"
      pushed
      rows={[menuAct(REMOVE_ROW, `Remove ${now || 'this word'}`, onRemove)]}
      destructive={DESTRUCTIVE_ROWS}
    >
      <div className="phone-fields">
        <PhoneField
          label="Word or name"
          value={entry.word}
          inputRef={wordRef}
          enterKeyHint="next"
          onChange={onEditWord}
          onBlur={() => onCommitWord(now)}
          onReturn={() => noteRef.current?.focus()}
        />
        <PhoneField
          label="What it is"
          value={entry.note ?? ''}
          inputRef={noteRef}
          enterKeyHint="done"
          onChange={onEditNote}
          onReturn={() => noteRef.current?.blur()}
        />
      </div>

      <Suspense fallback={null}>
        <terms.Places {...terms} key={entry.id} entry={entry} was={was} renamed={outcome}>
          <ListRow title="Rename in every document" tone="act" disabled={!canRename || running} onPress={rename} />

          {/* What could not be done, under the act it was run from (ADR 0237 C-4), above what did change. */}
          <FailedLine why={outcome?.failure} className="phone-failed" />
          {outcome && (outcome.failure === null || outcome.changed.length > 0) ? (
            <div role="status" className="phone-fields">
              <p className="w-note phone-terms__result">
                {outcome.changed.length === 0
                  ? `"${outcome.from}" is not in any document.`
                  : changedInTheJob(outcome.changed, openDocumentId)}
              </p>
              {outcome.changed.length > 0 ? (
                <PlainList label="Where it changed">
                  {outcome.changed.map((place) => (
                    <ListRow
                      key={place.id}
                      title={place.title || 'Untitled'}
                      detail={placesChanged(place.count)}
                      chevron
                      onPress={() => onOpenDocument?.(place.id)}
                    />
                  ))}
                </PlainList>
              ) : null}
            </div>
          ) : null}
        </terms.Places>
      </Suspense>

      <DockedToolbar
        label={name}
        start={{ label: 'Previous word', onPress: () => onStep(-1), disabled: first }}
        end={{ label: 'Next word', onPress: () => onStep(1), disabled: last }}
      />
    </InstrumentScreen>
  )
}
