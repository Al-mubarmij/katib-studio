import { Bidi } from '@katib/ui'
import { type VideoPromise } from '@katib/core'

/**
 * The pinned promise strip — a slim, always-present line in the project bar at the top
 * of the workspace, holding the video's PROMISE: its chosen title, and the line the
 * script opens with.
 *
 * This is the packaging-first working order (ledger §5.1, ADR 0024): decide what the
 * video promises, then keep that promise in front of you while you write the thing
 * that has to deliver it. It lives in the non-scrolling chrome above the manuscript,
 * so it stays put ("pinned") while the writing scrolls beneath it.
 *
 * Both halves are read LIVE and neither is a copy: the title is whichever option is
 * marked chosen in Packaging, and the hook is the first line of the script's own hook
 * section. Rewriting either updates this strip, which is the whole point — a pinned
 * promise that could go stale would be worse than none.
 *
 * Until the writer has written a title, the strip says plainly where one comes from
 * rather than showing an invented line (ADR 0004). Both halves render inside a bidi
 * isolate, so an Arabic promise stays RTL inside the LTR English chrome.
 *
 * Shipped under ADR 0022 at the top of the retired "Write" room; ADR 0023 re-homed it
 * in the project bar; ADR 0024 filled it. It was never rebuilt.
 */
interface PromiseStripProps {
  /** The live promise, or null in a context with no open document. */
  promise: VideoPromise | null
}

export function PromiseStrip({ promise }: PromiseStripProps) {
  const idea = promise?.idea ?? ''
  const title = promise?.title ?? ''
  const hook = promise?.hook ?? ''

  return (
    <div className="promise-strip" aria-label="Promise">
      <span className="promise-strip__label">Promise</span>
      {idea || title || hook ? (
        <span className="promise-strip__promise">
          {/* The brief's one idea leads: it is what is being promised, where the title
              is how that promise is sold and the hook is how it opens (ADR 0026). Read
              live from the Brief, like the other two from Packaging and the script. */}
          {idea && (
            <span className="promise-strip__idea">
              <Bidi>{idea}</Bidi>
            </span>
          )}
          {idea && (title || hook) && <span className="promise-strip__sep" aria-hidden="true" />}
          {title && (
            <span className="promise-strip__title">
              <Bidi>{title}</Bidi>
            </span>
          )}
          {title && hook && <span className="promise-strip__sep" aria-hidden="true" />}
          {hook && (
            <span className="promise-strip__hook">
              <Bidi>{hook}</Bidi>
            </span>
          )}
        </span>
      ) : (
        <span className="promise-strip__placeholder">
          Write the one idea in the Brief, set the title in Packaging, and write the hook,
          to pin them here while you work.
        </span>
      )}
    </div>
  )
}
