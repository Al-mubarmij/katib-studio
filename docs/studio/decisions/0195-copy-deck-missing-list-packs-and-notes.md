# ADR 0195 — The copy deck grows up: the note that goes out, the missing-list, and three packs

- **Status:** Accepted. Built, gated, and walked through in a real browser on a real Campaign. §1 and §3 amended by ADR 0259 point 9 (2026-12-29): the notes are in `pages.html`, the strings are `strings.csv` and `strings.json` with every language under one key, a key is fixed when it first goes out, and there are five packs. Words with a last day put both wordings and the day in a section’s note as it goes out (ADR 0259 point 8, 2026-12-29).
- **Date:** 2026-09-04
- **Numbering:** 0195, claimed on the `adr-numbers` ledger before this ADR was
  written (ADR 0185), so no other branch can hold it.
- **Authority:** roadmap row **M12 · The deck, its missing-list and its packs**, which is
  pain 12 of [`reference/copywriting-studio/01-pains-and-answers.md`](../reference/copywriting-studio/01-pains-and-answers.md)
  ("the deck built by hand, and the hand-off that does not know what is missing") and
  seam 4 of [`02-feature-map.md`](../reference/copywriting-studio/02-feature-map.md) §5
  ("a per-section note that goes out with the work").
- **Grounding:** [`research/copywriting-deliverables-and-tools.md`](../research/copywriting-deliverables-and-tools.md)
  §1 (the copy deck's structure, three practitioner sources) and §2.3 (Ditto's Dev IDs),
  and [`research/film-post-production-turnover-packages.md`](../research/film-post-production-turnover-packages.md)
  (the turnover precedent ADR 0103 already ships). No new web research: the corpus
  already held every fact this unit needed, which is what the research-first rule is for.
- **Builds on:** ADR 0158 (the Campaign, and its own list of what it deliberately left
  out), ADR 0027 (the hand-off recipe and its fail-closed refusal), ADR 0088 (the report
  you read before you hand off), ADR 0103 (per-recipient packages), ADR 0002 (packs and
  formats are DATA), ADR 0169 (a capability is the requirement and the Format meeting),
  ADR 0004 (no scores, no verdicts, no gates), ADR 0101/0102 (the packet's second
  language), ADR 0156 (the caption draft is format-true), ADR 0188 (the hand-off engine
  builds on first use).

## The three questions, answered before anything was built

**Does it augment the writer?** Yes, and it is the same augmentation three times. Today a
copywriter assembles the deck in Word, answers the designer's "what goes where" by email,
and finds out what was missing after it has gone out (pain 12, from the sources). This
unit makes the note travel with the copy it belongs to, states what the deck is missing
before the folder is written, and sends each recipient their own subset instead of one
folder and a covering note. Nothing here is a thing the writer now has to maintain: every
part of it is optional, and none of it blocks a hand-off.

