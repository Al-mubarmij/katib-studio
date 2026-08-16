/**
 * The pinned promise strip — a slim, always-present line in the project bar at the top
 * of the workspace. It reserves the home for a video's PROMISE (its title and hook),
 * which the tree's **Packaging** node will supply in a later phase (packaging-first,
 * ledger §5.1): set the promise early, keep it pinned while you draft.
 *
 * Shipped under ADR 0022 at the top of the retired "Write" room; ADR 0023 retires the
 * room bar and re-homes the strip in the project bar, unchanged in substance. It stays
 * in the non-scrolling chrome above the manuscript, so it stays put ("pinned") while
 * the writing scrolls beneath it.
 *
 * In THIS phase it is empty, so it is an honest placeholder — it names what will pin
 * here and where it comes from, shows no invented title, and carries no dead control
 * (ADR 0004). When Packaging lands, the title/hook render here inside a bidi isolate so
 * an Arabic promise stays RTL in the English chrome.
 */
export function PromiseStrip() {
  return (
    <div className="promise-strip" aria-label="Promise">
      <span className="promise-strip__label">Promise</span>
      <span className="promise-strip__placeholder">
        Set the title and hook in Packaging to pin them here while you write.
      </span>
    </div>
  )
}
