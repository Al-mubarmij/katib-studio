/**
 * WHAT A NAME'S PAGE, ITS ROW IN THE LIST AND ITS RECORD ON A PHONE CAN DO TO IT, once for the
 * three (ADR 0046): the rename in every document (ADR 0225), the merge of two names that are one,
 * and a spelling split out as a name of its own (ADR 0257 VD-3).
 *
 * A MERGE IS OFFERED WHEN THE LIST SAYS SO, read each time it is drawn and never kept: another
 * entry shares a spelling with this one (`sharedSpellings`, core). The sentence stands before any
 * press, as the Keywords page's does (ADR 0229 §2). The entry the act is on stays; the other
 * folds into it. A rename pressed while the sentence stands does the same merge with it, so the
 * list never holds a name twice after either.
 *
 * ONE STEP OF UNDO EACH: Merge and the split are one edit of the list; the rename's merge and
 * the open document's change are one step of the ledger (`changeEveryDocumentInTheJob`).
 *
 * Precedent: `reference/patterns/two-names-into-one.md`: Logseq's rename onto a page that exists,
 * said before the press as the Keywords page says it, and MusicBrainz's split; the spelling's
 * menu is the one a keyword's chip opens in Properties.
 */
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { mergeLexiconEntries, sharedSpellings, splitLexiconSpelling, updateLexiconEntry, type LexiconEntry, type SharedSpelling } from '@katib/core'
import { Bidi } from '@katib/ui'
import type { Place } from '@katib/core/projectPlaces'
import type { ChangeEveryDocument } from '@/features/session/StudioProvider'
import { ChevronDownIcon } from '@/shared/icons'
import { namesIsolated } from '@/shared/FactsDot'
import { ContextMenu } from '../ContextMenu'
import { KeywordField, type KeywordFieldWords } from '../KeywordField'
import type { RenameOutcome } from './TermRenameResult'
import type { TermsViewProps } from './TermsView'
import { useWrites } from '@/shared/projectLimit'

export interface TermActs {
  /** The word as the documents still spell it. */
  was: (entry: LexiconEntry) => string
  /** The word's field lost focus holding what it holds now. */
  commitWord: (entry: LexiconEntry) => void
  canRename: (entry: LexiconEntry) => boolean
  /** Rename it in every document, merging it where a merge is offered. */
  rename: (entry: LexiconEntry) => void
  /** Change one of its forms to its word in every document, and no other form (`useTermForms`). */
  /** What a rename changes, and to what: the one that waits, or the last one, whose places left can still be
   *  ticked. Null where the word is as it was and nothing was renamed. */
  renames: (entry: LexiconEntry) => { from: string; to: string } | null
  /** The places ticked among those it leaves (`NotRenamed.tsx`), which change with the rest. */
  ticked: (entry: LexiconEntry) => readonly Place[]
  tick: (entry: LexiconEntry, places: readonly Place[]) => void
  changeForm: (entry: LexiconEntry, from: string, change: ChangeEveryDocument) => void
  /** What the last rename did, if it was this entry's. */
  outcome: (entry: LexiconEntry) => RenameOutcome | null
  /** Put away what the last rename did: a phone's record is left. */
  settle: () => void
  /** The sentence for a merge this entry can make, or null. */
  offer: (entry: LexiconEntry) => ReactNode
  /** The same, in the list: once for the names it is about. */
  offerInList: (entry: LexiconEntry) => ReactNode
  merge: (entry: LexiconEntry) => void
  spell: (entry: LexiconEntry, spelling: string) => void
  /** Take a spelling off. */
  unspell: (entry: LexiconEntry, spelling: string) => void
  /** Make a spelling a name of its own, and open its page. */
  split: (entry: LexiconEntry, spelling: string) => void
}