**Does it follow the studio's soul and purpose?** Yes. Every part is DERIVED from the
writing or DECLARED in a pack — the note is the writer's own words beside their own
section, the missing-list is read off the brief, the Format's own parts and the promises
the writer marked, and the packs are subsets of files that already exist. Nothing is
invented, scored or generated, and the studio still stops where the writing's job stops.
It is also not video-shaped: a capability that belongs to a deck is declared on the deck's
own recipe, so the YouTube video project grows nothing (verified below, in the browser and
by `publish.test.ts`'s byte-for-byte video packet).

**Is it verified and grounded?** Yes, and the one place it could not be grounded is
refused rather than approximated (see "What this does NOT do", first item). The deck's
notes column, the front matter that recaps the brief, and the fact that the SAME deck
serves the client and the builder are all from three converging practitioner sources; the
keyed strings are Ditto's own shipped Dev IDs; the packs are film turnover practice, which
this studio already transcribed once. The whole unit was then run in Chromium against a
real Campaign, with the deck exported and read back.

## What shipped

### 1. The note that goes out with a section

`Section.handoffNote` — one optional string per section, residue-free in the same way
`Section.reel` and the craft drawer's scene card are: blanking it deletes the key. The
pure functions are `packages/core/src/handoffNotes.ts`; the writer's control is a **Notes**
card in the Inspector, the studio's own already-shipped card-field shape.

It is **declared by the hand-off recipe**, `PublishRecipe.sectionNote` (label, blurb,
hint). That is the seam because the note exists FOR the hand-off — a copy deck's notes
column is read by the designer and the developer, never kept by the writer — and because
a recipe's words are already localised in one place (`publishRecipeVocab.ts`). A
production kind whose recipe declares no note has no such card anywhere in the studio: the
video project's Inspector is unchanged, which the browser walkthrough confirmed by
counting its cards.

Where it goes: **inside the deck**, beside the section it belongs to (`pages.html`), and
beside its section on the hand-off page (`editorHandoffHtml`, for any recipe that carries
that page). Not in a file of its own, and that is the sources' own finding rather than a
convenience: "there is no separate 'designer notes' document — the same deck serves the
client (approval) and the designer/developer (implementation) at once" (research §1).

### 2. The missing-list, declared per production kind

`PublishRecipe.handoffChecks` — a list of named checks the pre-hand-off report
(`publishPreflight`, ADR 0088) runs in ADDITION to the engine's own preflight. The video
recipe declares none, so its report is exactly what it always was; the campaign's declares
five:

| Check | What it says | Read from |
|---|---|---|
| `empty-section` | “Pillar” has nothing written in it. | the sections, named by their own title or the Format's part |
| `missing-part` (`proof`) | There is no “Proof” section. | `Format.structureTemplate` — skipped in silence for a Format with no such part |
| `empty-brief-field` | The brief’s “Must say” is empty. | the job's brief and the brief profile |
| `open-promise` | “Bread worth the walk.” is set up and not paid off. | `openPromises`, the studio's own shipped record |
| `in-brackets` | “Offer” still has “[price]” in it. | words left in square brackets, the trade's mark for what is still to come |

Every type's report also names the words marked “Needs a source” (ADR 0257 VD-15), because the
mark does not leave with them.

_(Merge note, 2026-09-05: the third row read “Must say, must not say” when this ADR was
written. ADR 0191 then split that brief field in two, keeping the `mandatories` id on the
Must say half, so the same check now names the field under its new label. The recipe's
three field ids did not change; whether the deck should also name the Must not say half is
a product decision neither unit made and is not taken here.)_

None of them touches `wouldRefuse`. They are a new finding kind, `missing`, rendered by
the list that was already there — no score, no bar, no badge, no gate (ADR 0004; ADR 0088's
own rule).

### 3. Three packs, and the file that makes the third one real

`publish.campaign` declares `turnoverPresets`: **For the client** (the pages and the options
considered), **For the designer** (the pages with their notes, the slides and the pictures),
**For the developer** (the pages, the strings and the pictures), and since ADR 0259 **For whoever
buys the ads** (their sheet and the pictures) and **For whoever sends the emails** (the emails and
the phone messages). The preset row itself is the
control ADR 0103 already shipped — this unit adds only data.

`ADR 0158`'s own test asserted the opposite of this, in these words: *"offers no
per-recipient packs yet, because two of the three have nothing in them"*. That was true.
It stopped being true when this unit built the missing artifact, so the test was rewritten
to assert the rule it was really protecting — that no two packs tick the same boxes.

**The keyed strings** (`strings.csv` and `strings.json`) are the copy in
the form the person implementing it consumes: a stable key beside each string. Transcribed
from Ditto's shipped **Dev IDs** (research §2.3). The key is derived from the writing —
the document title and the section title, slugified, with a numeral appended when two
sections in one document share a title — so it is readable. It is made the first time it goes
out and kept on the project, so a new title or another place does not change it (ADR 0259). The section id is deliberately not
used: a UUID is stable and unreadable, and nobody types one into a template. A section
with nothing written in it is not a row.

The campaign's files are at the root of its folder (ADR 0259); `pictures`, `slides`, `creators`
and `working-notes` are folders of their own.

## What this does NOT do, and why

- **It does not say which assets a campaign is missing.** The coordinator's brief asked
  for "which assets the campaign's plan names that are not written". Nothing on `main`
  records a campaign's INTENDED assets: `repurposeTargets` says what a Message CAN be cut
  into, which is not the same claim, and reporting "you have not written a Newsletter" for
  every campaign would be a complaint invented out of a menu. The honest version of that
  row is `empty-section`, which names the pages that exist and are blank. When an
  asset-plan record exists, this is where it plugs in.
- **It does not read a sentence and decide it is a claim.** "Which claims lack proof"
  is answered at the level the studio can actually see: the Message declares a Proof part
  and this deck has no section for it. There is no per-claim proof record on `main`, and
  inventing one would be a judgement dressed as a fact.
- **It does not report a section with no note.** The note is optional by design and its
  absence never blocks anything; a line for every section without one would bury the four
  findings that mean something.
- **It does not put the notes in File ▸ Export ▸ Word or PDF.** The trade hands over a
  Word file, so this is a real gap, not a completed thought: the seam is `export.ts`'s
  shared block model, which both the `.docx` and the PDF build from, and it is its own
  unit. Today the notes reach a recipient through the hand-off folder and the hand-off
  page. Recorded here rather than in `OPEN-QUESTIONS §B`, whose 32,000-byte budget is
  1,000 bytes from its ceiling on `main`; it belongs in §B and goes there when that file
  next has room.
- **It does not add the one-page hand-off summary to the campaign's folder.** ADR 0156
  fixed the caption leak that disqualified it, but the page still titles itself "editor
  handoff" and says "the script and everything derived from it" — the same wrong-word
  class ADR 0167 fixed for the derive menu. The note prints on that page already, so the
  day the page's own words are fixed the campaign can carry it with nothing further to
  build.

## The Arabic

The note, the preset names and the keyed-strings headers all carry an Arabic overlay, in
the same register and with the same honest caveat as every other entry in
`publishRecipeVocab.ts` and `publishChrome.ts`: the corpus found no settled MENA trade term
for a copy deck or any of its parts, so these are literal compositions, marked ⚠ where that
is what they are, and they need the owner's verification before a real Arabic delivery
(ADR 0101/0102, HANDOFF). Two things are deliberately NOT translated: the writer's own
note, which is their words in whichever language they wrote them, and the STRING KEYS,
which are identifiers somebody types into code — the same reason `index.sha256Header`
stays as it is in every language. The Inspector's own card is English, like all chrome
(`FR-U216`).

## Guards this unit answered

- **Vocabulary (ADR 0039).** No new reserved row, and that is a decision. "Note" and
  "Notes" already do ordinary work across the shot list's column, the translator's note,
  the comments file and the index page; reserving it now would fail the build on words
  that have been honest all along. It is the same call ADR 0158 made for "Page", for the
  same reason: the reserved table is for product nouns with a real second-meaning risk.
- **Precedents (ADR 0046 addendum).** No new surface FILE — the Notes card is a group
  inside `InspectorTab.tsx`, and the preset row and the findings list were already there.
  Its form is cited in the component's own comment: the deck's notes column
  (research §1) in the studio's already-shipped card-field shape.
- **Standing prose.** The card's one-sentence blurb is a declared row in
  `standingProse.test.ts` — it is the pack's own field caption beside the field it names,
  the shape the Brief's `field.help` row already licenses.
- **Size (ADR 0129).** On this branch's merged head: entry JS **169.4 kB** of 195, all JS
  a writer loads **299.48** of 340, hand-off surfaces chunk **25.22** of 28. The new
  serializers live in `publish.ts`, which ADR 0188 already keeps out of the entry, and
  `startupChunks.test.ts` stayed green.
- **New tests.** `packages/core/src/handoffNotes.test.ts` (the record, and its
  residue-free clearing) and `apps/studio/src/app/theCopyDeck.test.ts` (the note out in
  the deck in both languages, each of the four checks, the keys, and the three packs being
  three different things). `theCampaign.test.ts` moved two assertions, both named above.

## The browser walkthrough, and what it found

Chromium, a fresh Campaign at `localhost:4300`, 2026-09-04. `File ▸ New project ▸
Campaign` opens on the Message; the Inspector carries a **Notes** card with the pack's own
blurb and placeholder and a `dir="auto"` field; a note typed into it survives to Hand off.
"Before you hand off" listed five findings — the empty Pillar, the absent Proof section,
and the three brief lines — and the button was never disabled. Three preset buttons read
"For the client", "For the designer", "For the developer". The folder written held
`01-copy-deck/campaign-copy.md` with the note under its own section, and
`02-for-the-developer/` with `copy-strings.csv` and `.json`, the key reading
`message.proposition`. A YouTube video project made in the same browser showed seven
Inspector cards and no Notes card at all.

One console line appeared, `Failed to load resource: net::ERR_CONNECTION_RESET`, at the
moment of the download, from `vite preview`'s own server rather than from the app; the
download completed and unzipped. Recorded rather than claimed away.

**One local failure that is not this unit's.** `StudioProvider.backupEngine.test.tsx` fails
in this container on `origin/main` exactly as it does here — same file, same assertions,
and the count varies between runs — while CI's own gate is green on `main` (run 139,
`2ec3efe`). It is an environment difference in the sandbox, not a regression from this
change, and it is written down rather than left for the next reader to rediscover.

**Still no human look.** The walkthrough was driven by a script reading the real rendered
page. Whether a writer finds the Notes card where they would look for it, and whether five
findings on a nearly-empty campaign reads as help or as nagging, is a person's judgement
and has not been made.
