import { Bidi } from '@katib/ui'
import { type PackagingSurface } from '@katib/packs'

/**
 * The packaging PREVIEW (ADR 0024) — a fixed mock frame with slots for the writer's
 * own fields, drawn once per destination surface.
 *
 * This is the pattern vidIQ, TubeBuddy, Buffer, Hootsuite and Yoast all converged on
 * independently, and the reason they did is worth stating: the value of a preview is
 * not the picture, it is **the surrounding chrome**. A title only reveals that it is
 * too long when it is drawn into the width it will really have, in the real number of
 * lines, with the duration badge really sitting over the corner of the image.
 *
 * FOUR RULES, and each closes a way a preview could lie.
 *
 *  1. **Truncation shows itself.** The text is drawn into the real frame and clipped
 *     by the browser, so the ellipsis IS the feedback (Yoast's approach). Mangools'
 *     lesson is why: a destination truncates by drawn pixel width on the rendered
 *     line, not by counting characters, so any character-based "will it fit" verdict
 *     would be confidently wrong. The count under the field is a separate fact — the
 *     hard limit — and never a truncation prediction.
 *  2. **Nothing false is drawn.** The studio has no image, no channel name, no view
 *     count and no upload date, so it draws none of them. Where one of those occupies
 *     space that changes the layout, an obvious grey placeholder bar stands in its
 *     place, and the frame says so in words. A plausible-looking "1.2M views" would
 *     be a fabricated number in a product that refuses fabricated numbers (ADR 0004).
 *  3. **It says it is a mock.** Every frame carries the same plain line. Real
 *     destination surfaces vary by device, account and whatever they are testing that
 *     week; Hootsuite, vidIQ and Yoast all disclaim exactly this, and so do we.
 *  4. **A frame is DATA, and it never becomes a file.** The surfaces come from the
 *     destination profile in the packs; nothing here is serialized, exported, or
 *     written into a deliverable. Export reads sections, and only sections.
 *
 * There is no score, no heat map, no "click likelihood", no A/B verdict and no
 * generated anything — the whole family of things the tools we studied do that this
 * studio will not.
 */
interface PackagingPreviewProps {
  surface: PackagingSurface
  /** The title candidate being shown — not necessarily the chosen one. */
  title: string
  /** The thumbnail-text candidate being shown. */
  thumbnailText: string
  description: string
  /** The speaking clock, as the badge that really sits over a thumbnail's corner. */
  duration: string
  /** The document's own title, used only as the honest empty state for the title slot. */
  emptyTitleHint: string
}

/** The image slot: the studio holds the WORDS that go on a thumbnail, never a picture. */
function ThumbnailFrame({
  thumbnailText,
  duration,
  size,
}: {
  thumbnailText: string
  duration: string
  size: 'wide' | 'small'
}) {
  return (
    <div className={`pk-thumb pk-thumb--${size}`}>
      <div className="pk-thumb__plate" aria-hidden="true" />
      {thumbnailText ? (
        <p className="pk-thumb__text">
          <Bidi>{thumbnailText}</Bidi>
        </p>
      ) : (
        <p className="w-empty pk-thumb__empty">No thumbnail text yet</p>
      )}
      {/* The duration badge sits exactly where the destination puts it, because the
          most common thing it does is cover the end of the thumbnail's own words. */}
      <span className="pk-thumb__badge">{duration}</span>
    </div>
  )
}

/** The two grey bars standing in for a channel name and a view count. */
function ChromePlaceholders() {
  return (
    <div className="pk-chrome" aria-hidden="true">
      <span className="pk-chrome__bar pk-chrome__bar--name" />
      <span className="pk-chrome__bar pk-chrome__bar--meta" />
    </div>
  )
}

