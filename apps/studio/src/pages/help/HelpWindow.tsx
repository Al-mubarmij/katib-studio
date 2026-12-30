/**
 * THE HELP HOME — searchable in-app pages, reopenable any time (N6, ADR 0034;
 * Feature Register `FR-U229`).
 *
 * The in-app help-centre shape, in this studio's own terms: a real page rather than a
 * popup, reachable from the Help menu and from the command palette whenever the writer
 * wants it, never fired at them once on first launch and then gone. A search box
 * narrows the list on the left; the page itself fills the right.
 *
 * IT IS NAVIGATION, NOT TABS. Preferences next door uses the APG Tabs pattern, because
 * five fixed categories with one panel each is exactly what tabs are for. This is a
 * searchable set of documents, so it is a `nav` of links with `aria-current="page"` —
 * the same distinction the Navigator draws between a tree row and an accordion header,
 * and the reason the two windows do not share one rail component.
 *
 * The pages themselves are in `helpContent.ts`, and seven of them are built from the
 * packs so they cannot drift from what the studio actually does.
 *
 * ON A PHONE (ADR 0247 point 3; the phone design's Part 8, mocks 75 and 76) the window is its
 * own module, fetched only there (`PhoneHelpWindow.tsx`): the search and the sections' pages
 * as a list, a row pushing its page, which reads the phone's way where a page has one.
 *
 * Precedent: research/in-app-help-browsing-patterns.md — Notion's Help & Support panel
 * and the Intercom/Zendesk embeddable-widget convention (search-narrowed list, content
 * beside it); an earlier version of this comment over-attributed the shape to "VS
 * Code" specifically, corrected here per that entry's own finding.
 */
import { TUTORIALS } from '@katib/packs'
import { fieldDir } from '@katib/ui'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { withPathSeparators } from '@/shared/PathSeparator'
import { withKbdChips } from '@/shared/KbdChip'
import { StudioWindow } from '@/shared/StudioWindow'
import { useCompactShell } from '@/shared/useCompactShell'
import {
  buildHelpPages,
  helpSections,
  searchHelpPages,
  type HelpBlock,
} from './helpContent'

const pageButtonId = (id: string) => `hw-page-${id}`

/**
 * Help prose is data (`helpContent.ts` strings), so its menu-path separators are
 * wrapped at render time (`withPathSeparators`, ADR 0147): the visible text is
 * exactly the string, and each ` > ` gains the accessible name "and then". Search
 * (`searchHelpPages`) still works over the plain strings — only rendering changes. On a phone
 * (`phone`) a block reads the phone's way where it has one (`helpContent.ts`, `HelpBlock`).
 */
export function Block({ block, phone = false }: { block: HelpBlock; phone?: boolean }) {
  switch (block.kind) {
    case 'para':
      return <p className="w-prose hw-para">{withKbdChips(withPathSeparators(phone ? (block.phone ?? block.text) : block.text))}</p>
    case 'list': {
      const List = block.steps ? 'ol' : 'ul'
      return (
        <List className="hw-list">
          {block.items.map((item) => (
            <li key={item} className="w-prose hw-list-item">
              {withPathSeparators(item)}
            </li>
          ))}
        </List>
      )
    }
    case 'facts':
      return (
        <dl className="hw-facts">
          {block.items.map((item) => (
            <div key={item.term} className="hw-fact">
              <dt className="w-label hw-fact-term">
                {/* The marks legend's own swatch (ADR 0079, MAP-008) — the exact CSS
                    custom property `View ▸ Marks`' decorations already use, rendered
                    as a small colour chip beside the kind's name, Grammarly's and
                    Google Docs' own published-colour-key shape. */}
                {item.swatch ? (
                  <span
                    className="hw-fact-swatch"
                    style={{ backgroundColor: `var(${item.swatch})` }}
                    aria-hidden="true"
                  />
                ) : null}
                {withKbdChips(withPathSeparators(phone ? (item.phone?.term ?? item.term) : item.term))}
              </dt>
              <dd className="w-note hw-fact-note">
                {withKbdChips(withPathSeparators(phone ? (item.phone?.note ?? item.note) : item.note))}
              </dd>
            </div>
          ))}
        </dl>
      )
    case 'source':
      // Somebody else's published words. Set apart so it reads as their statement
      // rather than the studio's opinion — the same posture the packs take.
      return <p className="w-note hw-source">{withPathSeparators(block.text)}</p>
    default:
      return null
  }
}

export interface HelpWindowProps {
  open: boolean
  onClose: () => void
  /**
   * Which page to show. A view's "How this works" link sets it, so the writer lands on
   * the page about the thing they were looking at rather than at the front of a manual.
   */
  topic?: string | null
  /** Start one of the tutorial projects — Scrivener's pattern, offered from Getting started. */
  onOpenTutorial: (tutorial: string) => void
}

/** What the two make, beside their buttons on Getting started. */
export const TUTORIAL_NOTE =
  'Each makes an ordinary project you can change, break and delete.'

