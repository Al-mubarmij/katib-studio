/**
 * A COMMENT'S FIELD, WITH "@" FOR THE PROJECT'S PEOPLE (ADR 0237 C-4; ADR 0236 §1.10).
 *
 * In a comment or a reply of a shared project, typing `@` lists the project's members by name;
 * choosing one puts `@Name` in the text and records the person on what is being written, so the
 * server can email them (`apps/share/src/commentNotices.ts`). Anywhere else — a writer's own
 * project, a viewer — the field is a plain field and `@` is a character.
 *
 * Precedent: `reference/patterns/mentioning-someone-without-access.md` — row 2, the people
 * suggested as a name or address is typed after @, a click putting the name in the comment;
 * row 3, the person in the text; Steps 1 and 2, the matches listed and the name chosen. The
 * list is the studio's one caret-hung listbox, `AtMenu` (ADR 0145; `patterns.test.ts` names it
 * the home of that pattern), hung under the field rather than a caret in the manuscript, and
 * the field keeps the keyboard, as the manuscript does. On a phone the caller hands in its
 * `personRow`: the list as wide as the field and above it, each person the phone's own row (the
 * Comments sheet, `pages/phone/commentsSheet.tsx`). Someone named who cannot open the
 * project: their address stays in the text as it was typed, and the record's Steps 3 puts the
 * ask at the moment the comment is posted (S-15): the studio's comment and reply actions open
 * Share with the address in it (`features/sharing/askToShare.ts`), whichever field posted it.
 */
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState, type TextareaHTMLAttributes } from 'react'
import type { CommentAuthor } from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'
import type { ProjectPerson } from '@/features/sharing/sharingClient'
import { AtMenu, filterAtMenuRows, type AtMenuForm } from './canvas/AtMenu'
import type { AtMenuBox } from './canvas/atTrigger'
import type { AtMenuOpen } from './canvas/useProseCanvas'
import type { MenuBarAction } from './MenuBar'

/** The longest name or address the list filters by; anything longer is ordinary text. */
const MAX_QUERY = 64

/** A list row that is a typed address, not one of the project's people. */
const ADDRESS_ROW = 'address:'

/** The `@` the caret is in, and what has been typed after it, or `null`. The `@` starts the
 *  text or follows a space: one inside a word (the middle of an address) opens nothing, so
 *  an address typed after `@` is the query whole. */
export function mentionTrigger(text: string, caret: number): { start: number; query: string } | null {
  const before = text.slice(0, caret)
  for (let at = before.lastIndexOf('@'); at !== -1; at = at === 0 ? -1 : before.lastIndexOf('@', at - 1)) {
    if (at > 0 && !/\s/.test(before[at - 1]!)) continue
    const query = before.slice(at + 1)
    if (query.length > MAX_QUERY || /\n|\s\s/.test(query)) return null
    return { start: at, query }
  }
  return null
}

/** The people chosen whose `@Name` is still in the text, each once. */
export function mentionsIn(text: string, chosen: readonly CommentAuthor[]): CommentAuthor[] {
  const seen = new Set<string>()
  return chosen.filter((person) => {
    if (seen.has(person.id) || !text.includes(`@${person.name}`)) return false
    seen.add(person.id)
    return true
  })
}

export interface MentionFieldProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange'> {
  value: string
  onValueChange: (text: string) => void
  /** A person was chosen from the list: their name is in the text now. */
  onMention: (person: CommentAuthor) => void
  /** A phone's list (§6.11): each person drawn as the phone's row, the list as wide as the field. */
  personRow?: (person: ProjectPerson, active: boolean) => ReturnType<AtMenuForm['option']>
}

/**
 * The field. Outside a shared project, and for a viewer, it is only the textarea; the list and
 * everything it loads come into play at the first `@` typed in a shared project.
 */
