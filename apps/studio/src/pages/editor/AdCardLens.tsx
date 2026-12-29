import { Suspense, lazy } from 'react'
import { firstStrongDirection, inShownNumerals, outgoingOf, type Format, type Project, type Section, type StudioDocument } from '@katib/core'
import { type PreviewFrame } from '@katib/packs'
import { Bidi } from '@katib/ui'
import './adCards.css'

const SentPreview = lazy(() => import('./sent/SentPreview').then((m) => ({ default: m.SentPreview })))
const PostFeed = lazy(() => import('./calendar/PostFeed').then((m) => ({ default: m.PostFeed })))

/**
 * THE AD CARD LENS (ADR 0233) — the ad set read as the search result or the feed post
 * its reader will meet, at that destination's own width.
 *
 * It is the Preview lens for a Format with no video frame: the same row, the same chip
 * and the same word, drawing the piece inside the frame its destination gives it. Which
 * frame that is comes from pack data (`previewFrames.ts`), so nothing here names a
 * Format or a destination, and a fourth destination is a fourth record.
 *
 * THE FRAME LAW IS `packaging/PackagingPreview.tsx`'s, transcribed (ADR 0024), and each
 * of its four rules closes a way a preview could lie:
 *
 *  1. **Truncation shows itself.** The writer's words are drawn into the real width and
 *     the browser clips them. No count here predicts a cut, and no line is shortened by
 *     this studio.
 *  2. **Nothing false is drawn.** The studio holds the writing and nothing else, so the
 *     ad label, the advertiser's name, the domain, the page's picture and the image are
 *     grey bars and plates, and the note under the card says what each stands for. No
 *     invented domain, no "Sponsored", no picture (ADR 0004).
 *  3. **It says it is a mock.** The note says who really chooses what shows — Google
 *     chooses which three headlines and in what order, Microsoft drops the third on a
 *     small screen, Meta folds the primary text somewhere it does not publish — and the
 *     source line under it says where those facts come from and when they were read.
 *  4. **A frame is DATA and never becomes a file.** Nothing here is exported or written
 *     into a hand-off. The hand-off reads sections, and only sections.
 *
 * WHY A LENS AND NOT A PANEL. It reads the WHOLE set at once — every headline against
 * its neighbours on one line, both descriptions as one paragraph — which is the reading
 * a panel beside one section cannot give. It is also why it says nothing about length:
 * a headline over its cap is the Inspector's cap row's fact, and that row is its one
 * home (ADR 0208). Nothing is scored, nothing is ranked, and no colour carries meaning
 * (ADR 0004, WCAG 1.4.1).
 *
 * Precedent: research/packaging-metadata-editor-preview.md (Yoast's snippet preview, the
 * writer's fields drawn into the destination's chrome), research/ad-card-anatomy.md (the
 * lines of a Bing ad seen live and Google's own page), and the studio's own
 * pages/editor/packaging/PackagingPreview.tsx, whose frame rules this transcribes.
 */
interface AdCardLensProps {
  document: StudioDocument
  /** The open project: how its digits go out is on its record (ADR 0257 VD-19). */
  project?: Pick<Project, 'metadata'> | null
  /**
   * The live Format. Taken the way `PreviewLens` and `OutlineView` take it, and deliberately
   * not read here: every word this lens draws is either the writer's own or the frame
   * record's, and the Format is what the page resolved the frame FROM.
   */
  format: Format | null
  frame: PreviewFrame
  /** Leave the lens and put the caret in that section — `OutlineView`'s own row contract. */
  onPick: (id: string) => void
}

/** The words in a section, on one line: a slot of an ad is a line, however it was typed. */
function lineOf(section: Section): string {
  return section.body.replace(/\s+/g, ' ').trim()
}

/**
 * The sections of one role that the writer has actually written, in document order.
 *
 * Empty ones are left out rather than drawn as empty slots: a destination draws the
 * lines it is given, and an empty button between two separators would be a shape the
 * reader will never meet. A role with nothing written gets its own empty line instead.
 */
function written(document: StudioDocument, role: string): Section[] {
  return document.sections.filter((section) => section.role === role && lineOf(section) !== '')
}