export function useTermActs({ entries, onEdit, mintId, onRenameEverywhere, open, onOpen }: TermsViewProps): TermActs {
  /**
   * The word each row held when this page first drew it, which is what the documents still
   * spell, because the list is written through as the writer types. The rename needs both words,
   * and without this the old one would be gone by the time it is pressed. A row renamed is
   * re-seeded with the word that landed. A row ADDED on this visit is drawn blank, so its seed is
   * blank too; the first spelling the writer commits (the field loses focus with a word in it)
   * becomes the seed, because that is the spelling they will go on to put in the prose or have
   * already put there. Found by the walkthrough of 2026-09-11: without this, a word added and
   * then corrected in one visit could never be renamed, and the control stayed grey.
   */
  const spelled = useRef(new Map<string, string>(open?.was ? [[open.id, open.was]] : []))
  /** What a rename that merged changed from: one of the entry's spellings, until Undo takes the
   *  merge back and the open document spells it that way again. */
  const mergedFrom = useRef(new Map<string, string>())
  const was = (entry: LexiconEntry): string => {
    const from = mergedFrom.current.get(entry.id)
    if (from !== undefined && !entry.aliases?.includes(from)) return from
    const known = spelled.current.get(entry.id)
    if (known !== undefined) return known.trim()
    spelled.current.set(entry.id, entry.word)
    return entry.word.trim()
  }

  const [running, setRunning] = useState<string | null>(null)
  const [outcome, setOutcome] = useState<RenameOutcome | null>(null)

  const changed = (entry: LexiconEntry) => was(entry) !== entry.word.trim()
  // Nothing to rename until the writer has changed the word, and never TO a blank: emptying the
  // field here would take the name out of the prose, which is a deletion nobody asked for.
  const waits = (entry: LexiconEntry) => changed(entry) && was(entry) !== '' && entry.word.trim() !== ''
  const [ticks, setTicks] = useState<{ of: string; places: readonly Place[] } | null>(null)
  const renames = (entry: LexiconEntry) => {
    if (waits(entry)) return { from: was(entry), to: entry.word.trim() }
    // A form changed to the name's word is no rename of it: its other places are listed as forms.
    return outcome?.entryId === entry.id && outcome.to === entry.word.trim() && outcome.changed.length > 0 ? { from: outcome.from, to: outcome.to } : null
  }
  const tickedOf = (entry: LexiconEntry): readonly Place[] => {
    const now = renames(entry)
    return now && ticks?.of === `${entry.id} ${now.from}` ? ticks.places : []
  }
  const canRename = (entry: LexiconEntry) => (waits(entry) || tickedOf(entry).length > 0) && running !== entry.id

  const merged = (id: string) => (current: readonly LexiconEntry[]) => mergeLexiconEntries(current, id, was)

  const rename = (entry: LexiconEntry) => {
    const now = renames(entry)
    if (!onRenameEverywhere || !now) return
    const { id } = entry
    const { from, to } = now
    const places = tickedOf(entry)
    const merging = sharedSpellings(entries, id).length > 0
    setRunning(id)
    setOutcome(null)
    const change = places.length > 0 ? import('./passedByRename').then(({ renameWith }): ChangeEveryDocument => (rows) => renameWith(rows, from, to, places)) : Promise.resolve(undefined)
    void change.then((exact) => onRenameEverywhere(from, to, merging ? merged(id) : undefined, exact)).then(
      ({ changed, failure }) => {
        // A run that could not read the job changed nothing: the documents still spell the old word.
        if (changed.length > 0 || failure === null) {
          spelled.current.set(id, to)
          if (merging) mergedFrom.current.set(id, from)
        }
        setTicks(null)
        setOutcome({ entryId: id, from, to, changed, failure })
        setRunning(null)
      },
      () => setRunning(null),
    )
  }

  const changeForm = ({ id, word }: LexiconEntry, from: string, change: ChangeEveryDocument) => {
    if (!onRenameEverywhere) return
    setRunning(id)
    setOutcome(null)
    void onRenameEverywhere(from, word.trim(), undefined, change)
      .then(({ changed, failure }) => setOutcome({ entryId: id, from, changed, failure }))
      .finally(() => setRunning(null))
  }

  /** A spelling taken from a name is no longer what a rename of it would change. */
  const letGo = (entry: LexiconEntry, spelling: string) => {
    if (was(entry) === spelling) spelled.current.set(entry.id, entry.word)
    if (mergedFrom.current.get(entry.id) === spelling) mergedFrom.current.delete(entry.id)
  }

  // The name whose page shows is gone, by an undo of the split that made it or by someone else:
  // the page it came from shows, or the list.
  useLayoutEffect(() => {
    if (!open || entries.some((entry) => entry.id === open.id)) return
    onOpen?.(open.from !== undefined && entries.some((entry) => entry.id === open.from) ? { id: open.from } : null)
  }, [entries, open, onOpen])

  const offer = (entry: LexiconEntry) => mergeSentence(sharedSpellings(entries, entry.id))

  return {
    was,
    commitWord: ({ id, word }) => {
      if (word.trim() && !spelled.current.get(id)) spelled.current.set(id, word.trim())
    },
    canRename,
    renames,
    ticked: tickedOf,
    tick: (entry, places) => setTicks({ of: `${entry.id} ${renames(entry)?.from}`, places }),
    rename,
    changeForm,
    outcome: (entry) => (outcome?.entryId === entry.id ? outcome : null),
    settle: () => setOutcome(null),
    offer,
    offerInList: (entry) => {
      const others = sharedSpellings(entries, entry.id).map((shared) => shared.entry)
      const said = changed(entry) || !others.some((other) => changed(other) || entries.indexOf(other) > entries.indexOf(entry))
      return said ? offer(entry) : null
    },
    merge: (entry) => {
      // After an undone rename the documents spell the old word again, and still do after this.
      spelled.current.set(entry.id, was(entry))
      mergedFrom.current.delete(entry.id)
      onEdit(merged(entry.id))
    },
    spell: ({ id }, spelling) =>
      onEdit((current) => updateLexiconEntry(current, id, { aliases: [...(current.find((entry) => entry.id === id)?.aliases ?? []), spelling] })),
    unspell: (entry, spelling) => {
      letGo(entry, spelling)
      onEdit((current) =>
        updateLexiconEntry(current, entry.id, { aliases: (current.find((other) => other.id === entry.id)?.aliases ?? []).filter((other) => other !== spelling) }),
      )
    },
    split: (entry, spelling) => {
      const id = mintId()
      letGo(entry, spelling)
      onEdit((current) => splitLexiconSpelling(current, entry.id, spelling, id))
      onOpen?.({ id, from: entry.id })
    },
  }
}

