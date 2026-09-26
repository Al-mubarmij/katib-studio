import { type CSSProperties, type ReactNode } from 'react'
import { Bidi, autoDir } from '@katib/ui'
import { type DeliverablesProfile } from '@katib/packs'

/**
 * The MOCK FRAMES a deliverable is met on — the SHORT's (ADR 0030) and, since ADR 0144,
 * the TEASER POST's. Both live here, and that is the point rather than an accident: they
 * are one drawing with two shapes, so the plate, the grey chrome and the whole preview
 * law below have exactly one implementation (ADR 0046). The file keeps its name; a
 * filename is an id, and renaming it would move nothing but imports.
 *
 * This is ADR 0024's packaging-preview law applied again rather than re-argued, and the
 * four rules that law states are the four rules here:
 *
 *  1. **Truncation shows itself.** The title and the caption are drawn into the real
 *     width and clipped by the browser, so the ellipsis IS the feedback. Nothing here
 *     predicts truncation with a number — a destination truncates by drawn pixel width
 *     on the rendered line, so any character count would be confidently wrong.
 *  2. **Nothing false is drawn.** The studio has no video, no photograph, no channel
 *     name and no view count, so it draws none of them: an obvious grey plate stands
 *     where the picture would be, grey bars stand where the channel and the counts
 *     would be, and the frame says so in words. A plausible-looking number would be a
 *     fabricated one (ADR 0004).
 *  3. **It says it is a drawing.** Real surfaces vary by device, account and whatever is
 *     being tested that week.
 *  4. **A frame is DATA, and it never becomes a file.** The aspect and the words come
 *     from the deliverables profile in the packs; nothing here is serialized or
 *     exported. The shorts CSV reads the record, and only the record.
 *
 * The one thing that is data rather than drawing is the ASPECT, and it is pack data for
 * the same reason every other destination fact is: 9:16 belongs to the place a short is
 * watched and 1:1 to the feed a Community post is shown in, neither to this studio.
 *
 * The words INSIDE the plate are the same idea in both frames — the writer's decision
 * about the picture, never a picture. A short's is its COVER LINE (which moment is the
 * cover); a teaser's is which still or thumbnail goes in the slot. The studio holds the
 * decision, and whoever makes the image holds the image (ADR 0025 + the owner directive
 * that a visual is a static template frame with slots, never a finished graphic).
 */

/** The drawn picture area: an obvious grey plate at the destination's own aspect. */
function MockPlate({
  aspectWidth,
  aspectHeight,
  words,
  emptyLabel,
  badge,
}: {
  aspectWidth: number
  aspectHeight: number
  /** The writer's words about the picture. Never a picture. */
  words: string
  emptyLabel: string
  /** An optional stamp in the plate's corner — a short's estimated length. */
  badge?: ReactNode
}) {
  return (
    // The aspect travels as a custom property rather than as an inline box, so the
    // stylesheet still owns the frame and the pack still owns the shape.
    <div
      className="dl-sframe__plate"
      style={{ '--dl-sframe-aspect': `${aspectWidth} / ${aspectHeight}` } as CSSProperties}
    >
      <div className="dl-sframe__ground" aria-hidden="true" />
      {words.trim() ? (
        <p className="dl-sframe__cover">
          <Bidi>{words}</Bidi>
        </p>
      ) : (
        <p className="w-empty dl-sframe__cover is-empty">{emptyLabel}</p>
      )}
      {badge}
    </div>
  )
}

/**
 * Grey bars where the channel name and the counts would be. Obviously a placeholder, so
 * it can never be mistaken for a number the studio knows.
 */
function MockChrome() {
  return (
    <div className="dl-sframe__chrome" aria-hidden="true">
      <span className="dl-sframe__bar dl-sframe__bar--name" />
      <span className="dl-sframe__bar dl-sframe__bar--meta" />
    </div>
  )
}

interface ShortFrameProps {
  frame: NonNullable<DeliverablesProfile['shortFrame']>
  /** The short's own title — not the video's. */
  title: string
  /** Which moment is the cover, in the writer's words. */
  coverLine: string
  /** The line it is posted with, hashtags and all. */
  caption: string
  /** The estimated duration as `m:ss`, from the speaking clock — never a measurement. */
  duration: string
}

export function ShortFrame({ frame, title, coverLine, caption, duration }: ShortFrameProps) {
  return (
    <div className="dl-sframe">
      <MockPlate
        aspectWidth={frame.aspectWidth}
        aspectHeight={frame.aspectHeight}
        words={coverLine}
        emptyLabel="No cover line yet"
        // The clock sits where a duration really sits on a short, because covering the
        // end of the cover's own words is the most common thing it does.
        badge={<span className="dl-sframe__badge">{duration}</span>}
      />

      <div className="dl-sframe__body">
        {title.trim() ? (
          <p className="w-row-title dl-sframe__title" {...autoDir(title)}>
            <Bidi>{title}</Bidi>
          </p>
        ) : (
          <p className="w-row-title dl-sframe__title is-empty">No title yet</p>
        )}
        <MockChrome />
        {caption.trim() ? (
          <p className="w-meta dl-sframe__caption" {...autoDir(caption)}>
            <Bidi>{caption}</Bidi>
          </p>
        ) : (
          <p className="w-meta dl-sframe__caption is-empty">No description yet</p>
        )}
      </div>
    </div>
  )
}

interface TeaserFrameProps {
  /** 1:1, from YouTube's own Community-post spec — pack data (ADR 0144 addendum). */
  frame: NonNullable<DeliverablesProfile['teaserFrame']>
  /** Which still or thumbnail goes in the slot, in the writer's words. */
  picture: string
  /** The post's own words. The premiere time is announced in here, as it is in life. */
  caption: string
}

/**
 * The TEASER POST's frame (ADR 0144) — the announcement drawn the way it is met.
 *
 * The order is the post's own, not the short's: the channel row, then the words, then
 * the picture underneath. That is how a community post reads
 * (`research/episode-teaser-and-announcement-assets.md` §1a — an image paired with a
 * caption, with no title field of any kind), which is also why this frame draws no
 * title and no clock: the post has neither.
 */
export function TeaserFrame({ frame, picture, caption }: TeaserFrameProps) {
  return (
    <div className="dl-sframe dl-tframe">
      <div className="dl-sframe__body dl-tframe__body">
        <MockChrome />
        {caption.trim() ? (
          <p className="w-meta dl-sframe__caption" {...autoDir(caption)}>
            <Bidi>{caption}</Bidi>
          </p>
        ) : (
          <p className="w-meta dl-sframe__caption is-empty">No caption yet</p>
        )}
      </div>
      <MockPlate
        aspectWidth={frame.aspectWidth}
        aspectHeight={frame.aspectHeight}
        words={picture}
        emptyLabel="No picture chosen yet"
      />
    </div>
  )
}
