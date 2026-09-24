/**
 * A COMMENT'S FIELD, WITH "@" FOR THE PROJECT'S PEOPLE (S-9; ADR 0236 §1.10).
 *
 * In a comment or a reply of a shared project, typing `@` offers the project's members by name;
 * choosing one puts `@Name` in the text and records the person on what is being written, so the
 * server can email them (`apps/share/src/commentNotices.ts`). An email address typed after `@`
 * that is nobody in the project offers to share the project with it at Commenter, through the
 * Share dialog's own route (S-5's `addPeople`), as Google Docs offers when a comment mentions
 * someone without access. Anywhere else (a writer's own project) the field is a plain field and
 * `@` is a character.
 *
 * Precedent: Google Docs' `@` in a comment — a list of people that filters as you type, the name
 * put in the text, and the offer to share with someone who has no access; checked in the
 * grounding's part A §10 (`reference/shared-projects-grounding-2026-09-23.md`) and ADR 0236 §1
 * point 10. The list is the studio's one caret-hung listbox, `AtMenu` (ADR 0145; `patterns.test.ts`
 * names it the home of that pattern), hung under the field rather than a caret in the manuscript,
 * and the field keeps the keyboard, as the manuscript does.
 */
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState, type TextareaHTMLAttributes } from 'react'
import type { CommentAuthor } from '@katib/core'
import { may } from '@katib/core/sharedProject/roles'
import { useStudio } from '@/features/session/StudioProvider'
import { errorNotice, infoNotice } from '@/features/session/notice'
import type { ProjectPerson } from '@/features/sharing/sharingClient'
import { AtMenu, filterAtMenuRows } from './canvas/AtMenu'
import type { AtMenuBox } from './canvas/atTrigger'
import type { AtMenuOpen } from './canvas/useProseCanvas'
import type { MenuBarAction } from './MenuBar'

/** The longest name or address the list filters by; anything longer is ordinary text. */
const MAX_QUERY = 64

const ADDRESS = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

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
}

/**
 * The field. Outside a shared project, and for a viewer, it is only the textarea; the list and
 * everything it loads come into play at the first `@` typed in a shared project.
 */
export const MentionField = forwardRef<HTMLTextAreaElement, MentionFieldProps>(function MentionField(
  { value, onValueChange, onMention, onKeyDown, onSelect, onBlur, ...rest },
  ref,
) {
  const { activeProject, liveRole, liveMe, showNotice } = useStudio()
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  useImperativeHandle(ref, () => fieldRef.current!, [])
  const sharedId = liveRole !== null ? (activeProject?.sharedId ?? null) : null
  const [people, setPeople] = useState<{ sharedId: string; list: ProjectPerson[] } | null>(null)
  const loading = useRef<string | null>(null)
  const [caret, setCaret] = useState<number | null>(null)
  /** The field's box when the caret last moved: the list hangs under it. */
  const [anchor, setAnchor] = useState<{ left: number; top: number; bottom: number } | null>(null)
  /** The `@` the list was closed on (Escape, or a name chosen), shut until a new `@`. */
  const [dismissedAt, setDismissedAt] = useState<number | null>(null)
  const box = useRef<AtMenuBox>({ onKey: null }).current

  const load = useCallback(
    async (id: string) => {
      if (loading.current === id) return
      loading.current = id
      const { fetchPeople } = await import('@/features/sharing/sharingClient')
      const answer = await fetchPeople(id)
      loading.current = null
      if (answer) setPeople({ sharedId: id, list: answer.people })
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
  const query = trigger?.query.trim() ?? ''
  const outside = ADDRESS.test(query) && !(list ?? []).some((person) => person.email.toLowerCase() === query.toLowerCase())
  const mayShare = may(liveRole, 'share')
  const rows: MenuBarAction[] = [
    ...others.map((person): MenuBarAction => ({ kind: 'action', id: `person:${person.userId}`, label: person.name, run: () => {} })),
    ...(outside
      ? [{
          kind: 'action' as const,
          id: `share:${query}`,
          label: `Share with ${query}`,
          disabled: !mayShare,
          disabledReason: 'Only an editor or the owner can share this project.',
          run: () => {},
        }]
      : []),
  ]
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

  const share = async (email: string) => {
    if (sharedId === null) return
    const { addPeople, fetchPeople } = await import('@/features/sharing/sharingClient')
    const added = await addPeople(sharedId, { emails: [email], role: 'commenter', notify: true, note: '' })
    if (!added.ok) {
      showNotice(errorNotice(added.message))
      return
    }
    const answer = await fetchPeople(sharedId)
    if (answer) setPeople({ sharedId, list: answer.people })
    const person = answer?.people.find((one) => one.email.toLowerCase() === email.toLowerCase())
    if (person) {
      replaceTrigger(`@${person.name}`)
      onMention({ id: person.userId, name: person.name })
      showNotice(infoNotice(`Shared with ${person.name}. They can comment.`))
    } else {
      // No account yet: the email that shares the project is their way in, and the address
      // stays in the text as it was typed.
      replaceTrigger(`@${email}`)
      showNotice(infoNotice(`Shared with ${email}. They can comment once they sign in.`))
    }
  }

  const choose = (item: MenuBarAction) => {
    if (item.id.startsWith('share:')) {
      // The list shuts while the project is shared; the text changes when that is done.
      if (trigger) setDismissedAt(trigger.start)
      void share(item.id.slice('share:'.length))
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
    setAnchor({ left: rect.left, top: rect.top, bottom: rect.bottom })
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
        />
      )}
    </>
  )
})