/** A line's direction, from its first words: each slot isolates its own, and `dir="auto"` does not
 *  read inside an isolate. */
const lineDirection = (sections: readonly Section[]) => firstStrongDirection(sections.map(lineOf).join(' ')) ?? undefined

/** The press-to-open row, as `OutlineView` writes it: a real button naming its own section. */
function Slot({
  section,
  onPick,
  className,
}: {
  section: Section
  onPick: (id: string) => void
  className?: string
}) {
  const label = section.title || 'Untitled section'
  return (
    <button
      type="button"
      className={className ? `ad-card__slot ${className}` : 'ad-card__slot'}
      aria-label={`Open ${label}`}
      onClick={() => onPick(section.id)}
    >
      <Bidi>{lineOf(section)}</Bidi>
    </button>
  )
}

/** A grey bar where the destination prints something the studio does not hold. */
function Bar({ kind }: { kind: string }) {
  return <span className={`ad-card__bar ad-card__bar--${kind}`} aria-hidden="true" />
}

/**
 * The display path, drawn after the domain bar.
 *
 * The second path is drawn only where the first one is written — Google's own ad
 * definitions and Microsoft's data object both publish that rule — and a space becomes
 * an underscore where the frame declares that Microsoft shows one.
 */
function PathLine({
  paths,
  frame,
  onPick,
}: {
  paths: Section[]
  frame: PreviewFrame
  onPick: (id: string) => void
}) {
  const shown = paths.slice(0, 2)
  return (
    <>
      {shown.map((section) => (
        <span className="ad-card__path" key={section.id}>
          <span className="ad-card__slash">/</span>
          <button
            type="button"
            className="ad-card__slot"
            aria-label={`Open ${section.title || 'Untitled section'}`}
            onClick={() => onPick(section.id)}
          >
            <Bidi>
              {frame.pathSpaces === 'underscore'
                ? lineOf(section).replace(/ /g, '_')
                : lineOf(section)}
            </Bidi>
          </button>
        </span>
      ))}
    </>
  )
}

/**
 * The search result card: the lines a Bing ad was seen in on 2026-09-12 and the three
 * headlines Google's own page says to write as one line.
 */
function SearchResultCard({
  document,
  frame,
  onPick,
}: {
  document: StudioDocument
  frame: PreviewFrame
  onPick: (id: string) => void
}) {
  const headlines = written(document, 'headline').slice(0, frame.headlinesShown ?? 0)
  const descriptions = written(document, 'description').slice(0, frame.descriptionsShown ?? 0)
  const paths = written(document, 'display-path')

  return (
    <div className="ad-card ad-card--search">
      {/* The destination's own ad label. A bar rather than the word, because the word is
          the destination's to change; the note names it. */}
      <Bar kind="label" />
      <div className="ad-card__site" aria-hidden="true">
        <span className="ad-card__plate ad-card__plate--favicon" />
        <span className="ad-card__bar ad-card__bar--site" />
      </div>
      {/* An address reads left to right in any language; each path is its slot's own run. */}
      <p className="w-meta ad-card__url" dir="ltr">
        <Bar kind="domain" />
        <PathLine paths={paths} frame={frame} onPick={onPick} />
      </p>
      {headlines.length > 0 ? (
        <p className="w-subject ad-card__headline" dir={lineDirection(headlines)}>
          {headlines.map((section, index) => (
            <span key={section.id}>
              {index > 0 ? frame.headlineSeparator : null}
              <Slot section={section} onPick={onPick} />
            </span>
          ))}
        </p>
      ) : (
        <p className="w-empty ad-card__headline">No headline yet</p>
      )}
      {descriptions.length > 0 ? (
        <p className="w-prose ad-card__description" dir={lineDirection(descriptions)}>
          {descriptions.map((section, index) => (
            <span key={section.id}>
              {index > 0 ? ' ' : null}
              <Slot section={section} onPick={onPick} />
            </span>
          ))}
        </p>
      ) : (
        <p className="w-empty ad-card__description">No description yet</p>
      )}
    </div>
  )
}

