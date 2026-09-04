import {
  addLexiconEntry,
  removeLexiconEntry,
  updateLexiconEntry,
  type LexiconEntry,
} from '@katib/core'
import { HelpLink } from '@/shared/helpLink'

/**
 * NAMES AND TERMS (ADR 0186) — the words this project spells its own way.
 *
 * A writer's own work carries words no dictionary knows: the people in it, the places, a
 * coined term, a product, a character, the spelling this particular piece has settled on
 * for a foreign name. The studio had nowhere to be told so, which cost twice — the Arabic
 * spelling check spoke about words that were never wrong, and the person who receives the
 * finished script received no list of them.
 *
 * THE FORM IS TRANSCRIBED, not composed, and from two places at once because the trade
 * keeps this list in two different ways.
 *
 *  · The SHAPE of the page is the checker's own: a standing list of every word added,
 *    each with a remove beside it, plus one control that adds a row. That is Word's
 *    Custom Dictionaries ▸ Edit Word List, Google Docs' personal-dictionary page and
 *    ProWritingAid's own — every product checked ships the same list-with-a-remove, and
 *    every one of them is reachable both from a flag in the text and from a page of its
 *    own, which is why this list has three ways in rather than one.
 *  · The CONTENT of a row is the editorial trade's: a copyeditor's style sheet keeps the
 *    word as decided AND the decision beside it, and a show's glossary handed to a
 *    translator keeps a line of background beside each name. So a row here is the word
 *    plus one plain line, where every checker's is a bare word with nowhere to say why.
 *
 * TWO FIELDS AND NO MORE. A termbase (TBX/ISO 30042) would add a status, a definition and
 * per-language equivalents; World Anvil would add twenty-five templates. Both are real,
 * both are richer, and both are built for someone whose whole job is the list. A row a
 * writer will not fill in ships empty, so everything past the word has to earn its typing
 * — and the two things that already have a home here do not get a second one: how to SAY
 * a name is the Pronunciation list (ADR 0073), and what must not be translated is the
 * translator's own mark (ADR 0100).
 *
 * The record belongs to the PROJECT, not to a document and not to the studio. One job's
 * names are not another's, which is the scope the trade itself keeps — a style sheet is
 * built for one book (or one series), a termbase is attached per project, a show's
 * glossary belongs to that show. The account-wide dictionary every checker ships instead
 * is the shape this deliberately refuses, and the research names its cost in the vendors'
 * own terms: a word taught while writing one thing stops being flagged while writing
 * every other thing, for ever, with nowhere to look at what was taught.
 *
 * Precedent: research/writers-own-words-dictionaries-and-glossaries.md — §1 for the
 * list-with-a-remove page and the add-from-the-flag route, §2 for the style sheet's
 * word-plus-decision row and its scope of one work, §3 for the termbase richness this
 * refuses, §4 for the list travelling on to whoever receives the script.
 */
interface TermsViewProps {
  entries: readonly LexiconEntry[]
  onEdit: (
    updater: (entries: readonly LexiconEntry[]) => readonly LexiconEntry[],
    coalesceKey?: string,
  ) => void
  /** Mint a row id the way every other record in this studio gets one. */
  mintId: () => string
}

export function TermsView({ entries, onEdit, mintId }: TermsViewProps) {
  return (
    <div className="tm-view">
      <header className="tm-head">
        <h1 className="w-page-title tm-head__title">Names and terms</h1>
        <p className="w-meta tm-head__meta">
          <HelpLink topic="names-and-terms" />
        </p>
      </header>

      <div className="tm-actions">
        <button
          type="button"
          className="ed-control tm-btn"
          onClick={() => onEdit((current) => addLexiconEntry(current, mintId()))}
        >
          Add a word
        </button>
      </div>

      {entries.length === 0 ? (
        <p className="w-empty tm-empty">
          Nothing here yet. Add a name or a term this project spells its own way, and it goes out
          with the script when you hand it off.
        </p>
      ) : (
        <ul className="tm-list">
          {entries.map((entry) => (
            <li className="tm-row" key={entry.id}>
              {/* `dir="auto"` on every field, never a language select: the letters
                  already say which way the word runs, and a writer working in both
                  languages types both into the same list. */}
              <input
                className="ed-input ed-input--well tm-input tm-input--word"
                dir="auto"
                value={entry.word}
                placeholder="Word or name"
                aria-label="Word or name"
                onChange={(event) =>
                  onEdit(
                    (current) => updateLexiconEntry(current, entry.id, { word: event.target.value }),
                    `lexicon:${entry.id}:word`,
                  )
                }
              />
              <input
                className="ed-input ed-input--well tm-input"
                dir="auto"
                value={entry.note ?? ''}
                placeholder="What it is (optional)"
                aria-label="What it is"
                onChange={(event) =>
                  onEdit(
                    (current) => updateLexiconEntry(current, entry.id, { note: event.target.value }),
                    `lexicon:${entry.id}:note`,
                  )
                }
              />
              <button
                type="button"
                className="ed-control tm-btn tm-btn--quiet"
                aria-label={`Remove ${entry.word || 'this word'}`}
                onClick={() => onEdit((current) => removeLexiconEntry(current, entry.id))}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