// The phone's form (the head comment), fetched only under 600px.
const PhoneHelpWindow = lazy(() => import('./PhoneHelpWindow'))

export function HelpWindow(props: HelpWindowProps) {
  const phone = useCompactShell()
  if (!phone) return <DeskHelpWindow {...props} />
  return props.open ? (
    <Suspense fallback={null}>
      <PhoneHelpWindow onClose={props.onClose} topic={props.topic ?? null} onOpenTutorial={props.onOpenTutorial} />
    </Suspense>
  ) : null
}

function DeskHelpWindow({ open, onClose, topic, onOpenTutorial }: HelpWindowProps) {
  const pages = useMemo(() => buildHelpPages(), [])
  const [query, setQuery] = useState('')
  const [pageId, setPageId] = useState<string>(pages[0]?.id ?? '')
  const paneRef = useRef<HTMLDivElement>(null)
  const openPage = (id: string) => setPageId(id)

  // Opening at a topic, or opening again after a different topic, both land here. The
  // guard on `open` is what keeps a writer's place while they read: changing pages
  // inside the window must not be undone by this effect.
  useEffect(() => {
    if (!open) return
    if (topic && pages.some((page) => page.id === topic)) setPageId(topic)
  }, [open, topic, pages])

  const matches = useMemo(() => searchHelpPages(pages, query), [pages, query])

  // A search that no longer contains the open page moves to the first thing it did
  // find, rather than leaving the writer reading a page their query rejected.
  useEffect(() => {
    if (matches.length === 0) return
    if (matches.some((page) => page.id === pageId)) return
    const first = matches[0]
    if (first) setPageId(first.id)
  }, [matches, pageId])

  // A new page starts at its own top. Without this, opening a long page from partway
  // down a longer one drops the reader into the middle of a sentence.
  useEffect(() => {
    paneRef.current?.scrollTo({ top: 0 })
  }, [pageId])

  const current = pages.find((page) => page.id === pageId) ?? pages[0]
  const sections = helpSections(matches)

  return (
    <StudioWindow open={open} title="Studio help" onClose={onClose} variant="help">
      <div className="hw">
        <div className="hw-rail">
          <label className="w-label hw-search-label">
            Search help
            <input
              className="ed-input ed-input--well hw-search"
              type="search"
              value={query}
              {...fieldDir(query)}
              placeholder="What are you looking for?"
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <nav className="hw-nav" aria-label="Help pages">
            {matches.length === 0 ? (
              <p className="w-empty hw-empty">
                Nothing here matches that. Try a plainer word — “chapters”, “save”,
                “sources”.
              </p>
            ) : (
              sections.map((section) => (
                <div key={section} className="hw-group">
                  <h3 className="w-card-title hw-group-title">{section}</h3>
                  <ul className="hw-pages">
                    {matches
                      .filter((page) => page.section === section)
                      .map((page) => {
                        const isCurrent = page.id === current?.id
                        return (
                          <li key={page.id}>
                            <button
                              type="button"
                              id={pageButtonId(page.id)}
                              className={
                                isCurrent ? 'ed-menuitem hw-page is-current' : 'ed-menuitem hw-page'
                              }
                              aria-current={isCurrent ? 'page' : undefined}
                              onClick={() => openPage(page.id)}
                            >
                              {page.title}
                            </button>
                          </li>
                        )
                      })}
                  </ul>
                </div>
              ))
            )}
          </nav>
        </div>

        {/*
          A scrollable pane that takes the keyboard so it can be scrolled without a
          mouse — which means it needs a NAME, or a screen-reader user lands on an
          anonymous focus stop. `role="region"` + a label is the studio's own answer
          for this (NavigatorDock, MaterialReader). The label is static rather than
          the current article's title, because there is no title to point at before
          one is chosen and a dangling `aria-labelledby` is worse than a plain name.
        */}
        <div
          className="hw-pane"
          ref={paneRef}
          tabIndex={0}
          role="region"
          aria-label="Help article"
        >
          {current ? (
            <article className="hw-article" aria-labelledby={`hw-title-${current.id}`}>
              <h3 className="w-page-title hw-title" id={`hw-title-${current.id}`}>
                {current.title}
              </h3>
              <p className="w-note hw-summary">{current.summary}</p>
              {current.blocks.map((block, index) => (
                <Block key={`${current.id}-${index}`} block={block} />
              ))}
              {current.id === 'getting-started' ? (
                <div className="hw-actions">
                  {TUTORIALS.map(({ id, label }) => (
                    <button key={id} type="button" className="ed-control ed-control--accent hw-tutorial" onClick={() => onOpenTutorial(id)}>
                      {label}
                    </button>
                  ))}
                  <p className="w-note hw-para">{TUTORIAL_NOTE}</p>
                </div>
              ) : null}
            </article>
          ) : null}
        </div>
      </div>
    </StudioWindow>
  )
}
