# INV-C — Zip/Drive Backup Notes Investigation

Archive: `/Users/monzirbashir/Downloads/deewan-local/deewan-writing-studio-igris-20260810T014851Z.zip` (~29 MB)
Extracted to: `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/b8538e39-4ddf-479d-9aea-eb63af023af3/scratchpad/zip-extract/deewan-writing-studio/`

**Bottom line up front:** this is **not** a lost trove of Google-Drive brainstorming. It is a
snapshot of a **separate, sandboxed clone of the repo** (`falcon-spike/igris-test/workspaces/
deewan-writing-studio` — its own independent `.git` history, unrelated to this repo's history)
that an autonomous build agent ("IGRIS") used on 2026-08-09/10 to design and build the Studio v2
prototype. Its design brief and every idea in it are **already explicitly cited by filename** in
this repo's `docs/studio-vision/studio-intent-journey.md`, and the resulting UI was already ported
into this repo in commit `4de4ea2` ("studio: port owner-preferred prototype UI, wired to real
backend"). Everything else in the zip is either identical to the repo, an older snapshot the repo
has since superseded, or build/QA process logs with no product ideas in them.

---

## 1. Catalogue — notes/design/doc files in the zip

Top-level zip contents: a single project root `deewan-writing-studio/` containing `api/`, `app/`,
`architecture/`, `contracts/`, `docs/` (incl. `docs/igris/`), `fixtures/`, `spec/`, `stories/`,
`tools/`, plus its own `.git`. 1066 files total (excluding `.git`/`node_modules`).

All `.md` / `.txt` / `.pdf` / `.rtf` / `.docx` files found (sizes in bytes):

| File | Size |
|---|---|
| CONTINUE_NEXT.md | 18,951 |
| README.md | 4,178 |
| api/README.md | 9,726 |
| api/requirements.txt | 1,249 |
| architecture/ACTIVE_STATE.md | 1,368 |
| architecture/PACK_MANIFEST.md | 2,684 |
| architecture/deewan-system-description-2026-07-19.md | 14,330 |
| architecture/deewan-system-description-2026-07-19.pdf | 40,300 |
| architecture/deliverables/*.md (19 files, 00–18) | 6.5K–125K each |
| architecture/prompt.md | 21,104 |
| docs/DEVIATIONS.md | 5,492 |
| docs/PRODUCTION_SETUP.md | 8,665 |
| docs/https-runbook.md | 4,157 |
| docs/test-report-20260722.md | 18,948 |
| **docs/igris-writing-studio-brief-v2.md** | **17,913** |
| **docs/igris/CHANGE-REQUEST-v1-english-studio.md** | 4,735 |
| **docs/igris/COMPLETION-SELF-REPORTED-CYCLE-1.md** | 2,726 |
| **docs/igris/COMPLETION-VERIFIED.md** | 4,735 |
| **docs/igris/CONTINUOUS-CONTROL.md** | 5,390 |
| **docs/igris/CONTROL-REOPENED.md** | 996 |
| **docs/igris/PROGRESS.md** | 35,740 |
| **docs/igris/Studio-Experience-Spec-v2.md** | 7,823 |
| **docs/igris/Studio-UX-Gap-Analysis-v2.md** | 7,366 |
| docs/igris/screenshots/*.png (38 files) | ~200–280K each |
| docs/igris/continuous-loop/cycle-*.jsonl (raw agent run logs, ~300+ files) | — |
| fixtures/README.md, fixtures/samples/README.md | 8,332 / 939 |
| fixtures/samples/san3/*.docx (24 Arabic writing-sample files — source material fixtures, not design notes) | — |
| spec/*.md (17 files, 01–16 + MANIFEST) | 5K–20K each |

Interesting directories the zip has: **`docs/igris/`** (with a `screenshots/` and `continuous-loop/`
subfolder) — this is the one meaningful directory that does **not** exist anywhere in the working
repo or its git history (`git log --all -- docs/igris` returns nothing).

## 2. Classification vs. the working repo

Diffed every zip `.md`/`.txt`/`.pdf` by path against `/Users/monzirbashir/Downloads/deewan-local/`.

**IN-REPO (same)** — byte-identical: all of `architecture/*` (system description doc + all 19
`deliverables/*.md`), `docs/https-runbook.md`, `docs/test-report-20260722.md`, `fixtures/README.md`,
`fixtures/samples/README.md`, and 9 of the 17 `spec/*.md` files (03, 04, 05, 06, 07, 08, 09, 10, 11,
14).

**IN-REPO (differs — repo is newer)**: `README.md`, `api/README.md`, `api/requirements.txt`,
`docs/DEVIATIONS.md`, `docs/PRODUCTION_SETUP.md`, and 7 `spec/*.md` files (01, 02, 12, 13, 15, 16,
MANIFEST). Every one of these diffs is the repo being **ahead** of the zip:
- The repo carries the 2026-08-09 **English-first pivot** (D-028) — the zip predates it and still
  says "Arabic-first, bilingual" everywhere the repo now says "English-first, bilingual-capable
  (superseded 2026-08-09)."
- `docs/DEVIATIONS.md`: repo has 169 more lines — decisions D-024 through D-030, none of which exist
  in the zip's copy.
- `api/README.md` / `PRODUCTION_SETUP.md`: repo describes a credential vault (M2) and bootstrap flow
  the zip's copy doesn't have yet.
- No case went the other direction — nothing the zip says is missing or contradicted by the repo.

**ONLY-IN-ZIP**: `CONTINUE_NEXT.md`, `docs/igris-writing-studio-brief-v2.md`, and all 8 files in
`docs/igris/` (`CHANGE-REQUEST-v1-english-studio.md`, `COMPLETION-SELF-REPORTED-CYCLE-1.md`,
`COMPLETION-VERIFIED.md`, `CONTINUOUS-CONTROL.md`, `CONTROL-REOPENED.md`, `PROGRESS.md`,
`Studio-Experience-Spec-v2.md`, `Studio-UX-Gap-Analysis-v2.md`), plus the 38 screenshots and the
`continuous-loop/*.jsonl` raw logs.

## 3. What's in the ONLY-IN-ZIP files (opened and read all of them)

### `docs/igris-writing-studio-brief-v2.md` — the actual design brief (the one substantive document)
A full product/design brief for the Deewan Writing Studio: creative-app analogy (Final Cut Pro
Library/Browser/Viewer/lanes/Auditions; Adobe dockable workspaces; Scrivener/Final Draft/Arc Studio
multi-view manuscript model), an 8-point "author-control constitution" (author owns the canonical
script, AI never auto-publishes, every suggestion is an object outside the manuscript until
accepted, source material is reference not a compliance regime, etc.), a fixed 3-panel "Command /
Inspect + Operate" shell (Library / Primary Work Surface / Inspector), six core workspaces — **Write,
Arrange, Reference, Audition, Rehearse, Review/Output** — each spec'd out, a script object model, a
visual-language direction (Apple calm hierarchy + Adobe density + editorial typography, explicitly
rejecting "generic AI product look"), a capability map (first slice vs. later), and explicit
prohibitions (no fact-checking, no claim-scoring, no autonomous publishing, no chatbot-styled UI).

**This is already fully accounted for.** `docs/studio-vision/studio-intent-journey.md` (in the
repo) has a dedicated appendix, "mapping note on where the Write/Reference/Arrange/Audition
vocabulary comes from," which names this exact file (`igris-writing-studio-brief-v2.md`) as the
origin of the four-mode vocabulary and the Cut Floor / Beat Inbox / Context Basket / Focus / Split
View / Versions concepts, and instructs treating it as "a third INTENT source alongside Deewan's own
augmentation docs." The concepts (Beat Inbox, Context Basket, Auditions, Cold Read) all show up
across multiple files in `docs/studio-vision/`. Nothing here is new to the owner's current design —
it's cited, named, and was the acknowledged input to the current approved direction (TABLEREAD).

### `docs/igris/Studio-Experience-Spec-v2.md` and `docs/igris/Studio-UX-Gap-Analysis-v2.md`
The IGRIS agent's own pre-build plan derived from the brief above: the 3-panel layout ASCII diagram,
4 user-flow walkthroughs (selection sync, drag-reorder with impact preview, source pinning, audition
apply/commit), a keyboard map, and a full TypeScript state schema (`StudioBlock`, `StudioBeat`,
`SourceExcerpt`, `AuditionOption`, `StudioState`); the gap analysis is a before/after table plus a
component/route plan. **Also fully superseded/redundant**: the repo's
`docs/studio-vision/studio-source-inventory.md` documents the exact same shell, the exact same 4
modes, the exact same component names (`StudioShell.tsx`, `StudioLibraryPanel.tsx`,
`StudioInspector.tsx`, `WriteWorkspace.tsx`, `ArrangeWorkspace.tsx`, `ReferenceWorkspace.tsx`,
`AuditionWorkspace.tsx`, `StudioCommandPalette.tsx`) — but reconstructed by reading the **actual
built code**, i.e. it's the more authoritative, more detailed version of the same information.

### `docs/igris/PROGRESS.md`, `COMPLETION-SELF-REPORTED-CYCLE-1.md`, `COMPLETION-VERIFIED.md`, `CONTINUOUS-CONTROL.md`, `CONTROL-REOPENED.md`
A 9-cycle self-verification/QA control loop log (implementation → independent verifier → UX
red-team, repeated) for building exactly the prototype above. Pure build/test/verification history
(typecheck results, test counts, screenshot paths, defect tickets found/fixed) — no product ideas,
no features not already named in the brief. `CONTROL-REOPENED.md` is notable only as process
trivia: cycle 1's own "COMPLETION VERIFIED" claim was rejected because the same session that built
the feature also signed off on it, so a fresh independent cycle was forced. Not design content.

### `docs/igris/CHANGE-REQUEST-v1-english-studio.md`
A P0 change request narrowing the Studio to an English-only v1 UI, adding a collapsible side-nav and
promoting "Writing Studio" to a top-level menu item independent of Episodes. This is an early,
Studio-scoped version of the same English-first pivot the repo later made project-wide as D-028
(`docs/DEVIATIONS.md`, 2026-08-09). Superseded by the broader decision already in the repo; no new
information.

### `CONTINUE_NEXT.md` (repo root)
Not a design/vision document — it's a bug-fix handover note from a different, earlier work session:
fixes for a dead-write bug (`crypto.randomUUID()` unavailable on insecure-context LAN origins), a
self-cancelling upload effect, three P1 routing/i18n bugs, and HTTPS/Caddy deployment work blocked on
missing SSH credentials to a Mac Mini host. Purely operational/debugging history for the pre-Studio
web app, unrelated to writing-studio product direction. Nothing to recover here.

### `docs/igris/screenshots/*.png` (38 files) and `continuous-loop/*.jsonl` (~300+ files)
Screenshots of each Studio mode (Write/Arrange/Reference/Audition/command-palette/mobile) across
verification cycles, and raw per-cycle agent transcript logs. Visual/process artifacts, not notes.
Since the actual UI was already ported into the repo (commit `4de4ea2`), these screenshots document
history rather than anything not already visible in the live app. Not opened individually (binary/log
files, outside the "notes" scope), but flagged here in case the owner wants the screenshots as a
visual record of the prototype's evolution — they are not currently in the repo.

## 4. Top-level docs directories

The zip's `docs/` has exactly one directory the repo lacks: **`docs/igris/`** (covered above in
full — build logs + the brief + screenshots). Every other zip top-level dir (`architecture/`,
`contracts/`, `spec/`, `fixtures/`, `stories/`, `tools/`) exists in the repo already, with the same
or older content — no unique subfolders. The repo, conversely, has substantial docs the zip does
**not** have at all: `docs/studio-vision/` (14 files, the current approved design work),
`docs/reconstruction-plan/` (11 files), `docs/phase-evidence/` (9 files), `docs/studio-merge/` (2
files) — confirming the zip is an **older** snapshot, not a parallel branch with extra material.

---

## UNIQUE IDEAS FOUND ONLY IN THE BACKUP

**None of substance.** The one real design document unique to the zip —
`docs/igris-writing-studio-brief-v2.md` — is not actually lost: it is explicitly named and cited as
a source ("a third INTENT source") in the repo's own `docs/studio-vision/studio-intent-journey.md`,
and its central ideas (Final Cut Pro/Adobe/Scrivener creative-app model, the author-control
constitution, the Write/Arrange/Reference/Audition four-mode vocabulary, Beat Inbox, Context Basket,
Cut Floor, Cold Read) are already threaded through the current `docs/studio-vision/*` files that
define TABLEREAD, the approved direction. The two derivative planning docs
(`Studio-Experience-Spec-v2.md`, `Studio-UX-Gap-Analysis-v2.md`) describe a prototype that was
actually built and then reverse-engineered into the repo's `studio-source-inventory.md` in more
detail than the zip's own planning docs — so the repo's version is strictly more complete. The
remaining zip-only files (`PROGRESS.md` and friends, `CHANGE-REQUEST-v1-english-studio.md`,
`CONTROL-REOPENED.md`, `CONTINUE_NEXT.md`) are build logs, QA process records, and an unrelated
bug-fix handover — operational history, not product ideas.

**Everything else that differs** between zip and repo is the repo being strictly newer (the
2026-08-09 English-first pivot, D-024–D-030 in `docs/DEVIATIONS.md`, the credential-vault work) —
i.e., forward progress the zip simply predates, not content the repo is missing.

**Net assessment:** the owner's instinct that "there were a lot of notes" is explained by this zip
being a heavyweight sandboxed build workspace (its own full `.git` clone, node_modules-scale
project, 300+ JSONL agent-cycle logs, 38 screenshots) rather than a folder of Drive brainstorming
docs — the *volume* is real, but the *content* is almost entirely either duplicated in the repo or
build/QA exhaust. The one thing worth a deliberate decision, not a recovery: whether to pull the 38
`docs/igris/screenshots/*.png` into the repo as a visual record of the Studio prototype's evolution,
since those specific image files aren't in the repo today (their content — the UI they depict — is,
since it was ported in commit `4de4ea2`).
