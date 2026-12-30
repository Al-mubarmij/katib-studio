/**
 * STUDIO HELP ON A PHONE (ADR 0247 point 3; the phone design's Part 8, mocks 75 and 76): the
 * desk's Help (`HelpWindow.tsx`) as the phone's window sheet, on the same pages.
 *
 *  · The bar: "Studio help" and the close glyph. Under it the search ("Search help"), then the
 *    sections as headings (START HERE, WRITING, THE PIPELINE, DELIVERABLES, KEEPING YOUR WORK,
 *    WORKING WITH OTHERS) over cards of their pages; a search narrows them, as on the desk.
 *  · A row pushes its page inside the sheet, with Back and the page's title in the bar: its
 *    summary, then its words at 17. The two tutorial projects stay on "Getting started".
 *  · A page reads the phone's way where it has one (`helpContent.ts`, `HelpBlock`): the + button
 *    in the Library where the desk says File > New project, the phone's saving where the desk
 *    says ⌘S.
 *  · Opened at a topic (a screen's More ▸ Studio help), it opens on that page, the list under it.
 *
 * Its own chunk, fetched only when a phone opens the window.
 *
 * Precedent: `reference/patterns/a-window-on-a-phone.md` (iOS Settings' list of pages), with
 * `reference/patterns/search-on-a-phone.md` and `reference/patterns/rows-and-lists-on-a-phone.md`.
 */
import { TUTORIALS } from '@katib/packs'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Sheet } from '@/shared/phone/Sheet'
import { SearchBand } from '@/shared/phone/SearchBand'
import { backTo } from '@/shared/phone/phoneWords'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { usePushedPage } from '@/shared/windowPages'
import { buildHelpPages, helpSections, searchHelpPages } from './helpContent'
import { Block, TUTORIAL_NOTE } from './HelpWindow'

const TITLE = 'Studio help'

export default function PhoneHelpWindow({
  onClose,
  topic,
  onOpenTutorial,
}: {
  onClose: () => void
  topic: string | null
  onOpenTutorial: (tutorial: string) => void
}) {
  const pages = useMemo(() => buildHelpPages(), [])
  const [query, setQuery] = useState('')
  const { page, push, pop } = usePushedPage<string>()
  const rows = useRef(new Map<string, HTMLLIElement>())
  const bodyRef = useRef<HTMLDivElement>(null)

  // Opened at a topic: its page, pushed over the list.
  useEffect(() => {
    if (topic && pages.some((entry) => entry.id === topic)) push(topic)
  }, [topic, pages, push])

  // A page starts at its own top, and the list comes back where it was left.
  const listScroll = useRef(0)
  useEffect(() => {
    const body = bodyRef.current?.closest('.phone-sheet__body')
    if (!body) return
    if (page !== null) body.scrollTo({ top: 0 })
    else body.scrollTo({ top: listScroll.current })
  }, [page])

  const matches = useMemo(() => searchHelpPages(pages, query), [pages, query])
  const current = page === null ? undefined : pages.find((entry) => entry.id === page)

  return (
    <Sheet
      open
      kind="window"
      title={current?.title ?? TITLE}
      onClose={onClose}
      back={current ? { accessibleName: backTo(TITLE), onBack: pop } : undefined}
      className="phone-window phone-window--help"
    >
      <div ref={bodyRef} className="phone-help">
        {current ? (
          <article className="phone-help__page" aria-label={current.title}>
            <p className="phone-help__summary">{current.summary}</p>
            {current.blocks.map((block, index) => (
              <Block key={`${current.id}-${index}`} block={block} phone />
            ))}
            {current.id === 'getting-started' ? (
              <div className="phone-help__actions">
                {TUTORIALS.map(({ id, label }) => (
                  <button key={id} type="button" className="phone-window__button" onClick={() => onOpenTutorial(id)}>
                    {label}
                  </button>
                ))}
                <p className="w-note">{TUTORIAL_NOTE}</p>
              </div>
            ) : null}
          </article>
        ) : null}
        {/* The list stays under a pushed page, so Back gives the keyboard to its row again. */}
        <div className="phone-window__list" hidden={current !== undefined}>
          <SearchBand label="Search help" placeholder="Search help" value={query} onChange={setQuery} />
          <nav aria-label="Help pages">
            {matches.length === 0 ? (
              <p className="phone-help__empty">Nothing here matches that. Try a plainer word — “chapters”, “save”, “sources”.</p>
            ) : (
              helpSections(matches).map((section) => (
                <ListGroup key={section} heading={section}>
                  {matches
                    .filter((entry) => entry.section === section)
                    .map((entry) => (
                      <ListRow
                        key={entry.id}
                        title={entry.title}
                        chevron
                        rowRef={(row) => {
                          if (row) rows.current.set(entry.id, row)
                        }}
                        onPress={() => {
                          listScroll.current = bodyRef.current?.closest('.phone-sheet__body')?.scrollTop ?? 0
                          push(entry.id, rows.current.get(entry.id)?.querySelector('button'))
                        }}
                      />
                    ))}
                </ListGroup>
              ))
            )}
          </nav>
        </div>
      </div>
    </Sheet>
  )
}
