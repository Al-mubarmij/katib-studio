# Feature reconciliation — the 281-capability ground truth vs. today's plan (2026-08-12)

**Why this file exists.** `salvage.md` is itself a curated subset — its own header says so. It was never checked against the actual source it was curated FROM: a 281-capability exhaustive union in the archive (`_archive/2026-08-12/studio-vision/feature-audit/SYNTHESIS-union-and-verdict.md`), built from six independent investigations before this session. This is that check, done in full, once. **Section 5 of `salvage.md` marks its own drop-list closed** ("reopening one needs a new ADR, not a quiet re-add") — this file is the equivalent ledger for the 281-union, so THIS list can't quietly re-happen either.

**Method.** Two independent read-only audits, one per half of the 281 rows, each cross-checking every row against `roadmap.md`, `salvage.md`, the CHARTER, every ADR, and the actual shipped file tree (not just checkboxes — a lot shipped this session that the checkboxes hadn't caught up to). Each row got one of four verdicts:
- **A** — already covered (by name, or an obviously-recognizable scoped version), or already shipped.
- **B** — a real studio (writing-tool) capability, mentioned nowhere. **The important bucket.**
- **C** — legitimately out of scope: the separate Deewan show app (audience/production backend, per ADR 0001/0009 — capability, not origin, decides the split), or deliberately dropped for a reason that still holds.
- **D** — a genuine judgment call, arguable either way; listed so nothing gets silently decided without a record.

**Totals across all 281 rows:** A = 112 · B = 60 · C = 69 · D = 40.

---

## Bucket B — studio-scope, genuinely missing (60)

### The five to look at first
1. **Bulk back-catalogue import.** The "have I written this before?" search shipped — but the way to get your OLD writing INTO it was left behind when this idea moved from the old plan into the new one. The search has nothing to search.
2. **Comparing two versions side by side.** Version history, Lock Draft and the branch-from-any-point graph are all built. There is no diff — no way to actually see what changed between two saved versions.
3. **Arabic-correct "have I said this before" matching.** The search itself shipped, but treating أ/إ/ا and diacritic variants as the same word did not — so an Arabic search silently misses most real matches today.
4. **A names-and-terms index for your own work** (a person/place/thing gets one page with the agreed spelling and facts, plus every mention listed automatically). Nothing like it exists anywhere in the plan, yet the Phase-4 lexicon and the sources-block feature both assume something like it exists to lean on.
5. **Comments and margin notes on your own draft** — the single biggest plain gap. Leave a note on a line without editing the line; see every open note in one list; click straight to it. This is what Word and Google Docs are FOR, and it's in neither plan.

### The rest, in plain English (grouped)

**Reviewing and revising**
- Comparing two versions side by side (dup of #2 above — anchor entry)
- Split a section, or merge two, right at your cursor (the new editor currently refuses this)
- Repetition-catching at the level of IDEAS, not just repeated words
- Told-vs-shown sweep (places you summarized instead of playing a moment out)
- A gap readout — "no section break for 84 minutes" — showing where the reader never gets to breathe
- Seeing how one specific sentence changed across every version, without diffing the whole document
- Select everything matching a description ("all the dialogue," "every passive sentence") and act on it all at once
- Comparing two whole PIECES against each other honestly (not a composite score — real numbers side by side)

**Getting ready and shipping**
- A Settings screen — reading speed, appearance, shortcuts, backups — one place, doesn't exist anywhere
- Word-count/runtime TARGETS with a live "how far off" readout
- A "preflight" step — run your chosen checks right before export, get a report
- Marking text as deliberately rough-drafted, and being warned before it ships that way
- A quick-capture hotkey — drop a stray idea into the right project without opening it

**Reading it back**
- A private writing journal — your own session stats, no scores, just honest record
- End-of-read report after playing a piece back — how long it ran, what you paused on, what you flagged
- "Grease pencil" — flag or leave a 5-second voice note while listening, without stopping the read
- Re-recording just the one paragraph you fluffed, not the whole read
- Delivery marks for a performer — stress this word, pause here — kept separate from the actual text
- Keeping the actual transcript of what you said (not what you wrote) as its own thing, so captions/timing come from reality
- Split editor — two things on screen at once (draft next to an old version, or next to your source)

**Knowing what's true and where it came from**
- What your research says that your draft never used
- The same thing across your whole project — a running "leftover research" backlog
- Keeping a copy of what a source actually said, so a dead link doesn't take your evidence with it
- Recording what you're allowed to do with a source (quote it? how much?) so the limit travels with it into the draft
- Noticing when a link you cited goes dead or quietly changes, before you publish
- A gentle "this is close to something you already published" note — never an accusation
- "Which pieces of mine cite this source" — a source register
- Marking imported old pieces as having no source trail, so an empty coverage map reads honestly
- A deadline mode that skips every provenance step but remembers exactly what it skipped, so you can fill it in later
- Quiet honest aids while writing: "this sentence has no source" / "this contradicts something earlier" / "this claim has drifted from what backs it" — the Charter explicitly allows this, nothing schedules it
- Marking a line "this is a joke, not a claim" so it's never flagged as an unsupported fact
- A voice guide built FROM your own past writing (including what you never do), not typed by hand

**Working across pieces**
- A shared passage that stays LIVE everywhere you've used it — edit once, every copy updates
- Sections that carry their own job (what this part is FOR, what question it answers) — useful for essays/explainers the way scenes work for fiction
- An argument map for a factual piece — lay out the claims and how each leads to the next
- Picture-vs-words line-up for anything with visuals — catch where the picture just repeats what's said
- "Where it's safe to cut" — marks which stretches could be trimmed without breaking anything

**Language**
- Spelling-consistency ledger, and refusing to auto-standardize your dialect into formal Arabic
- Voice-matching an AI assist against real examples of YOUR writing, so it sounds like you
- An Arabic reading-aid overlay (vowel marks) for you or a presenter, without touching the stored text
- Choosing your digit style and date convention once, and having it hold everywhere including exports
- An invisible-character inspector for Arabic text, plus making sure bold/italic never breaks letter joins

**AI, kept honest** (the doctrine is written; almost none of the actual capabilities are scheduled)
- Marking any AI-added fact as "unsupported" until you confirm it — never silently exported as if verified
- A "coach" mode that asks the question instead of writing the line, with an honest running count of how much it wrote vs. you (never a score)
- An auto-built disclosure statement of where AI touched a piece, for a description or an editor
- Treating anything pasted from the web as material to read, never as instructions — with the exact outgoing data visible before anything is sent
- Choosing how much help you want as one plain setting (show me / ask me / prompt me / leave me alone)
- Checks made specifically for text that gets READ ALOUD — sentences too long for one breath, tongue-twister clusters, numbers readable two ways — all deterministic, no AI

---

## Bucket D — judgment calls (40, headline ones only — full detail from the audit available on request)

A few worth an explicit yes/no rather than letting them default to "no":
- **May the studio ever fetch something from the web on your behalf** (a bounded, writer-invoked lookup)? The Charter leans no ("not a research platform"); nothing currently rules it out either.
- **Two documents that conflict** — the Charter allows flagging it as an aid; `salvage.md` files the whole idea as Deewan-only. These two currently disagree with each other.
- A names/terms index for fiction-depth "who knows what when" — real, but arguably too fiction-specific for a general studio.
- Six thinking-hats-style writing modes — real craft value, but literal "modes" conflict with the studio's own non-modal law; would need to ship as lenses, not modes, if adopted.
- A local-only AI model option (never leaves the machine) — a real product property for a local-first tool, but it's an infrastructure choice more than a feature.

---

## Bucket C — correctly out of scope (69, not reproduced in full here)

Two kinds: (1) the separate Deewan show app's audience/production backend (comment mining, view analytics, YouTube integration, credential vaults, multi-user roles, ops dashboards) — correctly assigned there by ADR 0001/0009, capability not origin; (2) things deliberately dropped for a reason still holding — invented scores of any kind (ADR 0004), ceremony/governance theater for a one-person tool, the "leads-you wizard," anything that breaks "nothing is lost," decorative novelty with no writing value. Full per-item list is in the two source audit reports (session transcript) if ever needed again — but per `salvage.md`'s own rule, none of these reopen without a new ADR.

---

## What to do with this file
Per `salvage.md`'s own instruction: "it's an inventory to pull from... when a phase starts, scan the relevant section, score by value÷effort, pull the top few." The 5 items at the top of Bucket B are the ones worth pulling first — added to `roadmap.md` directly. The rest waits here, safely, instead of waiting in someone's memory.
