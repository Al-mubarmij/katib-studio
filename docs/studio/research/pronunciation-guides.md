# Pronunciation guides — the trade's own form, checked against the studio

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** the owner's unspecific "not a genius design either" on the Pronunciation deliverable, audited against the trade's own form. **CONFIRMED** the entry shape (term + respelling with CAPS-for-stress + optional IPA, never IPA-first) matches BBC Pronunciation Unit and AP practice, corroborated a third way by the dictionary-market literature (~90% of major U.S. desk dictionaries favor respelling). **CONFIRMED, two complementary delivery forms** exist in the trade — a standing reference list (what BBC/AP publish) AND the same pronouncer placed INLINE in parentheses at first mention in copy someone is about to read aloud (independently corroborated in commercial voice-over script format too) — and the studio ships only the first half: `PronunciationTerm` (`documentDeliverables.ts:162-169`) has no `RangeAnchor`, unlike its `ShotRow`/`ScreenNote` siblings, and an empty grep across every prompter file confirms the teleprompter never reads `deliverables.terms` at all. **Honest "none found"** for a pronunciation feature in Final Draft, Autocue, CuePrompter, PromptSmart or YouTube Studio; the one real counter-example is a small open-source teleprompter (PrompterOne) that renders inline pronunciation tags at the reading surface itself — the only attested precedent for guidance living where it's read rather than in a separate list. Also resolves a false negative: `publish.ts` (File ▸ Hand off) DOES wire both `pronunciation-csv` and `pronunciation-html` into the bundle — an initial grep miss was `publish.ts` tripping grep's binary-file heuristic on an em-dash byte sequence, not a real gap. Checked 2026-08-21.

The owner's test verdict on Pronunciation was blunt and unspecific: "the pronunciation
is not a genius design either." No named defect, so this is a full audit of the
deliverable's FORM against how the broadcast/publishing trade actually presents a
pronunciation entry, in the same shape as this corpus's other audits (shot lists,
on-screen text, translations). Checked 2026-08-21.

## Part A — the trade's own form

### A1. Respelling, not IPA — CONFIRMED, near-universal for broadcast-facing guides

