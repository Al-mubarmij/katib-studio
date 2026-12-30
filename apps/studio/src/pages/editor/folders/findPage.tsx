/**
 * FINDING A PAGE IN THE TREE (ADR 0259 point 12): a field over the rows that keeps those whose name has what is
 * typed, with the folder each is in, however it stands open. An Arabic name is found with or without its marks
 * and its hamzas, and a page in two languages by either name.
 *
 * Precedent: `reference/patterns/folders-in-the-project-tree.md` (the filter over Xcode's navigator).
 */
import { useRef } from 'react'
import { Bidi, fieldDir } from '@katib/ui'
import { foldedText, foldersOf } from '@katib/core'
import { CloseIcon, SearchIcon } from '@/shared/icons'
import { SearchBand } from '@/shared/phone/SearchBand'
import { buildProjectTree, DOCUMENTS_ID, documentsNodes, folderNodeId, type ProjectTreeInput, type TreeRow } from '../projectTreeModel'
import '../notes/searchField.css'
import './findPage.css'

/** The rows that have it, each under the rows it stands in. */
export function narrowTree(input: Omit<ProjectTreeInput, 'expanded'>, typed: string): TreeRow[] {
  const words = foldedText(typed.trim())
  // Every list and folder stands open, and no page's own rows.
  const lists = [DOCUMENTS_ID, ...documentsNodes(input.projectType).map(({ id }) => `node:${id}`), ...foldersOf(input.project).map(({ id }) => folderNodeId(id))]
  const rows = buildProjectTree({ ...input, sections: [], expanded: new Set(lists) })
  const has = ({ label, pair, action }: TreeRow) => action.kind !== 'empty' && [label, ...(pair ?? []).map(({ title }) => title)].some((name) => foldedText(name).includes(words))
  const kept = new Set<TreeRow>()
  const over: TreeRow[] = []
  for (const row of rows) {
    over.length = row.depth
    // What stands in a folder that has it is shown with it; a list's own name shows no more than itself.
    if (has(row) || (row.action.kind !== 'empty' && over.some((folder) => folder.folder !== undefined && kept.has(folder) && has(folder)))) for (const one of [...over, row]) kept.add(one)
    over[row.depth] = row
  }
  return rows.filter((row) => kept.has(row)).map(({ expandable: _open, ...row }) => row)
}

const FIND = 'Filter documents'
const HINT = 'Filter documents…'
interface FindPageProps {
  value: string
  onChange: (value: string) => void
  /** A phone's own search field. */
  phone?: boolean
  none?: boolean
}

export function FindPage({ value, onChange, phone = false, none = false }: FindPageProps) {
  const box = useRef<HTMLInputElement>(null)
  const nothing = (
    <div role="status">
      {none ? (
        <p className="w-empty find-page__none">
          No matches for <Bidi>{value.trim()}</Bidi>
        </p>
      ) : null}
    </div>
  )
  if (phone)
    return (
      <>
        <SearchBand label={FIND} placeholder={HINT} value={value} onChange={onChange} />
        {nothing}
      </>
    )
  return (
    <>
      <div className="nb-side__search find-page" role="search">
        <span aria-hidden="true" className="nb-side__glyph">
          <SearchIcon size={16} />
        </span>
        <input
          ref={box}
          className="nb-side__field"
          type="search"
          {...fieldDir(value, HINT)}
          aria-label={FIND}
          placeholder={HINT}
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && value) {
              event.stopPropagation()
              onChange('')
            } else if (event.key === 'ArrowDown') {
              event.preventDefault()
              event.currentTarget.closest('.ed-nav-section__body')?.querySelector<HTMLElement>('[role="treeitem"]')?.focus()
            }
          }}
        />
        {value ? (
          <button type="button" className="nb-side__clear" aria-label="Clear search" onClick={() => (onChange(''), box.current?.focus())}>
            <CloseIcon size={14} />
          </button>
        ) : null}
      </div>
      {nothing}
    </>
  )
}
