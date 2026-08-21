import { type CSSProperties } from 'react'
import { Bidi } from '@katib/ui'
import { type DeliverablesProfile } from '@katib/packs'

/**
 * The SHORT's mock frame (ADR 0030) — one marked short, drawn at the shape it is
 * watched in.
 *
 * This is ADR 0024's packaging-preview law applied again rather than re-argued, and the
 * four rules that law states are the four rules here:
 *
 *  1. **Truncation shows itself.** The title and the caption are drawn into the real
 *     width and clipped by the browser, so the ellipsis IS the feedback. Nothing here
 *     predicts truncation with a number — a destination truncates by drawn pixel width
 *     on the rendered line, so any character count would be confidently wrong.
 *  2. **Nothing false is drawn.** The studio has no video, no channel name and no view
 *     count, so it draws none of them: an obvious grey plate stands where the video
 *     would be, grey bars stand where the channel and the counts would be, and the
 *     frame says so in words. A plausible-looking number would be a fabricated one
 *     (ADR 0004).
 *  3. **It says it is a drawing.** Real short surfaces vary by device, account and
 *     whatever is being tested that week.
 *  4. **A frame is DATA, and it never becomes a file.** The aspect and the words come
 *     from the deliverables profile in the packs; nothing here is serialized or
 *     exported. The shorts CSV reads the record, and only the record.
 *
 * The one thing that is new is the ASPECT, and it is pack data for the same reason
 * every other destination fact is: 9:16 belongs to the place a short is watched, not to
 * this studio.
 *
 * The COVER LINE sits inside the plate because that is what it describes — which moment
 * the cover is. It is words, never a picture and never a frame number: the studio holds
 * the decision, and the person cutting the short holds the footage (ADR 0025).
 */
interface ShortFrameProps {
  frame: DeliverablesProfile['shortFrame']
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
      {/* The aspect travels as a custom property rather than as an inline box, so the
          stylesheet still owns the frame and the pack still owns the shape. */}
      <div
        className="dl-sframe__plate"
        style={
          { '--dl-sframe-aspect': `${frame.aspectWidth} / ${frame.aspectHeight}` } as CSSProperties
        }
      >
        <div className="dl-sframe__ground" aria-hidden="true" />
        {coverLine.trim() ? (
          <p className="dl-sframe__cover">
            <Bidi>{coverLine}</Bidi>
          </p>
        ) : (
          <p className="w-empty dl-sframe__cover is-empty">No cover line yet</p>
        )}
        {/* The clock sits where a duration really sits on a short, because covering the
            end of the cover's own words is the most common thing it does. */}
        <span className="dl-sframe__badge">{duration}</span>
      </div>

      <div className="dl-sframe__body">
        {title.trim() ? (
          <p className="w-row-title dl-sframe__title">
            <Bidi>{title}</Bidi>
          </p>
        ) : (
          <p className="w-row-title dl-sframe__title is-empty">No title yet</p>
        )}
        {/* Grey bars where the channel name and the counts would be. Obviously a
            placeholder, so it can never be mistaken for a number the studio knows. */}
        <div className="dl-sframe__chrome" aria-hidden="true">
          <span className="dl-sframe__bar dl-sframe__bar--name" />
          <span className="dl-sframe__bar dl-sframe__bar--meta" />
        </div>
        {caption.trim() ? (
          <p className="w-meta dl-sframe__caption">
            <Bidi>{caption}</Bidi>
          </p>
        ) : (
          <p className="w-meta dl-sframe__caption is-empty">No description yet</p>
        )}
      </div>
    </div>
  )
}
