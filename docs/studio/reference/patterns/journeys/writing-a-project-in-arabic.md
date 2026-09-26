# Writing a project in Arabic

_2026-09-26: New project now opens a window on the desk, or a full-height sheet on a phone, with the project types, a Language dropdown (one row on a phone) and Create (ADR 0243 §1; `a-create-button-and-its-menu.md`). Where a row below describes New project as a menu of types, or says no language is asked at creation, it predates that._

_A journey record (ADR 0237), written from the precedents' own documentation as the corpus
holds it, then walked against the studio. Drafted 2026-09-25 by the Arabic grounding pass;
not yet indexed in `../../INDEX.md` (read-only pass)._

- **Journey:** a writer starts a project, writes it in Arabic from the first line to the
  hand-off, and is never asked to do anything an English writer is not asked to do
- **Who walks it:** every Arabic writer of every project type; half the studio's audience by
  the Charter (p7)
- **Primary product:** Google Docs — the widest-used writing surface with first-party
  documentation of its right-to-left behaviour, and the one whose bar is "direction, read
  from the text, with one control to override" (`research/arabic-writing-software.md:204-226`)
- **Cross-checks:** Microsoft Word (editing languages per dialect; direction buttons in the
  paragraph group; Find and proofing options), Apple Pages (the direction button gated on
  the device's languages; cells follow the keyboard), Obsidian's rtl plugin (a remembered
  per-file direction and a clickable indicator), LibreOffice (direction shortcuts), the
  Arabic advertising trade ("Arabic-first" briefing)
- **Sources:** https://support.google.com/docs/answer/65166?hl=en&co=GENIE.Platform%3DDesktop
  (Docs, fetched 2026-09-03); https://support.microsoft.com/en-us/office/languages/using-right-to-left-languages-in-office
  (Word, 2026-09-03); https://support.apple.com/guide/pages/use-bidirectional-text-tan297cf5754/mac
  (Pages, 2026-09-03); https://github.com/esm7/obsidian-rtl (2026-09-03);
  https://help.libreoffice.org/latest/he/text/shared/guide/ctl.html (2026-09-03);
  `research/copywriting-discovery-arabic-and-mena-market.md` F9 (Arabic-first); the studio's
  own walk `scratchpad/first-hand-arabic-walk-2026-09-25.md` (2026-09-25)
- **Date:** 2026-09-25

## The path

_The precedent's path first, then the studio's as it stands, step for step. Where is `app`
throughout. Record is `—` where no screen record exists; the language record is this pass's
`../patterns/a-documents-language-and-direction.md`._

### The precedent (Google Docs, with the cross-checks where Docs has nothing)

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | starts a new document; nothing asks its language | the blank page | `../patterns/a-documents-language-and-direction.md` | — |
| 2 | app | types Arabic; the paragraph runs right to left on its own and the RTL controls appear | the toolbar | same | "Paragraph direction" (Docs); "Right-to-left" / "Left-to-right" (Word, Home ▸ Paragraph); "Paragraph Direction" (Pages, Alignment) |
| 3 | app | pins the controls on, once, if they want them always | account Settings | same | "Always show right-to-left controls" (Docs) |
| 4 | app | (Word) adds their dialect once, at the application | File ▸ Options ▸ Language | same | "Add a Language"; "Choose Editing Languages"; "Arabic (Egypt)", "Arabic (Saudi Arabia)" |
| 5 | app | (Obsidian) sets a default and lets each file remember its own | plugin settings; the status bar | same | "Default Text Direction"; "Remember Text Direction Per File"; "Switch Text Direction" |
| 6 | app | inserts a table; sets its column order if needed | Format ▸ Table ▸ Table properties | — | "Column order" (Docs); "Table Direction" (Pages) |
| 7 | app | searches, matching with or without kashida, hamza carriers and diacritics (Word) | Find and Replace | `../patterns/find-in-arabic-text.md` | "with or without kashidas, Alef Hamzas, and diacritics" |
| 8 | app | hands the document on; the chrome stayed in the display language throughout | — | — | (Microsoft: "use the display language to determine the screen layout direction") |

**Counts:** 8 steps · 0 emails · 0 typed fields beyond the writing (1 if the Word dialect is
added; 0 asked at creation in every product).

### The studio today (video type; first-hand ids in brackets)

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | Library ▸ New project ▸ "YouTube video" [A1] | the library | — | "YouTube video", "Campaign" |
| 2 | app | the Script opens with four English headings; retitles each in Arabic [S1] | the page | — | "Hook", "Context", "Payoff beat", "CTA" (`formats.ts:57-84`) |
| 3 | app | retitles the document ("Script") | the page's title line | — | "Script" |
| 4 | app | saves; the project's name field opens with the type's name selected | the project bar | — | "YouTube video" |
| 5 | app | writes; each paragraph runs right to left on its own; the direction pair overrides one paragraph | the page, the formatting toolbar | — | (ADR 0175's pair) |
| 6 | app | reads the role beside each heading, in the tree, in the Inspector: English [S6, S7, A3] | heading marker; tree; Inspector | `../a-section-in-the-project-tree.md` (tree) | "HOOK"; "Hook"; "Hook ▾" |
| 7 | app | fills the Brief under English labels | the Brief | — | "The one idea", "Who it's for", "What they should do", "The angle" |
| 8 | app | writes titles, thumbnail words, description: they right-align [P1]; the checks read them | Packaging | — | "Title", "Thumbnail text", "Description", "Chapters", "Tags" |
| 9 | app | sees the runtime cited from English and follows the link to set their own pace [T1] | Inspector; teleprompter | — | "Measured Arabic reads slower — set your own pace" |
| 10 | app | fills the shot list under English column heads | Deliverables | `../a-deliverable-in-the-list.md` | "Passage", "Visual", "Delivery" |
| 11 | app | opens Hand off; the delivery language is already Arabic [H1]; downloads the folder | the hand-off page | — | "Delivery language"; files named `untitled.*` |
| 12 | app | returns to the library; both cards say "YouTube video" [L1] | the library | — | "YouTube video"; "3 min ago" |

**Counts:** 12 steps · 0 emails · 6 typed fields the English writer does not type (four
headings, the document title, the pace). The English writer walks steps 1, 4, 5, 7, 8, 10,
11, 12: 8 steps, 1 typed field (the project name).

## Variants

- **A project that starts English and turns Arabic:** same as the path from step 5; the
  seeded and typed English words stay until renamed (§1.5 of the grounding record).
- **A Campaign in Arabic:** same shape; the Brief adds "Objective", "Tone of voice",
  "Mandatories", "Must not say", "Read-back"; the sequence's step noun is "email(s)".
- **On a phone:** direction is decided the same way; the caret's side follows the keyboard
  language (`research/mobile-text-editing-and-rtl.md:118-122`); not walked.
- **Signed in, shared:** same as the path; the shared project saves as it changes (ADR 0236).
- **Offline:** same as the path.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| precedent 1–3 | the studio never asks and never shows a language or direction indicator; direction is read per paragraph, per heading text and per document | no precedent asks at creation; Obsidian alone shows an indicator that is the control | ADR 0164 (one rule, `languageOfText`); ADR 0175 (the pair); owner to rule on an indicator (§6 of the grounding record) |
| precedent 4 | no per-dialect declaration; the varieties exist only per Translation (`deliverableSpecs.ts:495-498`) | Word declares at the application; the studio has no application-level language | FR-U216, D11 (chrome is English); owner decision |
| studio 2, 3 | five renames the English writer does not make | the seeds are English strings with `labels.ar` on two roles only | ADR 0219 (`labels` read by the delivery); ADR 0002 (data at the pack seam) |
| studio 6 | English role words inside the Arabic | chrome is English | D11, FR-U216 |
| studio 9 | one extra step to an honest runtime | the studio stores no Arabic default, on purpose | ADR 0042 §2; `pace.ts:106` |
| studio 11 | file names lose the title | `slugify` keeps `[a-z0-9-]` only | owner decision (audit B3.2) |

_Main session, 2026-09-26, after AR-1 (ADR 0243): steps 2 and 3 now take one act, File ▸ Language or the status bar's language, and the page re-seeds as «النص» with «المقدمة», the episode's points and «الخاتمة»; no heading is renamed. Step 6: the role's word beside a heading is Arabic, from the first letter typed; the tree's note stays English (chrome). Step 11: an Arabic title stays Arabic in its file names. The Differences rows studio 2, 3, 6 and 11 are closed by those points; step 9 (the pace) is unchanged. Walked in the Browser pane at 1315×837 on 2026-09-26._
