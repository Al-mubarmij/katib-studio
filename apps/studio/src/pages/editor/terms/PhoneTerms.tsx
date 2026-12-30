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
 *
 * The merge of two names and the split are the desk's own acts (`termActs.tsx`, ADR 0257 VD-3),
 * with Undo in the notice, as after a removal: this record's bar has none.
 */
import { quotesApart } from '@katib/ui'
import { Suspense, useEffect, useRef, useState, type ComponentProps, type ComponentType } from 'react'
import { addLexiconEntry, isBlankLexiconEntry, removeLexiconEntry, updateLexiconEntry, type LexiconEntry } from '@katib/core'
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
import { useTermActs, type TermActs } from './termActs'
import type { TermsViewProps } from './TermsView'
import { useWrites } from '@/shared/projectLimit'

export interface PhoneTermsSeam {
  /** Back from the list: the project's own screen. */
  back: TopBarBack
  /** Back from a record opened from another page, a prep sheet's, and not from the list. */
  fromRecord?: TopBarBack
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
  const acts = useTermActs(props)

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
    acts.settle()
    setOpenId(null)
  }

  if (index >= 0) {
    const entry = entries[index]!
    return (
      <TermRecord
        key="record"
        terms={props}
        entry={entry}
        acts={acts}
        first={index === 0}
        last={index === entries.length - 1}
        focusWord={entry.id === newId}
        focusNote={open?.from !== undefined && open.place === undefined}
        notify={notify}
        onStep={(by) => setOpenId(entries[index + by]?.id ?? entry.id)}
        back={phone.fromRecord ?? { accessibleName: backTo(LIST_TITLE), onBack: close }}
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
  acts: TermActs
  first: boolean
  last: boolean
  /** A fresh record from the create button: focus "Word or name" once. */
  focusWord: boolean
  /** A name just split out: focus "What it is" once. */
  focusNote: boolean
  /** The notice of an act that is taken back from it, with its Undo. */
  notify: (text: string) => void
  onStep: (by: -1 | 1) => void
  back: TopBarBack
  onEditWord: (word: string) => void
  onEditNote: (note: string) => void
  onRemove: () => void
}

function TermRecord({
  terms,
  entry,
  acts,
  first,
  last,
  focusWord,
  focusNote,
  notify,
  onStep,
  back,
  onEditWord,
  onEditNote,
  onRemove,
}: TermRecordProps) {
  const edits = useWrites()
  const { onOpenDocument, openDocumentId } = terms
  const wordRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)
  const noteRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)
  const outcome = acts.outcome(entry)
  const says = acts.offer(entry)

  // A new record opens with "Word or name" focused (§7.15), once.
  useEffect(() => {
    if (focusWord) wordRef.current?.focus()
  }, [focusWord])
  // The same screen shows the name split out of the one before it, so it is asked of each.
  useEffect(() => {
    if (focusNote) noteRef.current?.focus()
  }, [focusNote, entry.id])

  const now = entry.word.trim()
  const name = now || NEW_WORD

  return (
    <InstrumentScreen
      key="record"
      title={name}
      back={back}
      helpTopic="names-and-terms"
      pushed
      rows={[edits.row(menuAct(REMOVE_ROW, `Remove ${now || 'this word'}`, onRemove))]}
      destructive={DESTRUCTIVE_ROWS}
    >
      <div className="phone-fields">
        <PhoneField
          label="Word or name"
          value={entry.word}
          inputRef={wordRef}
          enterKeyHint="next"
          onChange={onEditWord}
          onBlur={() => acts.commitWord(entry)}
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
        <terms.Places
          {...terms}
          key={entry.id}
          entry={entry}
          acts={acts}
          onSplit={(spelling) => notify(`Split “${spelling}” out of “${name}”.`)}
        >
          <ListRow title="Rename in every document" tone="act" disabled={!acts.canRename(entry)} writes onPress={() => acts.rename(entry)} />

          {says === null ? null : (
            <>
              <p className="w-note phone-terms__merge" role="status">
                {says}
              </p>
              <ListRow
                title="Merge"
                tone="act"
                label={`Merge: ${name}`}
                writes
                onPress={() => {
                  acts.merge(entry)
                  notify(`Merged into “${name}”.`)
                }}
              />
            </>
          )}

          {/* What could not be done, under the act it was run from (ADR 0237 C-4), above what did change. */}
          <FailedLine why={outcome?.failure} className="phone-failed" />
          {outcome && !outcome.left && (outcome.failure === null || outcome.changed.length > 0) ? (
            <div role="status" className="phone-fields">
              <p className="w-note phone-terms__result">
                {outcome.changed.length === 0
                  ? quotesApart(`"${outcome.from}" is not in any document.`)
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
