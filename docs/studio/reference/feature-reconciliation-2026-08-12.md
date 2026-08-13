# Feature reconciliation — the 281-capability ground truth vs. today's plan (2026-08-12)

**Why this file exists.** `salvage.md` is itself a curated subset — its own header says so. It was never checked against the actual source it was curated FROM: a 281-capability exhaustive union in the archive (`docs/_archive/2026-08-12/studio-vision/feature-audit/SYNTHESIS-union-and-verdict.md`), built from six independent investigations before this session. This is that check, done in full, once. **Section 5 of `salvage.md` marks its own drop-list closed** ("reopening one needs a new ADR, not a quiet re-add") — this file is the equivalent ledger for the 281-union, so THIS list can't quietly re-happen either.

**Current routing (2026-08-13).** This report remains provenance. The authoritative, never-delete disposition of all 60 Bucket B and 40 Bucket D rows now lives in [`../FEATURE-REGISTER.md`](../FEATURE-REGISTER.md); the roadmap owns sequence and ADR 0018 owns the continuity rule.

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

## Bucket D — judgment calls (40, complete — the owner decides these, not me)

### From the T1/T2 half (11)

| id | feature (plain words) | case for / case against |
|---|---|---|
| U020 | Split a section at the cursor, or merge two | **For:** the normal way writers restructure. **Against:** `canvas/keymap.ts` explicitly refuses split/merge/lift-out right now, and nothing schedules changing that — so today it's a live, deliberate-looking limitation, not an oversight. |
| U023 | Kinds of writing (dialogue/action/description) shown as a mix and highlightable | **For:** `runtime.ts` already infers block kind for timing, so the plumbing exists. **Against:** no writer-facing readout or highlight is planned; may not be worth surfacing. |
| U032 | Consistency check — names/details in the draft vs. what you wrote down as true | **For:** an ordinary within-one-document check (not truth-verification), needs no Deewan backend. **Against:** the entity-canon/contradiction family is assigned to Deewan in `salvage.md` §3 — this may be the same thing under a smaller name. |
| U033 | Screenplay-specific sweeps (unfilmable lines, weak verbs) | **For:** the Charter says formats are "and more" — nothing bars screenplay by name. **Against:** no screenplay format exists yet (Long video/Short/Newsletter only); building sweeps for a format that doesn't exist is premature. |
| U034 | Question passes you can write yourself | **For:** same family as the craft drawer's idea-prompt engine and the sensitivity check. **Against:** a *user-editable* pass builder (write your own question, save it as a check) is a distinct, unscheduled capability. |
| U035 | Texture statistics — sentence-length spread, concrete/abstract mix, kind balance | **For:** rhythm strip + echoes already cover half of this. **Against:** a "concreteness/altitude score" is exactly the fake-score class ADR 0004 bans unless recast as an ADR-0015-style labeled proxy. |
| U060 | Partial exports — just the dialogue, just one thread, just the synopses | **For:** threads-as-lanes + solo already shipped, so "export only this lane" is a small step from something real. **Against:** unnamed anywhere; may be low-usage. |
| U073 | Several simulated readers showing where an ambiguous passage reads differently | **For:** about your text's own ambiguity, not audience analytics — never explicitly dropped. **Against:** adjacent to the Reader-Drift simulator that WAS explicitly dropped (`salvage.md` §5); easy to slide into the same trap. |
| U077 | Marking what a line is really doing vs. what it literally says | **For:** a legitimate craft instrument (subtext vs. surface), unscheduled. **Against:** the "on-the-nose meter" half of the same idea is a quality score barred outright by ADR 0004. |
| U078 | Hearing lines in different vocal types to see if only one performer makes them work | **For:** same family as the shipped stranger-voice read-aloud. **Against:** distinct capability, and screenplay-leaning where no screenplay format exists. |
| U079 | A "how surprising is each word" readout as a stand-in for reader effort | **For:** ADR 0015 already established a labeled proxy is allowed if it states its method — this isn't automatically barred. **Against:** needs a language model to compute, the single highest fake-score risk in this whole list. |

