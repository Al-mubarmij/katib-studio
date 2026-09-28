/**
 * A DIMMED ACT'S REASON, SAID ON A TAP (ADR 0247 P2G). At a desk a dimmed control says why in
 * its tooltip, on hover and on focus (`Tooltip.tsx`), and a phone's menus say it as the row's
 * second line (the phone design's 3.3). A button on a phone's bar has neither: a finger never
 * hovers, and the bar has no room for a second line. So a tap on a dimmed act on a bar (the
 * docked toolbar's, the bar on the keyboard's, the top bar's primary act) says its reason as the
 * phone's notice (3.11), the passing line Android apps give for an act that cannot run yet.
 *
 * The notice belongs to the studio's session, which `shared/` never imports (ADR 0002's
 * layering), so the session listens here once (`StudioProvider.tsx`), the way the page's one
 * history stack is held in `historyStack.ts`. With no listener (a part drawn alone, a test)
 * the tap says nothing, as it did before.
 */

type Say = (reason: string) => void

let listener: Say | null = null

/** The session's ear: every reason said after this goes to `say`, until the returned call. */
export function hearDimmedReasons(say: Say): () => void {
  listener = say
  return () => {
    if (listener === say) listener = null
  }
}

/** A dimmed act was tapped: say why, when there is a why. */
export function sayDimmedReason(reason: string | null | undefined): void {
  if (reason) listener?.(reason)
}
