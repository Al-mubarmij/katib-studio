# Reviewing a shared project on a phone

_A journey record (ADR 0237), written from `journeys/TEMPLATE.md` on 2026-09-25 by Pass C of the mobile grounding (Opus 5.5, a subagent). The desk's records: `docs/studio/reference/patterns/comments-in-a-document.md`, `suggesting-edits.md` (S-17, planned), `version-history-in-a-document.md`, and the journey `journeys/invited-by-email.md`. Opening the link and signing in are Pass A's; commenting on the page is Pass B's. Section 6 of `../mobile-instruments-journey-2026-09-25.md` holds the evidence. Draft for the main session._

- **Journey:** An editor or a reviewer opens a shared project on a phone, reads it, comments and replies, accepts or rejects suggestions, resolves, and, where their role stops them, asks for more.
- **Who walks it:** a project's editors, commenters and viewers; a few per project, often on a phone first.
- **Primary product:** Google Docs on Android and iPhone: the product ADR 0236 names, with the same roles, and per-platform phone steps for comments and suggestions.
- **Cross-checks:** Word for iPhone and iPad (Track Changes; one screen more on iPhone), Apple Pages (a comment as a sheet with a handle on iPhone; no resolve), Figma mobile (a reviewer's app by design: "It's not possible to edit Figma Design files … using the mobile app"), Notion mobile (five roles).
- **Sources:** Google Docs Editors Help, https://support.google.com/docs/answer/65129, /answer/6033474, /answer/6239515, /answer/190843 (Android and iPhone & iPad tabs) · Microsoft Support, "Track changes in Word" · Pages for iPhone and iPad, "Add and print comments", "Track changes" · Figma Help, "Guide to the Figma mobile app" · Notion Help, "Notion workspaces on mobile". All read 2026-09-25 (`../mobile-instruments-evidence-2026-09-25/review-history-trash-properties.md` Q1).
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | phone | opens the shared document | the document | Pass A's invite journey | none given on the help pages read |
| 2 | app | selects text, taps More, then Add Comment | the comment box | `docs/studio/reference/patterns/comments-in-a-document.md` | "Tap More... and then Add Comment" (Android); "tap Add Comment" (iPhone) |
| 3 | app | types and sends | the comment in the document | same record | "Tap Send" (Android); "Tap Done" (iPhone) |
| 4 | app | replies to a comment | the thread | same record | "At the bottom, tap Add a reply" (Android) |
| 5 | app | taps a suggestion, then Accept or Reject | the text changed or restored | `docs/studio/reference/patterns/suggesting-edits.md` | "tap Suggestion", then "Accept" or "Reject" (Android) |
| 6 | app | resolves the comment | the comment closed | same record | "Above the comment, tap Resolve." (Android) |

**Counts:** a comment 3 taps and the typing · a reply 2 and the typing · a verdict 2 (Android) or 3 (iPhone) · resolve 1 · 0 emails · 1 typed field per comment.

## Variants

- **Suggesting on Docs' phone app:** "tap More", turn on "Suggest changes": one switch where the desk has three modes.
- **What Docs does not do on a phone:** "You can only request edit access from a computer"; "To see version history, open a document at docs.google.com on a computer."
- **Word for iPhone:** "Tap the edit button to open the ribbon. Tap Home, then tap Review" before Track Changes; iPad reaches Review directly.
- **Pages on iPhone:** a comment closes by "swipe down on the handle at the top of the comment"; no resolve, only Delete.
- **The studio, on a phone (proposed):** opened from the invite link (Pass A); comments, replies and resolve as Pass B's records; a comment as a sheet with a handle; when S-17 lands, "Suggest changes" as one switch in More and a verdict in 2 taps from the suggestion's card; every act a role cannot take shown greyed, its reason shown on a press (no hover on a phone); "Ask to edit" from that reason; version history as `version-history-on-a-phone.md`; the brief, the materials and the hand-off read as the desk shows them to the role.
- **The studio today, on a phone:** the wall (ADR 0150), which uses up the invite link (`journeys/invited-by-email.md`).
- **On a tablet:** the desk's comment margin at regular width (Pass B).

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1 | the invite link opens the project with its role | today the wall uses the link up | Pass A's record on the wall; ADR 0150 |
| greyed acts | the reason shown on a press | "greyed with its reason, never hidden" needs a touch path without hover | ADR 0047; ADR 0236 §2a |
| asking for access | "Request edit access" on a phone | Docs sends the person to a computer; the studio's row and request exist already | ADR 0236 S-6b |
| history | version history on a phone | Docs does not; Notion does; the owner's bar is the whole studio | `version-history-on-a-phone.md` |
| 6 | resolve kept | the desk resolves (Docs, Word); Pages' delete-only is not followed | `comments-in-a-document.md` |