### From the ABSENT/DROPPED/parked half (29)

| id | feature | case for / case against |
|---|---|---|
| U082 | Full "who knows what, when" matrix (every character's knowledge state, tracked) | **For:** the single deepest idea in the whole archive, by the archive's own account. **Against:** the reader-level subset already ships as the Promise tracker; a FULL matrix is fiction-deep for a format-general studio. |
| U086 | Describe the effect you want, get back the choices that would deliver it | **For:** a real craft lens. **Against:** heavy AI speculation with no deterministic core; doesn't fit the craft drawer's three-primitive shape. |
| U089 | Authored foreground / background / edge of a scene, held simultaneously | **For:** genuine prose/screen craft. **Against:** niche, fiction-leaning, no deterministic core. |
| U092 | The same event written from several viewpoints, then cut together | **For:** a real multi-POV move. **Against:** Threads-as-lanes (shipped) already covers POV filtering, Takes cover alternates — may be redundant. |
| U095 | Draft "layers" you can toggle over the text like image layers | **For:** an interesting non-destructive drafting model. **Against:** Takes + the versions/branch graph already deliver most of the same intent. |
| U097 | Push one idea through several forms; what survives across all of them is the real point | **For:** the *diagnostic* use (find what's load-bearing) is sharp and unscheduled. **Against:** the *mechanical* half (turn it into another format) is already Phase 3 repurposing. |
| U098 | Structure-matched analogy scaffolds (find a story shaped like yours) | **For:** a real ideation aid. **Against:** overlaps the craft drawer's ideation engine without being one of its three shipped primitives. |
| U100 | Hear a comedy set's structure as if it were music | **For:** deterministic, cheap, and the archive's own highest relevance-to-effort pick. **Against:** the joke/callback craft family is already in `salvage.md` §2b #10 and the rhythm strip shipped — may be redundant with what exists. |
| U102 | A map of where you hesitate and what you delete while writing | **For:** honest, deterministic self-observation, no verdict attached. **Against:** "flinch maps" edge toward fake metrics; the deletion-tracking half is already the Cuts tray. |
| U138 | Edit the prompt behind a craft/AI pass yourself | **For:** a real power-user capability for any AI-bearing tool. **Against:** `salvage.md` §6 files the prompt registry as Deewan-only (show ops infra). |
| U236 | AI edits arrive as tracked changes you accept or reject, like Word | **For:** the concrete UI for Charter principle 4 ("preview then accept" for AI operations) — familiar pattern. **Against:** the doctrine is written down; this specific mechanism isn't — may be an implementation detail decided later rather than a plan item now. |
| U244 | Runs on a local AI model, nothing ever leaves the machine | **For:** "your text never leaves your machine" is a real product property for a local-first tool. **Against:** an infrastructure/deployment choice, not really a user-facing feature. |
| U134 | Try three whole-piece structures and compare them before committing | **For:** a real pre-commitment writing move. **Against:** already cut once before, heavy on generation, and any "which is best" ranking risks being a fake score. |
| U156 | The full ~86-pass catalogue (the complete list Deewan built) | **Not really a feature — a container.** This sweep only broke out the ~16 passes the union itself listed individually; the rest of the catalogue was never inventoried row-by-row. If true exhaustiveness matters, that catalogue needs its own separate pass. |
| U216 | Keep an Arabic-UI seam in the code even though the UI ships English-first | **For:** so Arabic chrome can return later without a rewrite. **Against:** real cost now for a benefit that may never be needed if English-first sticks. |
| U158 | Compare two whole pieces against each other | **For:** nothing today lets you compare two documents at all; a plain side-by-side of REAL numbers (length, checks passed, etc.) would be honest. **Against:** a single combined "fingerprint" score for a piece is exactly the composite metric ADR 0004 bans — must stay as separate real numbers, never one score. |
| U174 | Find a passage even if you used completely different words | **For:** a genuinely strong writing capability. **Against:** the shipped concordance is deliberately plain deterministic text matching; this needs embeddings/AI, which brings a dependency the honest-instruments law would have to explicitly bless. |
| U180 | Saved search views + a "recent documents" list in the library | **For:** "save this filter" and "recent" are ordinary, unscheduled conveniences. **Against:** the rest of the original idea (health tiles, shareable URLs, role-based collections) is dashboard/multi-user territory and correctly stays out. |
| U120 | Rewrite this one clause in the voice of the text around it | **For:** exactly the bounded, selection-scoped, pull-only kind of assist the Charter allows. **Against:** worth noting the roadmap currently names NO in-place AI writing assist at all except register/tone adaptation and translation — may be a deliberate sequencing choice, not an oversight. |
| U121 | Deliberately plant a repeated phrase as a motif | **For:** motif-planting is a real craft move. **Against:** the motif/callback TRACKER (finding and managing repeats, Phase 3) already covers the more valuable direction; planting itself is lower value. |
| U273 | Craft advice that shows exactly where it came from (a source citation on the tip itself) | **For:** the attribution half is already required by `salvage.md` §2b ("attributed in help text"). **Against:** the full evidence programme behind it (12 research lanes, triangulated sourcing) is a research project, not a software feature. |
| U181 | "Have I contradicted something I wrote in an earlier piece?" | **Direct doc conflict, not just a judgment call:** CHARTER line 15 permits flagging contradiction as a writing aid; `salvage.md` §8 files entity-canon/contradiction as "genuinely Deewan-only." These two currently say opposite things and need one owner ruling. |
| U205 | A visible log of everything that happened in the project | **For:** the underlying append-only journal already exists as plumbing (`salvage.md` §4/§6). **Against:** a user-facing activity feed may be pure noise for a one-person tool — version history already answers "what changed." |
| U226 | Let an external assistant (outside the app) query your archive | **For:** cheap once in-app archive search (U176, bucket B) exists; fits local-first. **Against:** depends on that unbuilt feature first, and nothing in the plan currently opens any external interface at all. |
| U228 | A stated typing-responsiveness target, and a stated answer for where your data physically lives | **For:** for a text editor, a measured "how fast does a keystroke show up" commitment is a real quality bar, and it's written nowhere. **Against:** this is engineering policy, not really a feature a writer would ask for by name. |
| U161 | Auto-find the facts (dates, numbers, quotes) already sitting in your draft | **For:** deterministic extraction — no AI needed — would make Phase 3's "sourcing-status label" idea actually usable day one. **Against:** the FULL claims ledger this was part of is explicitly filed Deewan-only in `salvage.md` §8; this is a much smaller slice of it. |
| U234 | Lay out several possible angles on a topic, with what supports each and what argues against it | **For:** deliberately unranked (no fake "best angle" score); the piece-prep brief (already planned) is a natural home for it. **Against:** close to the "leads-you wizard" pattern the plan explicitly bans if it starts suggesting instead of just laying out. |
| U252 | Model interviews, recordings and embargoed material as their own kind of source (not just text) | **For:** ordinary and expected for video/journalism-adjacent work. **Against:** a schema elaboration with no real value until source rights-tracking (bucket B, U250/U251) exists first. |
| U254 | Should the studio ever be allowed to look something up on the web for you? | **For:** a bounded, writer-invoked, one-off lookup (not autonomous browsing) is natural and nothing currently rules it out. **Against:** the Charter says "not a research platform," and any fetching opens a real consent + prompt-injection surface. **This one is a scope decision only the owner can make — not a technical call.** |

---

## Bucket C — correctly out of scope (69, complete)

Two kinds, listed separately: **(i) Deewan-show-only** — audience/production backend, correctly assigned to the separate future show app by ADR 0001/0009 (capability decides the split, not where the idea originally came from); **(ii) deliberately dropped**, for a reason that still holds today. Per `salvage.md`'s own rule, none of these reopen without a new ADR — listed here in full so "why isn't X in the studio" never has to be re-litigated from memory.

### From the T1/T2 half (3)

| id | feature | the reason, still holding |
|---|---|---|
| U004 | Write / Edit / Play as three separate modes that gate which tools you get | **ADR 0003 retires modes outright**, in writing: "No mode gates a capability… Write/Shape/Preview as capability-gating modes are retired." Lenses (Focus/Skim/Reels/Coverage) replace this non-modally — you never lose access to a tool by being in the "wrong mode." |
| U074 | AI personas that read your draft and react as stand-ins for an audience | `salvage.md` §6 assigns "cold-read simulation" to the show tool's AI-pass set (it's about audience reception, ADR 0001/0009). **Naming collision worth knowing:** the studio's own "cold read" (Phase 3, read-aloud preview) is a literal read-aloud — a completely different feature that happens to share a name. |
| U076 | Talking to the app through a chat box instead of menus/shortcuts | The Charter's own anti-goal list bans this verbatim: "no… chat-first interface." `salvage.md` §5 separately drops the "leads-you wizard" pattern. The ⌘K command palette is the shipped alternative. |

### From the ABSENT/DROPPED/parked half (66)

**Deewan-show-only (audience, production ops, multi-user) — 36:**

| id | feature | why it's the show's, not the studio's |
|---|---|---|
| U083 | A simulated "bored reader" whose attention drifts as they read | Simulated audience reaction; also a fake-metric risk (ADR 0004). |
| U084 | A simulated theater audience with laugh/reaction "contagion" between simulated people | Audience simulation = reception = Deewan by ADR 0009. |
| U085 | Stress-testing a piece against a hypothetical production disaster | Production-risk simulation, not a writing capability. |
| U146 | Comment mining — themes, a "debate map," a misunderstanding detector, a mailbag of greatest-hits comments | Audience reception, explicitly Deewan by ADR 0009. |
| U183 | Predictions compared against what actually happened after publishing | Prediction against real-world outcomes = Deewan. |
| U195 | Audience dashboards (views, engagement charts) | `salvage.md` §5 explicitly drops stats/analytics dashboards from the studio by name. |
| U196 | Pulling in and browsing YouTube comments | Deewan (platform integration + audience data). |
| U197 | Tracking what peer/competitor channels are doing | Deewan. |
| U198 | An "audience memory" panel live inside the writing canvas | This is the exact boundary ADR 0009 draws — reception data does not belong inside the writing surface. |
| U199 | Automatic sentiment/confusion/quote-mining from audience comments | Deewan (and was cut there too). |
| U200 | A backlog of audience requests, with a pipeline to promote one into your canon | Deewan. |
| U201 | A matrix of what topics/formats/hooks actually performed well | Deewan by name in ADR 0009; also cut there as "theatre." |
| U202 | "When we said X, the audience reacted with Y" | Deewan. |
| U203 | A content-planning engine — a shortlist of what to make next based on demand signals | Deewan; was cut there too. |
| U204 | Official YouTube Analytics integration (watch time, retention curves) | Deewan (platform API integration). |
| U182 | Learning to auto-pair incoming research/episode files from your corrections over time | Deewan's intake-matching machinery; the studio's own matcher is deliberately simple and deterministic instead. |
| U277 | Mining your whole aired archive for patterns after the fact | Post-publication analysis = Deewan. |
| U162 | The full claims→source→snapshot receipt chain | `salvage.md` §8 names this "genuinely Deewan-only" explicitly. Studio currently records a writer-facing Material↔Section association; it does not implement claims, snapshots, or exact source-span/written-range hops. |
| U164 | Formally grading evidence quality (primary/academic/journalistic/weak) | Would require the studio to adjudicate truth, which the Charter rules out; "sourcing-status" labels (Phase 3, provenance only) are the allowed cousin. |
| U165 | Scheduling re-checks on claims that might go stale over time | Same truth-verification epistemology, ruled dead before this studio existed. |
| U168 | A formal correction/retraction process for something already published | Publishing operations tied to an aired piece = Deewan. The studio-side residue ("which version actually went out") is covered. |
| U169 | A formal true/false/contested taxonomy for statements | Explicitly ruled dead by the owner, on record, before the studio existed. |
| U158-dup | Episode "fingerprint" comparison across the show's history | Cross-episode analytics = Deewan (distinct from the in-scope simple version-compare in bucket B). |
| U190 | 12 "compounding show-bible assets" with scheduled curation rituals | Cut in Deewan itself as ceremony ("a curation shrine"); the individually useful parts (lexicon, voice guide, saved lines) are already carried separately in the studio plan. |
| U194 | Writing preferences that carry a numeric "confidence weight" which decays over time | A decaying numeric weight is exactly the invented-scoring pattern ADR 0004 bans; was cut in Deewan too. |
| U139 | Managing multiple AI provider accounts, routing between them, spending caps | Shared operational infrastructure, not a capability either product owns. |
| U240 | Pinning AI model versions + a regression test suite for AI output quality | Engineering/QA practice, not a user-facing feature. |
| U211 | A vault for storing and rotating API keys/credentials | Ops infrastructure. |
| U217 | User roles (Owner/Editor/Reviewer/Viewer) with different permissions | The studio is explicitly a single-writer tool. |
| U218 | An inbox of "things waiting on your decision" across the whole operation | Governance/ops ceremony; cut in Deewan too. |
| U219 | Settings stored as versioned objects with their own change history | Judged as over-engineering for a single user; the pack registry already makes format settings data-driven. |
| U206 | Dashboards for AI provider health, cost/spend meters | Ops. `salvage.md` explicitly drops cost/model indicators from inside the writing canvas. |
| U208 | An operational "today" front page (current episode, attention queue, etc.) | Dashboard pattern, explicitly the kind of thing §5 drops from the studio. |
| U209 | A campaigns board + a metrics catalog + a quality dashboard | Deewan; never actually built there either. |
| U210 | A preview of everything a destructive action would affect, before you confirm it | `salvage.md` explicitly drops this exact "Impact Preview" pattern; the studio's answer is direct-manipulation + real undo instead of a confirm screen. |
| U214 | Server-side plumbing (live event streams, a setup wizard, etc.) | The studio is local-first by design; this is server/ops infrastructure. |

**Deliberately dropped for a reason that still holds — 30:**

| id | feature | why it's still dropped |
|---|---|---|
| U087 | An invented "felt time" number, as a fake stand-in for how long a piece feels | **ADR 0015 explicitly cut this** — Two Clocks ships as two REAL numbers (reading time, speaking time), never an invented one. |
| U091 | A gauge measuring how "underdetermined" or foggy a scene feels | A gauge for a quality that can't actually be measured — the fake-score pattern (ADR 0004). |
| U093 | Auto-snapping sentence rhythm to a fixed grid, like quantizing music | `salvage.md` names this "Quantize… gimmick" as dropped by name. |
| U101 | Generating a fake "letter from your finished piece" assembled from your notes | A novelty that doesn't deliver any real writing capability the honest session journal doesn't already cover. |
| U103 | The full video-editor trim toolkit (ripple/roll/slip/slide edits) | Prose reflows naturally when you edit it; it doesn't need a video editor's trim tools. Takes already cover the one piece worth keeping (Slip). |
| U104 | Authored scene transitions (dissolve, match cut, smash cut) as a prose feature | Dropped as belonging to generative drafting, not to this tool. |
| U105 | Deliberately stretching or compressing how "fast" a stretch of narrative time feels | Generative rewrite territory; the deterministic residues (rhythm strip, runtime clock, tension curve) already ship instead. |
| U106 | A "mixing board" of craft dials (presence, concision, distance, etc., as literal sliders) | The useful residues already shipped as real checks (texture stats, sweeps, the tension curve); the sliders themselves were dropped as gimmicky. |
| U107 | A metronome click-track laid under stressed syllables | Gimmick; the rhythm strip is the real residue. The Arabic classical-meter idea (`salvage.md` §2b) is its legitimate relative. |
| U108 | Inferring a 3D physical space from prose and enforcing camera "eyeline" rules | The single idea the original archive itself dropped outright — pure speculative inference with no real payoff. |
| U109-dup | A continuous "zoom" slider from whole-idea down to single word | The scoped-down version (derived outline + Skim lens) already ships; a literal continuous zoom control wasn't judged worth building. |
| U111 | Ambient "studio weather" that changes based on your writing process | Pure decoration; the Charter's own anti-goal list bans decorative behavior that doesn't serve writing. |
| U112 | A ritual, IRREVERSIBLE way to permanently burn/delete a draft | Directly breaks "nothing is lost" (Charter principle 8) — the studio's most basic promise. |
| U113 | Capturing ideas at the exact moment you fall asleep (a hardware-dependent ritual) | A novelty hardware ritual; ordinary quick-capture (bucket B) is the real, useful version. |
| U114 | A ritual of reading then literally burning a critic's notes on leaving focus mode | Ceremony; breaks nothing-is-lost the same way U112 does. Focus mode itself is kept, just not the burning ritual. |
| U117 | A "tone curve" — remapping the emotional range of a piece like a color curve | An invented emotional-range number = fake score (ADR 0004). The labeled tension curve (shipped) is the honest survivor of this idea. |
| U118 | "Clipping" and "muddiness" readouts, borrowed from audio/photo editing metaphors | Same fake-score class; texture stats and rhythm strip are the honest versions that actually shipped. |
| U119 | A "local emphasis brush" that generatively rewrites just the part you paint over | A generative brush with no deterministic core — would really just be a Take, which already exists. |
| U276 | A formal blind-review and bias-testing program for the tool's own advice | This is a research/QA program for validating the tool itself, not a feature the tool has. |
| U278 | The specific internal working method used to build this project (cold-resume notes, single-write rules) | Explicitly flagged as development methodology in the original archive, not a product feature. The project already runs an equivalent discipline (ADR 0006, `NOW.md`). |
| U279 | The internal review/validation process used while building this project | Same — development methodology, not a studio feature. |
| U280 | The internal rule for how briefs and handoffs are written between work sessions | Same — development methodology. |
| U281 | The internal git/backup discipline used while building this project | Same — development methodology; the project already has an equivalent (local-only + Drive backup, per `CLAUDE.md`). |
| U135 | A "cover sheet" summary with scored ratings before locking a draft | Scored ratings = fake score (ADR 0004); also cut in Deewan already. Lock Draft's plain record card (shipped) is the honest residue. |
| U167 | A formal multi-station approval "gate" ceremony with a two-key sign-off | `salvage.md` calls this out by name: "ceremony theater for a one-person tool." |
| U124 | Normalizing "intensity" per output format at export time | "Intensity" as a number is the fake-metric pattern again; real per-format constraints (caption specs, length limits) already exist as data instead. |
| U129-dup | A formal kanban-style pipeline with forced lifecycle stages for each piece | The Charter's own anti-goal list bans forcing pieces through fixed stages; Projects (shipped) gives you a container without forcing a pipeline. |
| U131-dup | Heavy intake-migration tooling (pairing benches, quarantine queues, batch manifests) | Archive-migration operations tooling — if bulk import (bucket B, U128) is ever built, only the simple "isolate the one bad row" idea is worth carrying forward from this. |
| U220 | Integrating with Telegram as a control surface | `salvage.md` names this explicitly: superseded by the web-first approach. |
| U221 | Push notifications with "quiet hours" | Would be an interruption model for a single-user writing tool; quick-capture (bucket B) already solves the underlying need without the interruption. |
| U223 | Passkey/WebAuthn authentication hardened for public multi-user exposure | Irrelevant to a single-user, local-first tool. |

---

## The full source material
Both underlying audits (the complete row-by-row reasoning for every one of the 281 rows, not just the tables above) are preserved verbatim in this session's transcript. Nothing from either audit was paraphrased away in producing the tables above — every row from both reports is represented here.

---

## What to do with this file
Per `salvage.md`'s own instruction: "it's an inventory to pull from... when a phase starts, scan the relevant section, score by value÷effort, pull the top few." The 5 items at the top of Bucket B are the ones worth pulling first — added to `roadmap.md` directly. The rest waits here, safely, instead of waiting in someone's memory.