/**
 * A NEIGHBOUR in the home feed: another video, drawn as nothing at all (N5).
 *
 * This is the piece ADR 0024 deferred, and the reason it deferred it is the reason
 * these tiles are empty. A home feed is mostly other people's videos, and the honest
 * way to draw one is to draw the SHAPE and refuse the content: an empty 16:9 plate and
 * two grey bars where a title and a channel would be. No invented titles, no invented
 * channels, no invented view counts — rule 2 of this file, applied to the one surface
 * where breaking it would have been easiest and most tempting.
 *
 * They are `aria-hidden` because they say nothing: to a screen reader a placeholder
 * tile is noise, and the frame's own caption already explains what they stand for.
 */
function NeighbourTile() {
  return (
    <div className="pk-neighbour" aria-hidden="true">
      <div className="pk-neighbour__plate" />
      <span className="pk-chrome__bar pk-neighbour__bar--title" />
      <span className="pk-chrome__bar pk-neighbour__bar--meta" />
    </div>
  )
}

function TitleSlot({ title, emptyTitleHint }: { title: string; emptyTitleHint: string }) {
  return title ? (
    <p className="w-row-title pk-frame__title">
      <Bidi>{title}</Bidi>
    </p>
  ) : (
    <p className="w-row-title pk-frame__title is-empty">{emptyTitleHint}</p>
  )
}

export function PackagingPreview({
  surface,
  title,
  thumbnailText,
  description,
  duration,
  emptyTitleHint,
}: PackagingPreviewProps) {
  const snippet = description.replace(/\s+/g, ' ').trim()

  if (surface.id === 'thumbnail') {
    return (
      <div className="pk-frame pk-frame--thumbnail">
        <ThumbnailFrame thumbnailText={thumbnailText} duration={duration} size="wide" />
      </div>
    )
  }

  if (surface.id === 'mobile') {
    return (
      <div className="pk-frame pk-frame--mobile">
        <ThumbnailFrame thumbnailText={thumbnailText} duration={duration} size="wide" />
        <div className="pk-frame__body">
          <TitleSlot title={title} emptyTitleHint={emptyTitleHint} />
          <ChromePlaceholders />
        </div>
      </div>
    )
  }

  if (surface.id === 'home') {
    /**
     * The writer's video sits SECOND in a row of three — not first. A tile at the start
     * of a grid is read in isolation, which is the reading every other surface here
     * already gives; the whole point of this frame is the one that has a neighbour on
     * each side competing for the same glance. Three across is the narrowest grid a
     * desktop home feed uses, and it is what fits the preview column beside the fields.
     */
    return (
      <div className="pk-frame pk-frame--home">
        <NeighbourTile />
        <div className="pk-home__mine">
          <ThumbnailFrame thumbnailText={thumbnailText} duration={duration} size="wide" />
          <div className="pk-frame__body">
            <TitleSlot title={title} emptyTitleHint={emptyTitleHint} />
            <ChromePlaceholders />
          </div>
        </div>
        <NeighbourTile />
      </div>
    )
  }

  if (surface.id === 'suggested') {
    return (
      <div className="pk-frame pk-frame--suggested">
        <ThumbnailFrame thumbnailText={thumbnailText} duration={duration} size="small" />
        <div className="pk-frame__body">
          <TitleSlot title={title} emptyTitleHint={emptyTitleHint} />
          <ChromePlaceholders />
        </div>
      </div>
    )
  }

  // Search: the one surface that also shows any of the description.
  return (
    <div className="pk-frame pk-frame--search">
      <ThumbnailFrame thumbnailText={thumbnailText} duration={duration} size="wide" />
      <div className="pk-frame__body">
        <TitleSlot title={title} emptyTitleHint={emptyTitleHint} />
        <ChromePlaceholders />
        {snippet ? (
          <p className="w-meta pk-frame__snippet">
            <Bidi>{snippet}</Bidi>
          </p>
        ) : (
          <p className="w-meta pk-frame__snippet is-empty">No description yet</p>
        )}
      </div>
    </div>
  )
}
