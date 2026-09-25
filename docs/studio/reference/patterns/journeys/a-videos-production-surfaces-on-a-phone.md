# A video's production surfaces on a phone: the shot list, the pronouncer, takes, packaging, shorts, the running order, the board

_A journey record (ADR 0237), written from `journeys/TEMPLATE.md` on 2026-09-25 by Pass C of the mobile grounding (Opus 5.5, a subagent). The desk's takes journey is `docs/studio/reference/patterns/journeys/takes.md`. Section 8 of `../mobile-instruments-journey-2026-09-25.md` holds the evidence and the reading of the code. Draft for the main session._

- **Journey:** A writer or an editor on a phone steps through the shot list on set, fills a shot's fields, adds a name to the pronouncer, switches a take, checks the packaging and the shorts, and (when ADR 0239's instruments are built) reads the running order and moves a piece to its next stage.
- **Who walks it:** the writer and the people the video is handed to; on set, often on a phone.
- **Primary product:** Apple Numbers' form on iPhone and iPad: one record at a time, "each row of your table is shown as a record, and each column corresponds with a field", with previous and next, in step with the table.
- **Cross-checks:** Excel's Cards View (a card per row, for when "columns often span beyond the limits of a screen"), Airtable's record view, NN/g's mobile tables, StudioBinder on a phone ("Track your day's progress on your phone. See what's done, and what's left to do."), YouTube Studio's edit screen (no preview), Final Draft Go and Scrivener for iOS (what they drop), Trello and Linear (a board on a phone).
- **Sources:** Numbers for iPhone, "Enter data using forms", https://support.apple.com/guide/numbers-iphone/enter-data-using-forms-tan66fd732f9/ios · Microsoft 365 Blog, Cards View · Airtable Support, "Mobile interfaces in Airtable" · NN/g, https://www.nngroup.com/articles/mobile-tables/ · StudioBinder, https://www.studiobinder.com/shot-list-storyboard/ · YouTube Help, https://support.google.com/youtube/answer/57407 and /answer/72431 · Final Draft KB, FD Go Mobile · Literature & Latte, Scrivener for iOS KB and App Store listing. All read 2026-09-25 (`../mobile-instruments-evidence-2026-09-25/tables-and-boards.md`, `../mobile-instruments-evidence-2026-09-25/production-tools-on-phones.md`).
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | opens the table's form | the first record, field by field | `../patterns/a-table-or-grid-on-a-phone.md` | "each row of your table is shown as a record" (Numbers) |
| 2 | app | taps a field and changes it | the field; the table changes with it | same record | none given beyond "tap fields to enter/edit data" |
| 3 | app | taps next | the next record | same record | previous and next buttons (Numbers) |
| 4 | app | taps add | a new record, a new row | same record | an add button (Numbers) |
| 5 | app | taps Go To Source Table | the grid | same record | "Go To Source Table" (Numbers) |

**Counts:** make the form once 3 taps (Add Sheet, New Form, the table) · a field 1 tap and the typing · next 1 · add 1 · 0 emails.

## Variants

- **The studio's shot list, on a phone (proposed):** a list under each section's heading, one row per shot: the passage, its Start and End, its Visual, its Delivery mark trailing; a tap opens the shot's record (the passage and times read-only, then Delivery, Visual, Footage type, Source, Notes, full width), Previous shot and Next shot, Remove at the end. Open a shot 1 · next 1 · change its Delivery 2. "Download CSV", "Download a readable page" and "Send a copy" at the list's head.
- **The studio's shot list today, on the phone shell:** a 44rem table of inputs in a sideways scroller inside 343px (`deliverables.css:190-201`).
- **The pronouncer (proposed):** a list of terms, the term and "Say it like"; a tap opens the five fields with Previous term and Next term; "Add a term" adds and opens one. **Today:** every term's five fields open at once.
- **Takes (proposed):** the Inspector as a sheet at the medium detent over the section (Pass A's `a-sheet-and-its-heights.md`), its stepper "‹ 2 of 3 ›", "+", "−" at 44px; add 1, switch 1, remove 1, as the desk's `takes.md`. **Today:** inside the full-screen Inspector, the section out of sight. Final Draft Go and Scrivener for iOS drop their equivalents on the phone; the studio keeps the job.
- **Packaging and Shorts:** the fields, then the preview or the drawn frame, as today (one column). YouTube Studio's phone edit screen describes no preview; the studio's is kept. The home-feed frame's three tiles are a desk's feed; a phone frame is an open point (YouTube's phone feed was not read).
- **Translations:** source above target, as today.
- **The running order (ADR 0239 I-1, proposed and not built):** a list, the item's title and on its second line its front time, length and back time. No rundown product documents a phone view; LASSO's phones follow "the show caller's position in real-time".
- **The production board (ADR 0239 I-2, proposed and not built):** a list grouped by stage; a piece's stage changed from its row's menu, the stages listed with the current one checked (Trello's "Move Card"). Linear's phone app is a list with no board.
- **On a tablet:** the desk's tables at regular width, where each fits (the shot list's 44rem is 704px); below its own width, the list and record.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1 | the list is the table's phone form; there is no separate form to make | the studio's rows are derived from the script; the list and the record are views of the same rows | ADR 0025 |
| 3 | Previous shot · Next shot; Previous term · Next term | the studio's step words with the record's noun | ADR 0039 |
| 5 | Back, not "Go To Source Table" | the list is the source on a phone; Pass A's navigation stack | Material list-detail |
| desk | a row that opens its record, asked for on the desk too | the desk cannot step shot by shot today | open point for the main session |
| takes | the Inspector as a nonmodal sheet over the section | ADR 0110 §2 asks for the Inspector as a non-modal sheet; the built shell draws it full screen | ADR 0110 §2 |