The [BBC Pronunciation Unit](https://en.wikipedia.org/wiki/BBC_Pronunciation_Unit) gives
its advice "in respelling first, and then in IPA" — respelling is the primary,
broadcaster-facing form; IPA is the secondary, precise one for anyone trained to read
it. Their respelling ("BBC Modified Spelling") separates syllables with hyphens and
marks the stressed syllable in **CAPITALS**; some vowels carry diacritics (ī, ō, a
breve on oo) rather than IPA symbols, specifically so a presenter with no phonetics
training can read it correctly. Source: [John Wells's phonetic blog, "the BBC
pronunciation unit"](http://phonetic-blog.blogspot.com/2011/12/bbc-pronunciation-unit.html)
(Wells ran UCL's phonetics department and wrote the Longman Pronunciation Dictionary —
an authoritative account of the Unit's own practice) and the [Wikipedia
article](https://en.wikipedia.org/wiki/BBC_Pronunciation_Unit). Checked 2026-08-21.

AP's broadcast pronunciation guide uses the same shape, independently: syllables
hyphenated, stressed syllable in CAPITALS, primary stress additionally marked with an
apostrophe after the stressed syllable when needed for a secondary-stress word. Real
entries from AP's own name-pronunciation list (via a station's posted copy of it):
`Mikhail Saakashvili -- sah-kahsh-VIH'-leh`, `Sonia Sotomayor -- SOHN'-ya
soh-toh-my-YOR'`, `Malala Yousafzai -- mah-LAH'-lah YOO'-suhf-zeye`. Source: [AP News
Pronunciation Guide, S–Z, via KSL.com](https://www.ksl.com/article/28874748/ap-news-pronunciation-guide-s-z).
No IPA anywhere in AP's list. Checked 2026-08-21. **Verdict: CONFIRMED** — respelling
with caps-for-stress is the trade's standard broadcaster-facing notation; IPA is a
reference-only secondary form for the rare reader trained in it, exactly what the BBC
Unit's own two-tier order says.

### A2. Where the guidance lives — CONFIRMED both forms exist, and inline is the live-copy convention

Two forms coexist in the trade, for two different consumers:

1. **A standing reference list** (a glossary/dictionary of names, kept once and reused
   across scripts) — this is what both the BBC Pronunciation Unit's own database and
   AP's published pronunciation guide are: a name-keyed list, not tied to any one
   script.
2. **Inline in the copy itself, in parentheses, at first mention** — this is the form
   the WRITER puts in the actual script the anchor reads, and it is a distinct,
   independently-attested convention: "After using the exact word, use a pronouncer
   after, to help with saying difficult words: PRIME MINISTER IZATOOTE (ee-za-TOO-tee)
   IS AT THE WHITE HOUSE." Source: Texas A&M–Commerce broadcast writing guidelines,
   [`220_350_Bcast_writing_guidelines_2_revised.doc`](https://faculty.tamuc.edu/jmdempsey/doc/220_350_Bcast_writing_guidelines_2_revised.doc)
   (J. Dempsey, broadcast journalism faculty). Checked 2026-08-21. The respelling sits
   in parentheses directly after the name it belongs to — the anchor's eye hits the
   pronunciation at the exact moment they need it, not on a separate page they'd have to
   cross-reference mid-read.

**Verdict: CONFIRMED, and the two forms are complementary, not rivals** — a reference
list is compiled once (BBC Unit, AP), but the copy a presenter actually reads carries
the pronouncer INLINE, parenthetical, right after the word. A separate list with no
inline marker asks the reader to memorize which of N terms will trip them up and when;
the trade's own script convention does not make that ask.

What a real entry does NOT reliably carry: neither the BBC Unit's public Wikipedia
account nor AP's published list documents an "origin," "source" or "note" column
alongside the respelling — [BBC Pronunciation
Unit](https://en.wikipedia.org/wiki/BBC_Pronunciation_Unit) (Wikipedia) describes only
that the Unit researches and holds a 200,000+-entry database, without detailing per-
entry fields beyond the respelling/IPA choice; AP's list is a flat `Name -- respelling`
pair, nothing else. **Honest negative result**, checked 2026-08-21: a third "note/
origin" field is not an attested part of the trade's core pronouncer entry — voice-over
industry "P-Guides" (§A3 below) list CATEGORIES of term worth covering (trademarks,
foreign words, acronyms, numbers), not a structured per-row notes column.

### A3. Dictionary respelling's stress convention — CONFIRMED, caps is the broadcast form; dictionaries split

Confirmed twice over (BBC and AP, above): the broadcast trade's respelling marks stress
with **CAPITAL LETTERS** on the stressed syllable, syllables hyphenated. General
dictionaries diverge slightly from the broadcast form: Merriam-Webster's own respelling
uses a leading **stress mark** (ˈ for primary, ˌ for secondary) rather than
capitalization, per [Wikipedia, "Pronunciation
respelling"](https://en.wikipedia.org/wiki/Pronunciation_respelling) and corroborating
sources. Checked 2026-08-21. Both are respelling systems (neither is IPA), but the
STRESS marker differs by house style — caps is the broadcast/wire convention this
studio's own domain (a script meant to be read aloud) actually matches; a stress-mark
dictionary convention belongs to the print-reference domain, not the read-aloud one.
**Verdict: CONFIRMED for the broadcast form specifically** — caps-for-stress, the
BBC/AP convention, is the right one to hold this studio to, not the dictionary
stress-mark form, because the studio's own respelling exists for the same reason the
broadcast one does (someone is about to say this out loud).

Respelling over IPA for a broadcaster/general audience is independently corroborated a
third way: American desk dictionaries favor respelling in roughly **90% of major
U.S. titles** per the cited literature, and "editorial professionals and journalists
who work outside of linguistics generally avoid [IPA] altogether" (search synthesis
citing [Pronunciation respelling for English —
Wikipedia](https://en.wikipedia.org/wiki/Pronunciation_respelling_for_English) and
related sources). Checked 2026-08-21. This is the same conclusion A1 already reached
from the BBC/AP evidence directly — three independent lines (BBC's own stated order,
AP's practice, and the dictionary-market literature) now agree respelling-primary,
IPA-secondary-or-absent is the broadcast-facing norm.

### A4. Production-tool precedents — mostly a real negative result

**Final Draft** (the trade's dominant screenwriting tool): no dedicated pronunciation
feature found. Its closest neighbors are "Speech Control" (Tools ▸ Speech Control,
text-to-speech playback of the script) and per-character voice assignment for that
playback — a proofing/rehearsal aid, not a written pronunciation record. Source: Final
Draft's own knowledge base, ["How do I use Speech
Control?"](https://kb.finaldraft.com/hc/en-us/articles/27778802776596-How-do-I-use-Speech-Control)
and related KB articles found via search. Checked 2026-08-21. **Honest "none found."**

**Professional teleprompter software** (Autocue — the market leader since 1955,
PromptSmart, CuePrompter): no pronunciation-note feature found in any of the three
across a targeted search. **Honest "none found."** Sources: [Autocue's own
site](https://www.autocue.com/), search results for PromptSmart and CuePrompter.
Checked 2026-08-21.

**One real counter-example, small-scale**: [PrompterOne](https://github.com/managedcode/PrompterOne),
an open-source browser teleprompter, documents shipped inline markup —
`[pronunciation:/prəˌnʌnsiˈeɪʃən/]` and `[phonetic:/fəˈnɛtɪk/]` tags typed directly into
the script text, rendered in the reader surface with the guide as the primary text and
the original spelling kept as secondary context — plus a family of delivery-cue tags
(`[aside]`, `[rhetorical]`, `[building]`, etc.) in the same inline-tag language. This is
a genuine, if obscure, precedent for pronunciation guidance living AT the reading
surface rather than in a separate list — flagged as small/non-industry-standard, not a
dominant convention. Checked 2026-08-21.

**AI dubbing/TTS tools** (a different production stage — synthesizing a voice, not
guiding a human one): [AI Studios' "Dictionary
Tool"](https://www.aistudios.com/features/dictionary) lets a user click Listen, hear
the AI voice mispronounce a term, then respell it (their own example: "Telephone" to
"tel-uh-fone") to correct the synthetic voice. This is the same term+respelling
mechanic as the trade's human-facing guides, but it corrects a MACHINE voice at
generation time, not a human reader ahead of a shoot — out of this studio's
pre-production/no-AI scope (`docs/studio/CLAUDE.md`, "AI stays far-later per Charter"),
noted for completeness only. Checked 2026-08-21.

**YouTube Studio and mainstream creator tooling**: no native pronunciation-note feature
found. **Honest "none found."** Checked 2026-08-21.

### A5. The delivery question — who consumes it, and how it reaches them

Two distinct consumers, two distinct delivery forms, both attested above:

1. **The presenter/anchor reading live copy** — the pronouncer travels WITH the word,
   inline, in parentheses, in the actual script they read (§A2's TAMU-Commerce
   citation: `PRIME MINISTER IZATOOTE (ee-za-TOO-tee) IS AT THE WHITE HOUSE`). It
   reaches them by being part of the same document they are already reading, at the
   exact moment they need it — not a second document to cross-reference mid-read.
2. **A dubbing/voice-over artist, before or during a recording session** — a compiled
   "P-Guide" (voice-over industry term, [Andovar, "Voiceover Pronunciation Guides — How
   to Create Them"](https://blog.andovar.com/pronunciation-guides-how-to-create-them))
   reaches them as a **separate reference document**, sometimes with **pre-recorded
   audio** from the voice talent alongside the phonetic spelling, and is enforced live
   by a **Language Monitor** who checks pronunciation against the guide during the
   recording and corrects deviations on the spot (search synthesis, corroborated across
   several localization-industry sources: getblend.com, palexgroup.com,
   studios.alphacrc.com). Checked 2026-08-21. No fixed column schema is attested for
   this document — sources describe CATEGORIES of term to cover (trademarks, foreign
   words, acronyms, numbers) rather than a table structure with named fields.

Neither consumer is "an editor" in the sources found — no source describes a
pronunciation guide as something an editor primarily reads; both named consumers speak
the words aloud (or direct someone who does).

## Part B — the studio, file:line

**Data model** — `PronunciationTerm` (`packages/core/src/documentDeliverables.ts:162-169`):
```
export interface PronunciationTerm {
  id: string
  term: string
  respelling: string        // "A plain read-it-like-this respelling, e.g. 'chur-NOH-bil'."
  ipa?: string              // optional, absent rather than empty
  transliteration?: string  // LEX-016 (ADR 0065): the WRITTEN form, not a pronouncer
}
```
_Updated 2026-08-21 (LEX-016, ADR 0065): a fourth field, `transliteration`, was added — the
Latin-letter written form of a name (or the Arabic form of a Latin one), confirmed a distinct,
standard record by ALA-LC / MARC 21 field 880 / BGN-PCGN (`research/transliteration-and-romanization.md`).
It is a written form, deliberately NOT a pronouncer, so it does not disturb the respelling/IPA
pair below._ Still no origin/note field, no language tag, no audio, matching §A2's honest
negative result that a note/origin column is not a trade-attested part of the core entry either. The doc comment at `documentDeliverables.ts:155-160` states the
intent plainly: "A respelling is for the person reading it aloud; IPA is the precise
reference for anyone who reads it. Both are the writer's own; nothing is generated, and
no pronunciation is ever guessed from spelling." — this matches the studio's
no-AI-near-term rule and is not itself a design problem; the trade's own tools don't
guess pronunciation from spelling either (the guide is always human-authored).

**View layout** — `Pronunciation()`, `apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx:809-885`:
- A flat `<ul>` of rows (`.dl-terms` / `.dl-term`), each row a 4-column CSS grid — Term
  input, "Say it like" input (the UI label for `respelling`), IPA input (placeholder
  "IPA (optional)"), Remove button (`deliverables.css:296-317`). Collapses to a single
  column under 40rem container width.
- Every field is a plain `<input>` with a placeholder, no field-level help text beyond
  the placeholder itself (contrast the trade's caps-for-stress convention, §A1/A3 —
  nothing in the UI tells the writer respelling stress should be capitalized; the
  convention lives only in the help page's own prose, `helpContent.ts:632-650`, and in
  one example inside a code comment the writer never sees).
- **Add**: one button, "Add a term" (`:816-822`), calls `addPronunciationTerm(current,
  crypto.randomUUID())` — appends a blank row (`documentDeliverables.ts:502-505`).
- **Remove**: a per-row "Remove" button (`:871-878`) — no confirmation, ordinary and
  undoable through the provider's ledger, per the code's own comment at
  `documentDeliverables.ts:533-537` ("a pronunciation row is a plain list entry with
  nothing to preserve").
- **Order**: rows stay in the order they were added (`addPronunciationTerm` always
  appends, `documentDeliverables.ts:504`) — not alphabetical, not first-appearance-in-
  script order. No sort or reorder control exists.
- **Export**: one "Download CSV" button (`:823`) → `pronunciationCsv(doc)`
  (`packages/core/src/deliverableExports.ts:442-448`), three columns — Term, "Say it
  like", IPA (`pronunciationTable`, `:433-440`). A second export, `pronunciationHtml`
  (`:450-463`, a plain three-column table page with the note "How the writer wants each
  name said. The respelling is for the read; the IPA is for reference."), exists in
  core but has **no button in `DeliverablesView.tsx`** — it is reachable only through
  **File ▸ Hand off** (ADR 0027), where `packages/core/src/publish.ts:285-288` wires
  both `pronunciation-csv` and `pronunciation-html` into the `03-deliverables/` folder,
  gated by `hasTerms(document)` so an empty list produces neither file. (Verified this
  is wired, not a gap: an initial `grep` of `publish.ts` for "pronunciation" came back
  empty because the file trips grep's binary-file heuristic on an em dash byte sequence
  near the top of the file — `grep -a` shows the real, present wiring at lines 49-50 and
  285-288. Recorded here so the false negative isn't repeated.)

**Anchoring — free-floating, unlike its two siblings.** `PronunciationTerm` carries no
`anchor: RangeAnchor` field, unlike `ShotRow` and `ScreenNote`
(`documentDeliverables.ts:234-256`, `:307-342`, both anchored to an exact script range
via `isAnchor`/`RangeAnchor`). A pronunciation term is typed by hand with no link back
to where the name actually occurs in the script, and nothing in the script itself marks
that a word has an entry — no highlight, no gutter icon, no click-to-jump either
direction. This is a genuine structural difference from the shot list and on-screen-text
families this exact corpus already found ARE anchored, and from `annotated-text-
interaction.md`'s finding that annotated marks in this studio are otherwise
click/hover-visible on the canvas.

**The teleprompter never reads it.** `grep -rn -i "pronunciation"` across
`apps/studio/src/pages/editor` returns zero hits inside any teleprompter/prompter file
— the reading surface a presenter would actually use (`TeleprompterLens.tsx` per the
research corpus's own `editor-zoom-and-type-size.md` citation) has no code path that
looks up `deliverables.terms` at all. The pronunciation list is written once, in one
place, and is never surfaced anywhere near the words it describes — not in the canvas,
not in the prompter.

**Product framing** — ADR 0009 (`docs/studio/decisions/0009-katib-studio-vs-deewan.md:12`)
names "pronunciation guides" as one of the genuine production-handoff deliverables that
belong to Katib Studio, alongside shot/asset lists and captions — so the deliverable
itself is not a de-personalization problem; it is real trade vocabulary, matching
§A itself. ADR 0025 (`docs/studio/decisions/0025-deliverables-what-the-edit-needs.md:11-13`)
lists it as one of the seven Deliverables children, under the same "words, data and
specs, never a visual design" rule as every sibling.

Independent corroboration of §A2's inline finding, from a different corner of the
trade (commercial voice-over, not broadcast news): professional VO script format for
single-column copy (straight narration, phone prompts, commercials) is "just the copy
and direction in brackets **with pronunciation notes inline**" — the same inline-
at-point-of-use placement broadcast news uses, independently arrived at in a different
production discipline. Source: [Debbie Grattan Voiceover Talent, "How to Write a Voice
Over Script"](https://www.debbiegrattan.com/blog/how-to-write-a-voice-over-script/), via
search synthesis. Checked 2026-08-21.

## Found along the way

- **Why the inline parenthetical form specifically works**: broadcast-writing
  convention holds that parentheses in copy mark material the anchor does NOT read
  aloud — a stage-direction-like "eyes only" zone. The TAMU-Commerce pronouncer example
  (`PRIME MINISTER IZATOOTE (ee-za-TOO-tee) IS AT THE WHITE HOUSE`) fits this exactly:
  the anchor silently reads the parenthetical to calibrate their voice, then speaks only
  the word outside it. This is WHY inline-in-parens works at all rather than confusing
  the reader into voicing the respelling itself — a structural detail worth keeping if
  this studio ever builds an inline form. Search synthesis, not independently verified
  against an AP Stylebook primary source; treat as probable, not certain. Checked
  2026-08-21.
- **Respelling-vs-IPA has a national split worth knowing, separate from the broadcast
  question this pass actually asked**: British dictionaries moved to IPA by the late
  19th century, while American desk dictionaries kept respelling dominant (~90% of
  major U.S. titles per the cited literature). The BBC — British, but specifically
  broadcasting to a general public rather than publishing a desk dictionary — still
  leads with respelling for its own broadcaster-facing advice (§A1), which shows the
  fork is print-reference-vs-broadcast, not nation-vs-nation; the national split shows
  up only in general dictionaries, not in broadcast practice specifically. Source:
  search synthesis citing [Pronunciation respelling for English —
  Wikipedia](https://en.wikipedia.org/wiki/Pronunciation_respelling_for_English) and
  related pages. Checked 2026-08-21.
- **A real third format exists in the voice-over trade that this studio correctly has
  no reason to add**: pre-recorded audio from the voice talent, alongside the phonetic
  spelling, as part of a P-Guide (§A4/A5, Andovar). This studio holds no audio and never
  will pre-Hand-off — consistent with the pre-production/no-files-or-finished-assets
  principle already governing every other Deliverable (ADR 0025's "never a visual
  design," this studio's own "studio is a pre-production bridge" rule) — recorded here
  so a future session does not mistake the absence for an oversight.
- **`aistudios.com`'s "Dictionary Tool"** (§A4) uses the identical term+respelling shape
  this studio already ships, but to correct a synthesized AI voice, not a human one —
  a reminder that the term+respelling PAIR itself is a genuinely stable, reusable unit
  across both the human-broadcast and the AI-dubbing worlds; only the consumer differs.

## Verdict

**What the trade's form IS**, confirmed from three independent angles (BBC, AP, and the
dictionary-market literature, §A1/A3): a pronunciation entry is a **name paired with a
respelling that marks stress in CAPITALS**, hyphens between syllables — never IPA-first,
IPA at most a secondary reference most working entries don't carry at all. That entry
reaches its reader in **two complementary forms**, not one: a standing reference list
compiled once (what BBC's Pronunciation Unit and AP's own guide both are), AND — for
copy someone is about to read aloud — the SAME pronouncer **inline, in parentheses,
directly after the word, at first mention** (§A2, corroborated independently in
commercial voice-over script format, above). No source attests a structured "note/
origin" column as part of the core entry (§A2). No dominant production tool — Final
Draft, Autocue, CuePrompter, PromptSmart, YouTube Studio — ships a pronunciation
feature at all (§A4); the one real counter-example is a small open-source teleprompter
that renders the guide inline, at the reading surface itself, which is the only found
precedent for pronunciation guidance living where it's read rather than in a separate
list.

**Where the studio diverges**: the studio has the entry shape right — term +
respelling + optional IPA (`PronunciationTerm`, `documentDeliverables.ts:162-169`) is a
correct, trade-matching structure, and the writer-authored-only rule matches every
source found (nobody's pronunciation guide is auto-generated). The divergence is
entirely about WHERE the guide lives relative to the script it serves, which is the one
axis every source in §A2/A4/A5 actually cares about:

1. **The studio ships only the standing-list half of the trade's two-part convention.**
   Every term sits in one flat, free-floating list (`DeliverablesView.tsx:809-885`) with
   no anchor into the script (`documentDeliverables.ts` — `PronunciationTerm` has no
   `RangeAnchor`, unlike `ShotRow`/`ScreenNote`) and no inline marker at the word itself.
   The trade's OTHER half — the pronouncer traveling with the word, inline, at the exact
   place a reader needs it — has no equivalent anywhere in the studio.
2. **Nothing surfaces the guide where the words are actually read.** The teleprompter
   (the studio's own read-aloud surface) never looks up `deliverables.terms` — confirmed
   by an empty grep across every prompter file. Even PrompterOne, a hobbyist project far
   smaller than this studio, gets this half right.
3. **No stress convention is taught or enforced in the UI.** The placeholder "Say it
   like" tells a writer WHAT to fill in but not HOW (caps for stress is real, trade-wide,
   and appears nowhere in the writing surface itself — only in help-page prose the
   writer may never open).

**What an aligned design would be built FROM** (named precedents only, no design
proposed here): the BBC Pronunciation Unit's and AP's own respelling+caps-stress
convention for the entry itself (§A1/A3, already matched); the broadcast/VO trade's
inline-parenthetical placement at first mention (§A2, independently corroborated twice)
as the model for connecting a term to the exact place in the script it belongs, the same
way this studio's own `ShotRow`/`ScreenNote` already anchor to a script range
(`RangeAnchor`, `documentDeliverables.ts`) — an existing in-house mechanism, not a new
one; PrompterOne's inline-tag-rendered-at-the-reading-surface as the nearest attested
precedent for actually showing a pronouncer where a presenter reads, if the studio ever
extends into the prompter.

**Open decisions — RESOLVED by the owner 2026-08-21** (the owner questioned the whole
surface — "who sees this and where? where does it fit when the shooting happens?" — and
these were the answers):
- **DECIDED — YES, anchor the pronouncer to the word in the script.** Pronunciation terms
  gain the same `RangeAnchor` the shot list and on-screen-text use, so the guide lives
  INLINE at the word (the trade's at-first-mention convention, §A2), travels in the Hand
  off, and reaches the presenter where they read — replacing the detached-list-only shape
  this audit named as the weak half. Its own reshaping pass (the "pronunciation
  re-grounding" build); LEX-027's stress-hint + variant fold into it. LEX-016
  (transliteration, ADR 0065) already shipped as a field valid in any shape.
- **DECIDED — YES, surface pronunciation in the teleprompter.** The owner accepted the
  teleprompter crossing toward the read (a rehearsal/read surface); so the reshaping wires
  the pronouncer into the prompter too, not only the exported handoff.
- The caps-for-stress convention in the placeholder/help rides along with the reshaping
  (LEX-027), same pass.

## Part C — the reshaping's two new surfaces, grounded 2026-08-22

The owner's decision above named two things to ground before building: the inline mark and
the teleprompter surface. Full mechanism-level detail (real source → shipped studio
control, file:symbol) is the dedicated spec,
[`reference/pronunciation-reshaping-grounding-2026-08-22.md`](../reference/pronunciation-reshaping-grounding-2026-08-22.md).
This section keeps the corpus's own promise — every citable finding lands here, not only in
the spec — including what the spec's design recommendation actually rests on.

### C1. The rendering mechanism — a standing widget, not a seventh underline

**New finding, not previously recorded anywhere:** the marks ladder (`marks.css`,
guarded by `marks.priority.test.ts`) has **no room left** for a sixth anchored underline.
All three underline styles are spent — solid (source link, `--w-chart-2`), dotted (screen
note, `--w-chart-6`), dashed (shot passage `--w-chart-3` **and** do-not-translate
`--w-chart-4`, told apart only by colour) — and the two remaining categorical tokens are
both refused (`--w-chart-1` is the find-hit accent, `--w-chart-5` reads as a verdict-red
under text, ADR 0004). Do-not-translate (ADR 0072) already had to share dashed with the
shot passage; a seventh kind has nothing left to share.

The studio does not need to solve that constraint, though, because it already ships a
DIFFERENT anchored-decoration shape that isn't part of the ladder at all: the delivery
marker. `chrome.ts:401-433` draws a `Decoration.widget` — "its OWN widget, standing, never
revealed on hover... furniture beside the writing" (the code's own comment,
`chrome.ts:402-410`) — built by `buildDeliveryMarker`
(`apps/studio/src/pages/editor/canvas/sectionTools.ts:84-103`): a real `<button>`,
`tabIndex=-1` (off the manuscript's Tab path), click opens the record it points at. This is
independently the closest shipped match to the trade's own inline form anyway — a short
annotation standing right after the word, not a decoration ON the word — so the
recommendation (spec, Part B fork 1) is to model the inline pronunciation guide on this
precedent rather than add a ladder rung: no guard-table change needed if taken, versus a
`marks.priority.test.ts` extension if a future build decides it needs its own underline
after all. Checked 2026-08-22, code-only (no external source — this is a studio-internal
mechanism finding).

### C2. Teleprompter pronunciation display — targeted re-check, 2026-08-22

Two fresh, narrow queries beyond what §A4 already covered (not a re-survey — the corpus's
existing negative result stands and is corroborated, not contradicted):

- **Newsroom prompter software's newsroom-system integration was checked directly** for a
  carried-through pronouncer field. Fortinge ForPrompt Studio News, Telescript ProNEWS and
  Autoscript WinPlus-IP News all integrate with ENPS/iNEWS over the MOS protocol to pull
  scripts into the prompter glass — but no source describes a pronunciation/pronouncer
  field travelling with that script text. **Honest negative result, corroborating §A4's
  existing "none found" rather than adding a new positive.** These systems move copy, not
  copy-plus-annotation. Checked 2026-08-22 (search only — no vendor documentation reached
  in enough depth to fully rule the feature out on any one product; treat as "not found in
  public materials," not "confirmed absent").
- **The mechanism for THIS studio's own teleprompter is architecturally distinct from a
  product feature and was traced in the studio's own code, not a vendor's.** The
  teleprompter already threads `TextMark` formatting through a collapsed-whitespace
  character-index map to survive the sentence-splitting that turns `section.body` into
  prompter lines (`autocueLines`/`collapseWhitespace`/`runsThroughMap`,
  `packages/core/src/export.ts:191-261`) — the exact same technique (map a range on the
  ORIGINAL text through to a derived, reflowed structure) that a `RangeAnchor`-based
  pronunciation mark would need to reach `AutocueLine`. This is not a new invention for the
  studio to make; it is the same trick run twice, for two different range-bearing types
  (`TextMark` today, `RangeAnchor` for pronunciation). Full detail in the spec's element 2.

### C3. The variant field's real mechanism — OED's regional pronunciation labels

Verified with a fresh, targeted search (2026-08-22) after finding the earlier claim in
`reference/phase3-grounding-2026-08-21.md:132-133` — "already in the corpus" — was not
actually true; nothing about Oxford/OED variety labels existed here before today. Corrected
now rather than left as a dangling citation:

**CONFIRMED.** Oxford Dictionaries/OED give British and US pronunciations as standard on
every non-obsolete entry, plus a labelled "World English" pronunciation where a word
originates in or is predominantly used in another English-speaking region, with each
regional usage clearly labelled — British, Australian, Scottish, Irish, Indian, South
African, US, Canadian, and sub-regional labels (e.g. "Northern," "Yorkshire") within
Britain itself. Sources: [OED, "Pronunciations for Regional
Englishes"](https://www.oed.com/information/understanding-entries/pronunciation/british-english-pronunciations/regional-englishes/),
[OED, "Pronunciations for World
Englishes"](https://www.oed.com/information/understanding-entries/pronunciation/world-englishes/),
[Oxford Dictionaries (US), "Guide to the
dictionary"](https://premium.oxforddictionaries.com/us/words/guide-to-the-dictionary).
Checked 2026-08-22. **This is the mechanism, not just the idea**: a variety is a per-entry
LABEL from a real, open-ended, growing set the dictionary itself maintains — not a closed
enum a single product could own — which is exactly why the field must stay free text
(matching `ipa`/`transliteration`'s own shape), never a `<select>` of hardcoded dialects.

### Found along the way (C-pass)

- **AP's own guide is implicitly per-person, not just per-word**, which is a softer form of
  "records a person's own preferred pronunciation" than a single named policy citation
  states outright: its entries are named individuals' own names, respelled the way that
  specific person says them (`Sonia Sotomayor -- SOHN'-ya soh-toh-my-YOR'`, already in §A1).
  Worth keeping distinct from OED's REGIONAL labels — AP's is person-specific, OED's is
  dialect/region-specific — two different, both real, axes a "variant" field could end up
  covering; the free-text choice covers both without having to pick one.
- **CAT-tool termbases vs. inline terminology QA** (memoQ/Trados-style: a standing glossary
  entirely separate from an inline flag that fires when a termbase word appears in a
  segment) is a third industry's version of the same "list AND inline" shape broadcast and
  VO already showed independently — corroborating, not independently verified to primary-
  source depth this pass (product documentation is well-established as a category; the
  specific citation was not re-fetched). Recorded because it is the closest structural
  analogy for the "keep both" recommendation on the detached list's fate.

## Part D — as built (ADR 0073), 2026-08-22

The reshaping shipped as ADR 0073, and the grounding's recommendations all held against
working software — no surface had to be re-imagined at build time, which is the point of the
grounding pass. What the build confirmed, recorded here so the corpus carries the outcome and
not only the plan:

- **The inline mark IS the delivery-marker widget, not a seventh underline** (§C1's
  recommendation, taken). `buildPronunciationMarker` (`apps/studio/src/pages/editor/canvas/
  sectionTools.ts`) is a sibling of `buildDeliveryMarker` — a standing `<button>`, `(respelling)`
  as its text, `tabindex="-1"`, click opens the term. It sits at the anchor's END (`range.to`,
  `side: 1`) so it reads as "the word, then its pronouncer," the trade's own order. No
  marks-ladder file changed; the ladder-exhaustion problem was sidestepped entirely, exactly
  as §C1 predicted.
- **The teleprompter reuses the one collapsed-index map** (§C2/element 2, taken). `autocueBlocks`
  threads each section's anchored terms through the SAME `collapseWhitespace` map
  `autocueLines` already computes for `TextMark`, attaching each guide to the line its word
  starts on (`AutocueLine.guides`). It is chrome beside the line, never in `AutocueLine.text`,
  so `toAutocue` (the `.txt` file) and the word count are untouched — verified by test. No
  second range engine was built.
- **Variant stayed free text** (§C3, taken): a plain `<input>` like `ipa`/`transliteration`,
  not a `<select>`. It reaches the hand-off as an appended "Variant" column on the
  pronunciation CSV/HTML table.
- **Both surfaces kept** (§A2/element 5, taken): the standing `Pronunciation` list is
  untouched; a term GAINS an anchor via a select-the-first-mention gesture, and an unanchored,
  document-wide term never travels with a Cut. An anchored term whose word is REWRITTEN keeps
  its content and only detaches its anchor (its content outlives the anchor — the one place it
  differs from a do-not-translate mark, whose whole record IS its anchor).
- **Availability is the real condition**: pronunciation is universal to any spoken script and
  is NOT gated on a translations node (unlike do-not-translate) — the capture has no gating of
  its own. Honest note for a future session: the caps-for-stress convention is a UI HINT only
  (placeholder + help copy), never parsed or enforced, matching the model's own no-guess rule.