export const MentionField = forwardRef<HTMLTextAreaElement, MentionFieldProps>(function MentionField(
  { value, onValueChange, onMention, onKeyDown, onSelect, onBlur, personRow, ...rest },
  ref,
) {
  const { activeProject, liveRole, liveMe } = useStudio()
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  useImperativeHandle(ref, () => fieldRef.current!, [])
  const sharedId = liveRole !== null ? (activeProject?.sharedId ?? null) : null
  const [people, setPeople] = useState<{ sharedId: string; list: ProjectPerson[]; addressesNamed: (text: string) => string[] } | null>(null)
  const loading = useRef<string | null>(null)
  const [caret, setCaret] = useState<number | null>(null)
  /** The field's box when the caret last moved: the list hangs under it. */
  const [anchor, setAnchor] = useState<{ left: number; top: number; bottom: number; width: number } | null>(null)
  /** The `@` the list was closed on (Escape, or a name chosen), shut until a new `@`. */
  const [dismissedAt, setDismissedAt] = useState<number | null>(null)
  const box = useRef<AtMenuBox>({ onKey: null }).current

  const load = useCallback(
    async (id: string) => {
      if (loading.current === id) return
      loading.current = id
      const [{ fetchPeople }, { addressesNamed }] = await Promise.all([import('@/features/sharing/sharingClient'), import('@/features/sharing/askToShare')])
      const answer = await fetchPeople(id)
      loading.current = null
      if (answer) setPeople({ sharedId: id, list: answer.people, addressesNamed })
    },
    [],
  )

  const trigger = sharedId !== null && caret !== null ? mentionTrigger(value, caret) : null
  // The project's people are asked for at the first `@`, and once per project.
  const wanted = trigger !== null && (people === null || people.sharedId !== sharedId) ? sharedId : null
  useEffect(() => {
    if (wanted !== null) void load(wanted)
  }, [wanted, load])
  const list = people && people.sharedId === sharedId ? people.list : null

  const others = (list ?? []).filter((person) => person.userId !== liveMe?.id)
  // A whole address typed after `@` that is no one's here is suggested as itself, as Docs suggests
  // a person by their address (the record's row 2); it goes in the text, and posting the comment
  // asks to share with it (S-15, `features/sharing/askToShare.ts`).
  const typed = trigger && list ? (people!.addressesNamed(`@${trigger.query}`)[0] ?? null) : null
  const outside =
    typed !== null && typed === trigger?.query && !(list ?? []).some((person) => person.email.toLowerCase() === typed.toLowerCase()) ? typed : null
  const rows: MenuBarAction[] = [
    ...others.map((person): MenuBarAction => ({ kind: 'action', id: `person:${person.userId}`, label: person.name, run: () => {} })),
    ...(outside ? [{ kind: 'action' as const, id: `${ADDRESS_ROW}${outside}`, label: outside, run: () => {} }] : []),
  ]
  /** The phone's row for a list row: the person, or the typed address on one line. */
  const personOf = (id: string): ProjectPerson =>
    id.startsWith(ADDRESS_ROW)
      ? { userId: '', name: id.slice(ADDRESS_ROW.length), email: '', role: 'viewer' }
      : others.find((one) => `person:${one.userId}` === id)!
  // A list with nothing in it after a space is a sentence, not a name: it stays shut.
  const matches = trigger ? filterAtMenuRows(rows, trigger.query) : []
  const shut = trigger === null || list === null || trigger.start === dismissedAt || (trigger.query.includes(' ') && matches.length === 0)
  const open: AtMenuOpen | null = shut || anchor === null ? null : { char: '@', query: trigger.query, held: false, caret: anchor }

  /** Puts `inserted` where the `@` and its query are, the caret after it, and shuts the list. */
  const replaceTrigger = (inserted: string) => {
    if (!trigger || caret === null) return
    const next = `${value.slice(0, trigger.start)}${inserted} ${value.slice(caret)}`
    const at = trigger.start + inserted.length + 1
    onValueChange(next)
    setDismissedAt(trigger.start)
    setCaret(at)
    requestAnimationFrame(() => {
      fieldRef.current?.focus()
      fieldRef.current?.setSelectionRange(at, at)
    })
  }

  const choose = (item: MenuBarAction) => {
    if (item.id.startsWith(ADDRESS_ROW)) {
      replaceTrigger(`@${item.id.slice(ADDRESS_ROW.length)}`)
      return
    }
    const person = others.find((one) => `person:${one.userId}` === item.id)
    if (!person) return
    replaceTrigger(`@${person.name}`)
    onMention({ id: person.userId, name: person.name })
  }

  const readCaret = () => {
    const element = fieldRef.current
    if (!element) return
    setCaret(element.selectionStart)
    const rect = element.getBoundingClientRect()
    setAnchor({ left: rect.left, top: rect.top, bottom: rect.bottom, width: rect.width })
  }

  return (
    <>
      <textarea
        {...rest}
        ref={fieldRef}
        value={value}
        onChange={(event) => {
          onValueChange(event.target.value)
          readCaret()
          if (dismissedAt !== null && event.target.value[dismissedAt] !== '@') setDismissedAt(null)
        }}
        onSelect={(event) => {
          readCaret()
          onSelect?.(event)
        }}
        onKeyDown={(event) => {
          // A key the list takes (arrows, Enter, Tab, Escape) is the list's alone.
          if (open && box.onKey?.(event.key)) {
            event.preventDefault()
            event.stopPropagation()
            return
          }
          onKeyDown?.(event)
        }}
        onBlur={(event) => {
          setCaret(null)
          onBlur?.(event)
        }}
      />
      {open && (
        <AtMenu
          open={open}
          build={() => ({ label: 'People', items: rows })}
          box={box}
          editorEl={fieldRef.current}
          onChoose={choose}
          onDismiss={() => setDismissedAt(trigger?.start ?? null)}
          form={
            personRow && anchor
              ? { width: anchor.width, option: (row, active) => personRow(personOf(row.id), active) }
              : undefined
          }
        />
      )}
    </>
  )
})
