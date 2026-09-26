/**
 * Precedent: reference/patterns/acting-on-words-selected-in-a-source.md, "Insert into the
 * writing" beside "+ keyword" at the words (Zotero's "Add to Note", Differences row 2), and
 * on every marked passage's row of the material's own page
 * (reference/patterns/a-materials-own-page.md).
 */
import { Tooltip } from '@/shared/Tooltip'

/**
 * ONE INSERT BUTTON, TWO PLACES: at the selection, beside "+ keyword", and on every
 * marked passage's row. Greyed through the shared `Tooltip`, never a native `title`
 * (ADR 0142).
 */
export function InsertPassageButton({ words, reason, onInsert }: { words: string; reason: string | null; onInsert: () => void }) {
  return (
    <Tooltip label={reason ?? undefined}>
      <button
        type="button"
        className="ed-control"
        disabled={reason !== null}
        aria-label={words ? `Insert “${words}” into the writing` : undefined}
        onClick={onInsert}
      >
        Insert into the writing
      </button>
    </Tooltip>
  )
}
