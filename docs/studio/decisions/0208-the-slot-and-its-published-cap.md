# ADR 0208 — The slot and its published cap

- **Status:** Accepted; §2 amended by ADR 0258 (2026-12-26): X is counted as X counts
- **Date:** 2026-09-04
- **Numbering:** 0208, claimed on the `adr-numbers` ledger before this record was
  renumbered (ADR 0185). This unit was written as 0176 from a scan, and 0176 landed on
  main from PR #43 while it was held; the ledger gave it 0208 rather than another
  guessed gap.
- **Authority:** roadmap "Row 0's mechanisms, scoped", **M5 · The slot and its published
  cap**, which is seam 6 of
  [`reference/copywriting-studio/02-feature-map.md`](../reference/copywriting-studio/02-feature-map.md)
  ("character-unit slots: `LengthUnit 'chars'`, `Format.hardCap` reserved,
  `PackagingFieldRule.limitSource` — all reserved, none wired"). Adopted 2026-09-04 on
  the owner's direction to keep enhancing the studio in parallel rather than waiting on
  the type-order rulings; nothing here schedules a project type or answers part 1's four
  open calls.
- **Grounding:** [`research/destination-caps-and-counting.md`](../research/destination-caps-and-counting.md)
  (checked 2026-09-04, written for this unit),
  [`research/newsletter-and-thread-tools.md`](../research/newsletter-and-thread-tools.md)
  (2026-08-28, reused not re-bought — it already held X's per-post limit and the
  grapheme-counting convention), and ADR 0024's own 2026-08-16 research note, which is
  where the description's two published limits were first written down.
- **Revises:** ADR 0024 §3 (the counter is no longer packaging's), ADR 0038's note that
  X's 280 could not be declared, and the shape of `Format.hardCap`. Supersedes nothing.

## The three questions, answered first

The owner set the decision rule on 2026-09-04: does it augment the user, does it follow
the studio's soul and purpose, is it verified and grounded. Every choice below is
answered against those three, and one of them is answered by REFUSING to ship something.

**Does it augment the user?** A writer who works in Arabic was being told they had 2,400
characters left of a field their upload had already outgrown. That is not a missing
convenience; it is the studio stating a falsehood in the one place it exists to be
trustworthy. Fixing it is the largest single thing in this unit.

**Does it follow the studio's soul?** A cap is somebody else's number. The studio's whole
posture is that it states other people's facts and never invents its own (ADR 0004), so a
cap that cannot be cited is not shipped, and a cap that IS shipped carries the sentence
saying whose it is — at the field, where the work is, not on a Help page the writer has
to leave the field to reach.

**Is it verified and grounded?** Two of the three questions came back with answers and
one came back empty. Google's own pages were unreachable from a session on 2026-09-04
(the egress proxy blocks them), so **what YouTube does at a limit is not declared**. The
shape has a `posture` field; YouTube fills in none of it. An unstated posture is not
"refuses". This is the rule holding under pressure rather than being described.

## What was actually there

Read off the code at `1fe7c5a`, not from the records. The studio had **three** spellings
of one fact — "a maximum somebody else published" — and two of them were dead.

1. **`PackagingFieldRule`** (`packages/packs/src/packagingProfiles.ts`) — alive, with
   `max` and a cited `limitSource`. But the `limitSource` was reachable only from the
   Help page: the writer met a number under their field with nothing saying whose.
2. **`Format.hardCap`** — `{ unit: LengthUnit; value: number }`, declared once
   (`format.short-video`, 45 seconds) and read by exactly nothing. The reason is
   instructive: the record carried no source, so nobody could tell whether 45 was
   YouTube's rule or the studio's own working target, and an uncitable number is one no
   surface dares show. It sat declared and unread.
3. **A sentence in a slot's `hint`** — the Thread's hook said "About 280 characters",
   and nothing counted it. ADR 0038 explains why it had to be prose: "X's 280 is per POST
   while `hardCap` means the whole document, so declaring it would state something
   false." There was no field for a per-slot cap, so the fact went into prose and the
   writer counted by eye.

And `LengthUnit 'chars'` had been reserved since the type was written, spent by no
Format and handled by no readout.

## The decisions

### 1. One cap shape, in core, and one counter

`LengthCap` lives in `packages/core/src/types.ts` with the rest of the shared
vocabulary; the counting and the sentences live in `packages/core/src/caps.ts`. Three
things use it and they are the same shape, which is ADR 0046's rule (one pattern, one
implementation) applied to a fact rather than to a control:

- `Format.hardCap` — the whole document's cap. `value` became `max`, because three
  names for one number is how the studio ended up counting in three places.
- `SectionSlot.cap` — **new**, one slot's cap. Not to be confused with the `max` beside
  it, which counts SECTIONS: `max: 1` is "one hook post" and `cap.max: 280` is "that
  post may be 280 characters". Both are true of the same slot, and until now only one
  could be said.
- `PackagingFieldRule` — now literally `LengthCap`. The field names did not move
  (`max`, `limitSource`), so every existing reader is untouched.

`packagingCount` and `PackagingCount` are gone; `capCount(text, cap)` and `CapCount`
replace them. The counter was never packaging-specific and the studio was two steps from
having three copies of it.

### 2. A character is a grapheme cluster, and the count says so

Unchanged from ADR 0024 §3 and now stated as a sentence the writer can read: "counted
the way you read them: a letter carrying a diacritic is one character, and so is an
emoji." Proven in `caps.test.ts` — a flag emoji is 1 (four UTF-16 units), an Arabic
letter with a fatha is 1 (two UTF-16 units), a ZWJ family emoji is 1.

This is not merely the honest choice. `newsletter-and-thread-tools.md` records that
Bluesky and Threads count grapheme clusters in exactly these terms — "what you see is
what's counted" — so it is also the shipped convention of the destinations that publish
one. Where a destination publishes its own method, the studio counts by it: UTF-8 bytes
(YouTube's description), UTF-16 units (TikTok) and X's weights, `countedIn: 'x'`, where an
emoji is two and a link is 23 (`xCount.ts`, a port of X's own library with X's published
cases as its tests; ADR 0258). X's table of domains makes that count large, so it is fetched
on demand and there is no sentence until it is here.

### 3. A field carries EVERY cap its destination publishes, and the readout binds on the tightest

`LengthCap.alsoCapped` holds the second one. YouTube's description is 5,000 **characters**
on the Help page and 5,000 **bytes** in the Data API — ADR 0024 wrote that down on
2026-08-16 and nothing was built on it. In English the two walls are the same wall. In
Arabic a letter is two UTF-8 bytes, so the byte wall arrives at about 2,500 characters.

The old panel showed the byte count as a footnote while the counter beside it counted
characters, which means the sentence a writer read was true for English and wrong by half
for Arabic. Now `capCounts` reads the text against every declared cap (segmenting and
encoding once), `bindingCount` picks the one with the least room, and the sentence is
about that one. Both running numbers stay on screen whenever a field has two, because
the writer cannot see how many bytes their own Arabic is.

**This is the unit's answer to "does it augment the user".** It is a correctness fix
for the studio's Arabic half, dressed as a feature.

### 4. The soft limit and the hard cap are different facts, and so is the posture

Three distinct things, kept apart the way `packagingProfiles.ts` has always kept the
first two apart:

| Fact | Field | What the writer sees |
|---|---|---|
| The **cap** — enforced by the destination | `max` + `limitSource` | the count down to it, and whose it is |
| The **estimate** — how much typically SHOWS | `visibleEstimate` + `estimateSource` | a labelled estimate, never coloured as an error |
| The **posture** — what happens past the cap | `posture` + `postureSource` | one sentence, or nothing at all |

Going over is never a refused keystroke and never a truncation the writer did not ask
for: the page stays editable (ADR 0003) and the SENTENCE changes — "6 characters too
many" rather than a red "42". That is USWDS's own correction to GOV.UK's component, and
it is the only version a screen-magnifier user can read (WCAG 1.4.1).

**YouTube declares no posture.** Google's pages could not be fetched from a session on
2026-09-04; the search tool offered a plausible chain (a `titleLengthExceeded` API error
implying refusal) and it was refused as a source, because it paraphrases a page nobody
read, about an API rather than the form the writer uses.
`research/destination-caps-and-counting.md` §4 lists the exact pages a session with
working egress should fetch to close it.

**X declares one**, and it is the only one shipped: across X, Threads, Bluesky and
Mastodon alike, "every POST is a hard, platform-enforced, PER-UNIT limit", validated
before publishing rather than trimmed afterwards (`newsletter-and-thread-tools.md`,
2026-08-28).

### 5. Every cap in shipped data is cited, and a guard says so

`apps/studio/src/app/publishedCaps.test.ts` walks every `LengthCap` the packs ship —
profile fields, their `alsoCapped` siblings, `Format.hardCap`, every `SectionSlot.cap` —
and fails when one carries no `limitSource`, when a stated `posture` carries no
`postureSource`, or when a `visibleEstimate` is not labelled as an estimate.

Stated limit, as ADR 0046 requires: the guard proves a citation EXISTS and is a full
sentence, not that it is true. Only a person reading the source beside the shipped
number can prove that. What it makes impossible is the silent case — a maximum shown to
a writer with nothing anywhere saying whose it is, which is exactly how both dead
spellings above came to be dead.

### 6. What lit up, and what a Format declares to get a counted slot

**A counted slot is a declaration, not a component.** A Format gets one by putting a
`cap` on a `SectionSlot`; a destination profile gets one by giving a field a `max` and a
`limitSource`. Both are pack DATA, so a second project type carries only what it
declares (ADR 0002 and the feature-availability rule), and no component changes.

Live on `main` with this unit:

- **YouTube's title, description and tags** carry their published caps with the source
  printed under the field, and the description counts both ways it is published.
- **A Thread's three post slots** carry X's 280 with its posture, counted in the
  Inspector's Length row. The number came out of the hint, where nothing counted it.
- **The packet's index** states each packaging file's cap beside the file, so the person
  about to paste those words into the destination reads what they have to fit. The
  number goes through the localizable chrome; the source SENTENCE deliberately does not,
  because it is English prose owned by the destination profile and an Arabic packet must
  not carry an English paragraph. The writer meets the source at the field, in the
  studio.
- **`LengthUnit 'chars'`** is handled by the ticker (`documentCharacterCount` feeds it),
  so the first Format whose sections are a destination's capped slots gets its readout
  without a code change.

Deliberately NOT lit up: **`Format.hardCap` still shows nowhere.** The only one on record
is the Short's 45 seconds, and it is this studio's own working target rather than a
published limit — it now says so in the data, which is the honest half of the fix. The
first Format to declare a hard cap with a real published source is the one that turns
the readout on. Showing an invented wall to make a seam look wired would be the exact
thing §4 refuses.

## What this does not do

- It does not create a slot Format. Pain 5's "fifteen headlines at thirty characters" is
  the ad set's, and the ad set belongs to the Campaign's spec, not here. What this unit
  guarantees is that when that Format is written, it declares data and nothing else.
- It does not count a pinned comment. No publishable maximum for a YouTube comment was
  found; the shipped code has said so in a comment since ADR 0024 and still does.
- It does not cap thumbnail text. A thumbnail is an uploaded image, not a parsed text
  field, and the 3–5 words already ship labelled as practitioner convention.
- It does not add a posture to YouTube, colour an over-limit field, or truncate anything.

## Verification

Full gate green: `pnpm -r typecheck`, `pnpm --filter @katib/core test` (1,324 passing,
14 new in `caps.test.ts`), `pnpm --filter @katib/studio test` (2,415 passing, 13 new
across `publishedCaps.test.ts` and `PackagingView.test.tsx`), lint, build, size,
`studio:feature-register`, `git diff --check`.

The behaviour proven by test rather than asserted here: an Arabic description of 2,600
letters reports "200 UTF-8 bytes too many" and shows "2,600 characters · 5,200 UTF-8
bytes"; the same field in English at 4,990 characters reports "10 characters left of
5,000"; a 106-character title reports "6 characters too many — YouTube's limit is 100";
and the counter stays quiet below 75% of whichever cap binds.
