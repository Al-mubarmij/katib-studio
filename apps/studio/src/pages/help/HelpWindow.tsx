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
 * Precedent: research/in-app-help-browsing-patterns.md — Notion's Help & Support panel
 * and the Intercom/Zendesk embeddable-widget convention (search-narrowed list, content
 * beside it); an earlier version of this comment over-attributed the shape to "VS
 * Code" specifically, corrected here per that entry's own finding.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { withPathSeparators } from '@/shared/PathSeparator'
import { withKbdChips } from '@/shared/KbdChip'
import { StudioWindow, WindowListRow, WindowPageBar, useWindowPages } from '@/shared/windowPages'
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
 * (`searchHelpPages`) still works over the plain strings — only rendering changes.
 */
function Block({ block }: { block: HelpBlock }) {
  switch (block.kind) {
    case 'para':
      return <p className="w-prose hw-para">{withKbdChips(withPathSeparators(block.text))}</p>
    case 'list':
      return (
        <ul className="hw-list">
          {block.items.map((item) => (
            <li key={item} className="w-prose hw-list-item">
              {withPathSeparators(item)}
            </li>
          ))}
        </ul>
      )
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
                {withKbdChips(withPathSeparators(item.term))}
              </dt>
              <dd className="w-note hw-fact-note">{withKbdChips(withPathSeparators(item.note))}</dd>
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
  /** Start the tutorial project — Scrivener's pattern, offered from Getting started. */
  onOpenTutorial: () => void
}

export function HelpWindow({ open, onClose, topic, onOpenTutorial }: HelpWindowProps) {
  const pages = useMemo(() => buildHelpPages(), [])
  const [query, setQuery] = useState('')
  const [pageId, setPageId] = useState<string>(pages[0]?.id ?? '')
  const paneRef = useRef<HTMLDivElement>(null)
  // ON A PHONE (ADR 0247 point 3; `reference/patterns/a-window-on-a-phone.md` rows 3 and 4)
  // the window is a full-height sheet (`StudioWindow`), and its search and list of pages
  // are the sheet's first screen: a page pushes in, with Back to the list. An opening at a
  // topic lands on that page.
  const sheet = useWindowPages(open)
  const { phone, push } = sheet
  const openPage = (id: string) => {
    setPageId(id)
    if (phone) push(pageButtonId(id))
  }

  // Opening at a topic, or opening again after a different topic, both land here. The
  // guard on `open` is what keeps a writer's place while they read: changing pages
  // inside the window must not be undone by this effect.
  useEffect(() => {
    if (!open) return
    if (topic && pages.some((page) => page.id === topic)) {
      setPageId(topic)
      if (phone) push(pageButtonId(topic))
    }
  }, [open, topic, pages, phone, push])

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
      <div className="hw" ref={sheet.rootRef}>
        {phone && sheet.pushed ? <WindowPageBar windowTitle="Studio help" onBack={sheet.pop} /> : null}
        <div className="hw-rail" hidden={phone && sheet.pushed}>
          <label className="w-label hw-search-label">
            Search help
            <input
              className="ed-input ed-input--well hw-search"
              type="search"
              value={query}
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
                  <ul className={phone ? 'hw-pages sw-list' : 'hw-pages'}>
                    {matches
                      .filter((page) => page.section === section)
                      .map((page) => {
                        const isCurrent = page.id === current?.id
                        if (phone) {
                          return (
                            <li key={page.id}>
                              <WindowListRow id={pageButtonId(page.id)} onOpen={() => openPage(page.id)}>
                                {page.title}
                              </WindowListRow>
                            </li>
                          )
                        }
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
          hidden={phone && !sheet.pushed}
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
                  <button
                    type="button"
                    className="ed-control ed-control--accent hw-tutorial"
                    onClick={onOpenTutorial}
                  >
                    Open the tutorial project
                  </button>
                  <p className="w-note hw-para">
                    It makes an ordinary project you can change, break and delete. Scrivener
                    has taught its writers this way for years, and it works better than reading
                    about a studio: using one that is already filled in.
                  </p>
                </div>
              ) : null}
            </article>
          ) : null}
        </div>
      </div>
    </StudioWindow>
  )
}
