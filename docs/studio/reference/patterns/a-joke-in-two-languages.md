# One joke, in two languages

_A pattern record (ADR 0237), written from `TEMPLATE.md` for Stand-up (ADR 0262 SU-4; the design's job 22). Provenance: Opus 5.6 · subagent · 2026-12-29; Polylang's page and Wikipedia's Help were read at the source that day, WPML's support threads as a search gave them._

- **Pattern:** a piece exists in two languages, and each is a piece of its own. The two know of each other: one is made from the other, or two there already are tied, and from one the other is a press away.
- **Sources:**
  - Polylang, [Translating pages, posts, categories and tags](https://polylang.pro/documentation/support/getting-started/translating-pages-posts-categories-and-tags/): in a box beside the page “You can create a new translation by clicking on the [+] icon”, or “choose, thanks to the autocomplete input field, an already existing page as translation”; the pencil opens it. “It is not mandatory to translate all the content.” This record follows it for the card.
  - WPML, [Link existing pages](https://wpml.org/forums/topic/link-existing-pages): “Connect with translations” lists only pages that are not tied to another.
  - Wikipedia, [Interlanguage links](https://en.wikipedia.org/wiki/Help:Interlanguage_links): the other article is named in its own script beside the title, a press opens it, and the two may say different things.
  - The studio's [pane beside the page](the-reading-pane-beside-the-editor.md), and a phone's [sheet over it](reading-a-second-document-beside-the-writing.md).
  - Two comics who work in both, and a duo who rebuilt most of an act for the second language (`../../research/people-with-no-fixed-way.md`): what is funny in one may not be in the other.
  - **Where they differ:** Polylang and WPML know which language each page is in, and WPML marks a translation as needing an update when the first changes. A comic's joke is often in both at once, so the studio does not say which language a joke is in, and neither is the first.
- **Date:** 2026-12-29

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Languages | The card beside the page. |
| 2 | button | + | Makes the other one, empty, tied to this. |
| 3 | field | [an existing page] | Ties one that is there. |
| 4 | button | [the other's name] | Opens it. |
| 5 | button | [remove] | Unties the two. Both stay. |
| 6 | button | [its name, by the title] | On the page itself: from one to the other. |

## Steps

1. The comic is in the joke she tells in Khartoum. In the card she presses New joke.
2. An empty one stands after it with the caret in it, and the first is beside it to write from. On a phone the first is one touch away, over the lower half of the page.
3. She writes what works in the other room. Its takes, its callbacks, its length and its gigs are its own.
4. From either, the name of the other opens it. Open in full goes to it, and the one she left is beside.
5. She puts it in Saturday's set. If the set has the first one too, both rows say they are the same joke.

## Sizes, states and gestures

- The name by the title is a line of small words with the pane's sign before it, 24 px at a desk and 44 on a phone or a tablet; on a phone it stands under the title. Each name runs its own way, whichever way the title does.
- The pane shows the other as it reads now, with each line on its own side. It is read there and written on the page.
- A joke that has its other language offers no choice until that one is removed, and is not offered to a third.
- With the other one cut, both signs are gone; restored, they are back.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Other language | One other, and not a list of languages. | ADR 0262 SU-4 |
| 2 | New joke | The studio's words for it, at the head of the choice. | ADR 0262 SU-1 |
| 3 | Choose a joke… | As for a callback: a menu at a desk, a page of rows on a phone. | [a-set-against-its-minutes](a-set-against-its-minutes.md) |
| 5 | Remove | [a-set-against-its-minutes](a-set-against-its-minutes.md) | ADR 0262 SU-2 |
| 5 | Remove “[joke]” | The same, named. | ADR 0046 |
| 4 | Open in full | From the pane to the page. | [the-reading-pane-beside-the-editor](the-reading-pane-beside-the-editor.md) |
| 4 | Close the joke pane | The pane's own control. | ADR 0046 |
| 4 | Resize joke pane | The pane's edge. | ADR 0046 |
| 4 | Nothing written yet. | The other has no words. | ADR 0238 P-2b |
| 6 | Same joke as [joke] | On a set's row, where both are in it: the room would hear it twice. | ADR 0262 SU-4 |
