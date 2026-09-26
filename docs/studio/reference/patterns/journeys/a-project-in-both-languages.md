# A project in both languages

_A journey record (ADR 0237). Drafted 2026-09-25 by the Arabic grounding pass; not yet
indexed in `../../INDEX.md` (read-only pass)._

- **Journey:** a writer writes a piece in one language and writes it again in the other,
  so that both leave the studio as equals (CHARTER p7; ADR 0203)
- **Who walks it:** a writer or a copywriter serving a bilingual market; one per project that
  ships in both languages
- **Primary product:** the CAT tools' grid (Trados Studio, memoQ), because "every CAT tool
  surveyed pairs source and target per segment, always in the same view", and one target
  language is edited at a time, chosen from a list
  (`research/transcripts-captions-and-translation.md:304-341, 384-406`)
- **Cross-checks:** YouTube Studio's subtitle languages (a picker over a curated list);
  OmegaT (one active segment, source shown, target typed below); the Arabic trade's bilingual
  layout rule ("Arabic sits to the right… English on the left"; stacked, "Arabic
  conventionally sits above English", `research/copywriting-discovery-arabic-and-mena-market.md` F15)
- **Sources:** https://docs.rws.com/en-US/trados-studio-2022-sr1-1076802/editing-target-segments-354004
  and https://docs.memoq.com/current/en/Workspace/the-grid.html (fetched 2026-08-21);
  `research/register-and-language-variety.md:5, 39-49` (YouTube Studio "ADD LANGUAGE"; the
  BCP 47 subtags `ar`, `arz`, `apc`, `afb`, `ary`); ADR 0203; `DeliverablesView.tsx:932-1127`
- **Date:** 2026-09-25

## The path

### The precedent

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | adds the second language from a list | the language picker | — | "ADD LANGUAGE" (YouTube Studio) |
| 2 | app | opens the grid: one row per segment, source beside target | the grid | — | "source segment", "target segment", "row number", "status indicator" (Trados) |
| 3 | app | clicks in a target cell and types; Tab moves between source and target, arrows between rows | the grid | — | "click inside one of the target segments... and simply start typing" (Trados); "Tab" (memoQ) |
| 4 | app | keeps the source locked unless a setting allows editing it | project settings | — | "Allow source editing" (Trados) |
| 5 | app | confirms a segment and moves to the next (OmegaT) | the active segment | — | Enter |
| 6 | app | exports both | — | — | — |

**Counts:** 6 steps · 0 emails · 1 typed field per segment.

### The studio today

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | Deliverables ▸ Translations ▸ picks a language from the pack's list | the picker | — | "Add a language…"; "Arabic", "English", …; a variety "Egyptian", "Levantine", "Gulf", "Moroccan / Maghrebi"; Numerals |
| 2 | app | writes each section's paragraphs in the second language, in a field under the section's title, with the source not on screen | the Translations view | — | "Nothing here yet. Add a language, then write the script in it, paragraph by paragraph." |
| 3 | app | keeps a phrase as-is; writes a note for the translator or on the language | the same view | — | "Stop keeping … as-is"; "Note for the translator" |
| 4 | app | reads the pair check | the Findings panel | — | "Both languages" (ADR 0203 §2) |
| 5 | app | Hand off: both languages in the packet; the delivery language names the chrome | the hand-off page | — | "Delivery language" |

**Counts:** 5 steps · 0 emails · 1 typed field per paragraph, plus notes.

## Variants

- **Arabic first, English second:** same as the path; the delivery language defaults to
  Arabic from the writing (`PublishView.tsx:252-253`).
- **A Campaign message in both:** ADR 0203 §"the one thing this unit found and did not fix":
  the grid that writes a Message could not write its Arabic at the time; check the current
  state before use.
- **Captions in the second language:** a `<select>` shows one language's cues at a time,
  "Original (the script)" or a translation (`DeliverablesView.tsx:684-686`).
- **A bilingual deck page:** not built (ADR 0203 §"What this does NOT do").

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| precedent 2–3 | the source is not shown beside the target (`DeliverablesView.tsx:824-909` reads the section's title only) | recorded in `transcripts-captions-and-translation.md:431-486` as the real tension: cues are derived, sections are the unit | open; a translations unit, not this pass |
| precedent 4 | no source lock: the script is the writer's own and stays editable everywhere | neither language is the original (CHARTER p7) | ADR 0183, ADR 0203 |
| precedent 5 | no per-segment confirm; the pair check is mechanical and reads only what cannot be argued | no scoring (ADR 0004) | ADR 0203 §"The stated limit" |
