import { useRef } from 'react'
import { fieldDir } from '@katib/ui'
import { useInlineRename } from '@/shared/useInlineRename'

/**
 * THE OPEN DOCUMENT'S NAME, BEING TYPED, where the name is shown: the desk's bar, after the
 * project's name (a click on it, File ▸ Rename…, the palette; Figma renames a file where its
 * name shows, `ProjectBar.tsx`), the title of a tablet's or a phone's top bar
 * (`reference/patterns/a-document-menu-in-the-title.md`, row 2), and its row in the
 * Navigator (the row's own Rename…; VS Code's Explorer, the Finder and Scrivener's binder
 * rename in the row). The page draws no line for the name (`canvas/titleOffPage.ts`, the
 * owner's ruling of 2026-09-26), so these are the places it is renamed.
 *
 * The studio's one rename behaviour (`useInlineRename`), open and selected from the start:
 * Enter or Done keeps the name, Escape keeps the old one, a click away keeps what is typed.
 * `onDone` hears the new name, or null when the writer kept the old one; `onKeyAnswer` runs
 * after Enter or Escape, so the row can take the keyboard back, and not after a click away,
 * which leaves the keyboard where the click put it.
 *
 * A phone's project screen renames the project the same way, in its bar's title (the phone
 * design's Part 5, the project's More's Rename…): `label` names that field "Project name".
 */
export function DocumentNameField({
  name,
  onDone,
  className,
  id,
  onKeyAnswer,
  label = 'Document name',
}: {
  name: string
  onDone: (name: string | null) => void
  className: string
  id?: string
  onKeyAnswer?: () => void
  /** The field's name: "Document name", or "Project name" for the project's. */
  label?: string
}) {
  const answeredByKey = useRef(false)
  const rename = useInlineRename(name, () => undefined, true, (kept, typed) => {
    onDone(kept && typed && typed !== name ? typed : null)
    if (answeredByKey.current) onKeyAnswer?.()
  })
  return (
    <input
      ref={rename.inputRef}
      id={id}
      className={className}
      {...fieldDir(rename.draft)}
      enterKeyHint="done"
      value={rename.draft}
      aria-label={label}
      onChange={(event) => rename.setDraft(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === 'Escape') answeredByKey.current = true
        rename.onKeyDown(event)
      }}
      onBlur={rename.commit}
      // A tree row opens what it is clicked on; a click in its field is a click in the name.
      onClick={(event) => event.stopPropagation()}
    />
  )
}