/** What the page says of the names that are about to become one, or null where none is. */
function mergeSentence(shared: readonly SharedSpelling[]): ReactNode {
  if (shared.length === 0) return null
  const facts = new Set(
    shared.map(({ entry, spelling, isName }) =>
      isName ? `“${spelling}” is already a name here` : `“${spelling}” is already a spelling of “${entry.word.trim()}”`,
    ),
  )
  const said = [...facts].join(' and ')
  const count = shared.length + 1
  return namesIsolated(
    count === 2 ? `${said}, so the two become one.` : count === 3 ? `${said}, so the three become one.` : `${said}, so the ${count} become one.`,
  )
}

/** The sentence and its Merge, on the desk: under the acts of the name's page or of its row. */
export function TermMerge({ says, name, onMerge }: { says: ReactNode; name: string; onMerge: () => void }) {
  const edits = useWrites()
  return says === null ? null : (
    <div className="tm-merge">
      <p className="w-note" role="status">
        {says}
      </p>
      <button
        type="button"
        className="ed-control tm-btn"
        aria-label={`Merge: ${name}`}
        {...edits.press((event) => {
          // The button goes with the merge, so the keyboard goes to the name that is left.
          event.currentTarget.closest('.tm-row, .tm-view')?.querySelector<HTMLInputElement>('input')?.focus()
          onMerge()
        })}
      >
        Merge
      </button>
    </div>
  )
}

/** The words of `KeywordField` where it holds a name's other spellings. */
const spellingWords = (name: string): KeywordFieldWords => ({
  chip: '+ spelling',
  hint: 'Spelling…',
  add: `Add a spelling of ${name}`,
  remove: (spelling) => `Remove the spelling ${spelling}`,
})

/**
 * A name's other spellings, "Also written": the studio's chips, and on each its own menu, which
 * holds the split. The menu opens under the chip and not at the pointer, for a press from the
 * keyboard has no pointer.
 */
export function SpellingsField({
  entry,
  name,
  listId,
  acts,
  onSplit,
}: {
  entry: LexiconEntry
  /** What the name is called to a screen reader. */
  name: string
  listId: string
  acts: TermActs
  onSplit?: (spelling: string) => void
}) {
  const edits = useWrites()
  const [menu, setMenu] = useState<{ spelling: string; anchor: HTMLElement } | null>(null)
  const under = menu?.anchor.getBoundingClientRect()
  return (
    <>
      <KeywordField
        keywords={entry.aliases ?? []}
        suggestions={[]}
        subject={name}
        listId={listId}
        words={spellingWords(name)}
        onAdd={(spelling) => acts.spell(entry, spelling)}
        onRemove={(spelling) => acts.unspell(entry, spelling)}
        renderKeyword={(spelling) => (
          <button
            type="button"
            className="ed-thread-label"
            aria-haspopup="menu"
            aria-expanded={menu?.spelling === spelling}
            onClick={(event) => setMenu({ spelling, anchor: event.currentTarget })}
          >
            <Bidi>{spelling}</Bidi>
            <ChevronDownIcon size={14} />
          </button>
        )}
      />
      {menu && under ? (
        <ContextMenu
          label={menu.spelling}
          x={document.documentElement.dir === 'rtl' ? under.right : under.left}
          y={under.bottom}
          anchor={menu.anchor}
          onClose={() => setMenu(null)}
          items={[
            edits.row({
              kind: 'action',
              id: 'split',
              label: 'Split into a separate name',
              run: () => {
                acts.split(entry, menu.spelling)
                onSplit?.(menu.spelling)
              },
            }),
          ]}
        />
      ) : null}
    </>
  )
}