/** The feed card: a post at a phone's width, the fields Meta's own SDK names. */
function FeedCard({
  document,
  onPick,
}: {
  document: StudioDocument
  onPick: (id: string) => void
}) {
  const primary = written(document, 'primary-text')[0]
  const headline = written(document, 'headline')[0]
  const description = written(document, 'description')[0]
  const callToAction = written(document, 'call-to-action')[0]
  const onPicture = written(document, 'on-picture')[0]

  return (
    <div className="ad-card ad-card--feed">
      <div className="ad-card__page" aria-hidden="true">
        <span className="ad-card__plate ad-card__plate--page" />
        <span className="ad-card__page-lines">
          <span className="ad-card__bar ad-card__bar--page-name" />
          <span className="ad-card__bar ad-card__bar--page-meta" />
        </span>
      </div>
      {primary ? (
        <p className="w-prose ad-card__primary" dir={lineDirection([primary])}>
          <Slot section={primary} onPick={onPick} className="ad-card__slot--clamped" />
        </p>
      ) : (
        <p className="w-empty ad-card__primary">No primary text yet</p>
      )}
      {/* The image: an empty plate, with the words that are drawn on it. */}
      {onPicture ? (
        <div className="ad-card__image" dir={lineDirection([onPicture])}>
          <Slot section={onPicture} onPick={onPick} />
        </div>
      ) : (
        <div className="ad-card__image" aria-hidden="true" />
      )}
      <div className="ad-card__link">
        <div className="ad-card__link-words">
          <Bar kind="domain" />
          {headline ? (
            <p className="w-row-title ad-card__feed-headline" dir={lineDirection([headline])}>
              <Slot section={headline} onPick={onPick} />
            </p>
          ) : (
            <p className="w-empty ad-card__feed-headline">No headline yet</p>
          )}
          {description ? (
            <p className="w-meta ad-card__feed-description" dir={lineDirection([description])}>
              <Slot section={description} onPick={onPick} />
            </p>
          ) : (
            <p className="w-empty ad-card__feed-description">No description yet</p>
          )}
        </div>
        {/* The button's SHAPE, not a button: pressing the words inside it opens the
            section they came from, which is the one act every slot on this card has. */}
        <span className="ad-card__cta">
          {callToAction ? <Slot section={callToAction} onPick={onPick} /> : <Bar kind="cta" />}
        </span>
      </div>
    </div>
  )
}

/** The card the frame declares, drawn from the writer's own lines: the lens's, and a phone's
 *  full screen's under a bar that already names the frame (§6.18). */
export function AdCard({ document: typed, project, frame, onPick }: Omit<AdCardLensProps, 'format'>) {
  // A post's feed is its own drawing (ADR 0258), the one that stands beside it where there is room.
  if (frame.post)
    return (
      <Suspense fallback={null}>
        <PostFeed document={typed} project={project} frame={{ ...frame, post: frame.post }} />
      </Suspense>
    )
  if (frame.kind === 'inbox' || frame.kind === 'phone')
    return (
      <Suspense fallback={null}>
        <SentPreview document={typed} project={project} frame={frame} onPick={onPick} />
      </Suspense>
    )
  const document = inShownNumerals(typed, outgoingOf(project).numerals)
  return frame.kind === 'search-result-card' ? (
    <SearchResultCard document={document} frame={frame} onPick={onPick} />
  ) : (
    <FeedCard document={document} onPick={onPick} />
  )
}

export function AdCardLens({ document, project, frame, onPick }: AdCardLensProps) {
  return (
    <div className="ad-lens">
      <p className="w-meta ad-lens__label">{frame.label}</p>
      <AdCard document={document} project={project} frame={frame} onPick={onPick} />
      {/* What the card is drawn from, who chooses what really shows, and what the bars
          stand for — then where those facts come from and when they were read. Both
          sentences are the frame record's own, so the card and the pack cannot say two
          different things (the packaging preview's blurb, same placement and classes). */}
      {frame.note ? <p className="w-note ad-lens__note">{frame.note}</p> : null}
      {frame.noteSource ? <p className="w-note ad-lens__note">{frame.noteSource}</p> : null}
    </div>
  )
}
