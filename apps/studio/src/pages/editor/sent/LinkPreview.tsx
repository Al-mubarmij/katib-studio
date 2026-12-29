/**
 * A PAGE BEFORE ANYBODY OPENS IT (ADR 0259 point 11): its result in a search, on a phone and on a computer, and
 * the card a link to it becomes where it is shared. The words are cut where the browser cuts them, at the
 * width each is drawn at. What the studio does not hold, the site's name and the picture, is a grey bar, and so
 * is what nobody has written: a search makes its own then, and nothing is drawn that it may not show. A shared
 * link has the search's words where it has none of its own.
 *
 * Which parts these are is the frame's record (`packs/src/onAPage.ts`), so no Format is named.
 *
 * Precedent: `reference/patterns/a-page-in-a-search-and-as-a-link.md`.
 */
import type { Project, Section, StudioDocument } from '@katib/core'
import { firstStrongDirection } from '@katib/core'
import type { PreviewFrame } from '@katib/packs'
import { autoDir } from '@katib/ui'
import { asItGoesOut } from '../calendar/asPasted'
import { fitted } from './fitted'
import './sent.css'

interface LinkProps {
  document: StudioDocument
  project?: Pick<Project, 'metadata'> | null
  frame: PreviewFrame & { link: NonNullable<PreviewFrame['link']> }
  /** To the part these words are. */
  onPick: (sectionId: string) => void
}

/** A result on a computer: the title on one line in letters of 20 px, and two lines under it in letters of 14.
 *  Google publishes neither width nor cut; the width is the one the trade measures, and so the studio's own. */
const COMPUTER = 600
const TITLE = { width: COMPUTER, letters: '20px' }
const UNDER = { width: COMPUTER * 2, letters: '14px' }

export function LinkPreview({ document, project, frame: { link }, onPick }: LinkProps) {
  const out = asItGoesOut(document, project)
  const partOf = (role: string) => out.sections.find((section) => section.role === role && section.body.trim())
  const said = (section: Section | undefined) => section?.body.replace(/\s+/g, ' ').trim() ?? ''
  const search = { title: partOf(link.search.title), description: partOf(link.search.description) }
  const shared = { title: partOf(link.shared.title) ?? search.title, description: partOf(link.shared.description) ?? search.description }
  if (![search.title, search.description, shared.title, shared.description].some(Boolean)) return <p className="w-empty sent-none">Nothing written yet</p>

  /** One drawing of it, which goes to its words. */
  const drawn = (label: string, { title, description }: typeof search, card: (words: { title: string; description: string }) => React.ReactNode) => {
    const words = { title: said(title), description: said(description) }
    const to = title ?? description
    return (
      <section aria-label={label}>
        <p className="w-label sent-where">{label}</p>
        <div className="sent-list">
          <button type="button" className="sent-row" dir={firstStrongDirection(`${words.title} ${words.description}`) ?? undefined} disabled={!to} onClick={() => to && onPick(to.id)}>
            {card(words)}
          </button>
        </div>
      </section>
    )
  }
  const Line = ({ words, className }: { words: string; className: string }) =>
    words ? (
      <span className={className} {...autoDir(words)}>
        {words}
      </span>
    ) : (
      <span className={`${className} link-none`}>
        <span className="sent-bar" aria-hidden="true" />
      </span>
    )
  const site = (
    <span className="link-site" aria-hidden="true">
      <span className="sent-bar" />
    </span>
  )
  const cut = (words: string, room: { width: number; letters: string }) => {
    const shown = fitted(words, 0, room)
    return shown.length < words.length ? `${shown}…` : shown
  }
  return (
    <div className="sent">
      {drawn('Search result, phone', search, ({ title, description }) => (
        <>
          {site}
          <Line className="link-title link-title--phone" words={title} />
          <Line className="link-under" words={description} />
        </>
      ))}
      {drawn('Search result, computer', search, ({ title, description }) => (
        <>
          {site}
          <Line className="link-title" words={cut(title, TITLE)} />
          <Line className="link-under link-under--whole" words={cut(description, UNDER)} />
        </>
      ))}
      {drawn('Shared link', shared, ({ title, description }) => (
        <>
          <span className="link-picture" aria-hidden="true" />
          {site}
          <Line className="link-title link-title--card" words={title} />
          <Line className="link-under link-under--card" words={description} />
        </>
      ))}
    </div>
  )
}
