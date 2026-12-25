# An episode page

_A pattern record (ADR 0237), written from `TEMPLATE.md` for the podcast's episode page (ADR 0238 P-4, `../podcast-episode-page-2026-12-26.md`). Provenance: Opus 5.6 · subagent · 2026-12-26._

- **Pattern:** the show notes of an episode, some written each time and some filled in from what the show already holds.
- **Sources:**
  - Transistor, "How do I use the placeholder tags in my Show Notes?", https://support.transistor.fm/en/article/how-do-i-use-the-placeholder-tags-in-my-show-notes-vieyuv/: a tag is put where the chapters or the people should appear, empty tags are skipped, and a template puts the same tags in every episode.
  - Captivate, "Dynamic Show Notes Builder", https://help.captivate.fm/en/article/dynamic-show-notes-builder-overview-faq-jyba9/: blocks are dynamic; a static one goes in as plain text and no longer changes with its source.
  - Microsoft Word, `Field.Unlink`, https://learn.microsoft.com/office/vba/api/word.field.unlink (from search text): the field is replaced by its latest result, as ordinary text.
  - WordPress's block editor, https://wordpress.org/support/article/wordpress-block-editor/ (from search text): "copy all content on the post/page", in the Options menu.
  - The order of parts: Fnjan's and Sowt's public feeds, and H §8 (`../podcast-grounding-hand-off-2026-09-25.md`).
  - Sending it: [sending-a-page-for-comments.md](sending-a-page-for-comments.md).
  - **Where they differ:** Transistor and Captivate show a code in the editor and the words only once published. The record shows the words in the page, as Word does with a field.
  - Credits, from 8 on: Transistor, https://transistor.fm/changelog/people/ (guests, hosts, editors, writers, designers, composers, producers, chosen on an episode); Podcasting 2.0 `podcast:person`, https://github.com/Podcastindex-org/podcast-namespace/blob/main/docs/tags/person.md, and its `taxonomy.json` (an episode's people replace the show's; a missing role is read as "host"; names to 128 characters); the credit lines of Sowt's «عيب» and Kerning Cultures' «بزنس المحتوى», public feeds.
- **Date:** 2026-12-26

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Show Notes | The page. |
| 2 | text | [the opening words] | Written for this episode. |
| 3 | text | [the chapters with their timestamps] | Filled in where the tag stands. |
| 4 | text | Creators & Guests | The people on the episode, filled in. |
| 5 | text | [the template's words] | The same in every episode. |
| 6 | toggle | dynamic; static | Keeps a block filled, or makes it plain text. |
| 7 | menu item | Copy all content | The whole page to the clipboard. |
| 8 | heading | People | Who is on the show or the episode. |
| 9 | field | [name] | The person. |
| 10 | other control | Host; Co-Host; Producer; Executive Producer; Writer; Researcher; Story Editor; Fact Checker; Audio Editor; Sound Designer; Audio Engineer; Composer | What they did. |

## Steps

1. The writer opens the episode's notes. The template's blocks are there.
2. They write the opening.
3. They move a block to where it should appear, or take it out.
4. They make a block plain text where this episode needs other words.
5. They list the regular people once for the show. For an episode someone else worked on, they change its list.
6. They copy the page, or publish it.

## Sizes, states and gestures

- A filled part stands on a darker ground, is not typed in, and is dragged and cut as any part is.
- A filled part with nothing to say puts nothing in the page and in the files, its heading included.
- Chapters with no time from the cut go out as titles alone.
- A link is off until it is ticked: a source is the writer's until they say so.
- Credits: one line to a role, people with the same role together, in the list's order. Rows are dragged.
- English: "Hosted by", "Produced by", "Written by", then the names. Arabic: the noun, then the names joined with و.
- A name already in Names and terms is offered as it is typed.
- An episode marked Published keeps the list it had.
- A role that is not in the taxonomy is written on the page and left out of the feed's tags.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Episode page | The ADR's name for it, in Deliverables and Hand off. | ADR 0238 |
| 1 | No episode page yet. | The greyed row, where nobody who may edit has opened it. | ADR 0238 |
| 2 | Opening | The first part's kind. It has no heading of its own. | ADR 0238 |
| 3 | In this episode; فصول الحلقة | The part's heading. The Arabic is Sowt's. | ADR 0219 |
| 4 | Guest; الضيف; Credits; فريق الإنتاج | The guest and the makers are two parts, as in the feeds. | ADR 0238; ADR 0219 |
| 4 | Links; روابط الحلقة; Sponsors; شكرًا لشركائنا في الحلقة | The two other filled parts. The Arabic is Fnjan's. | ADR 0219 |
| 3 | From the episode; From the guest's page; From the sources; From the template | After a filled part's heading, and the way there. | ADR 0238 |
| 3 | From: Chapters; Episode template | The Inspector's row for a filled part, and the way there. | ADR 0238 |
| 1 | Apple Podcasts: [1,212] of 4,000 bytes; YouTube: [1,140] of 5,000 characters | The Inspector's counts of the page. | ADR 0208 |
| 3 | On the page | The list of ticks for what is in a filled part, as On the sheet is for the guest's sheet. | ADR 0238 |
| 5 | For the listener | The template's part that every page carries and nobody says, beside For the guest. | ADR 0238 |
| 6 | Turn into text | The act that makes a filled part ordinary writing. Undo returns it. | ADR 0238 |
| 7 | Copy page | The Inspector's rows are short. In the Inspector, in Edit and in a phone's More. | ADR 0039 |
| 7 | Send a page… | The studio's own way out. | ADR 0235 |
| 8 | Credits | "People" would hold the guests, who are chosen on the episode. | ADR 0238 |
| 10 | تقديم; إعداد; كتابة; إنتاج; تحرير; البحث; التصميم الصوتي; الهندسة الصوتية; الإشراف التحريري; النشر | The words found in Arabic feeds. No other role is offered in Arabic. | ADR 0219 |
| 10 | Other… | A role that is typed. | ADR 0238 |
| 9 | Person | With the plus sign the studio's other lists have. | ADR 0238 |
| 9 | Use the show's | Takes an episode's own list away. Greyed where it has none. | ADR 0238 |
