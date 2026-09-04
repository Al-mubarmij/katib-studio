# ADR 0184 — The brand is the studio, in both scripts: the identity rule and the Arabic mark

**Status:** Accepted, 2026-09-04. **Amends** the name line of `product/CHARTER.md`.
**The public twin of** ADR 0155, which fixed the same error inside the studio's own
records. **Reads** ADR 0150 §4 and ADR 0152, which already settled the Arabic mark, and
does not change either.

**Authority:** the owner's correction of 2026-08-29, written as
[`../360/_archive/person-first-2026-09-01/04-BRAND.md`](../360/_archive/person-first-2026-09-01/04-BRAND.md)
§1 and §2 and marked **"Stands, already product-led"** by
[`../360/12-CARRIED-FORWARD.md`](../360/12-CARRIED-FORWARD.md).

**Companions:** ADR 0181 (the ledger), ADR 0183 (the equality law this brand rule is the
visual half of).

**Numbering.** 0184. `git ls-tree` over every remote ref immediately before committing and
again before pushing showed 0150–0180 and 0182 claimed; 0181 was the only gap and this
unit's first ADR took it, so 0183 and 0184 sit above the high-water mark. The gap at 0182
belongs to a branch in flight.

## The identity rule

Quoted whole, with the source's emphasis:

> **The identity rule (owner correction, 2026-08-29 — binding on every brand surface):**
> Katib Studio is a **general, multi-format writing studio** (the Charter's own words). The
> YouTube video is the *first shipped project type* — always presented as proof of the
> studio's model, never as its category. Calling the product a script-writing or video app
> is the marketing twin of the hardcoding mistake the product's own rules forbid: the first
> type baked into the shared identity. Any copy, bio, deck, or post that categorizes the
> product checks itself against this line.

The ledger states the same ruling at D2, and states how forcefully:

> **D2 — First public audience: RULED (owner, 2026-08-29, forcefully).** The product is
> NEVER positioned as a script/video-writing app — that framing was called a fatal error.

**This is not a new decision, and that is the point.** ADR 0155 ran the sweep inside the
repository on 2026-09-03 and found the framing in five places, including the first sentence
a writer reads in Help — *"Katib Studio is a writing studio for video scripts"* — and
including `CLAUDE.md` itself. What ADR 0155 did not carry is that the ruling came from
outside the repository, four days earlier, and binds the surfaces outside it too: bios,
posts, decks, the site's copy, an app-store listing if there is ever one. ADR 0155 says
plainly that its own hold is written, not executable:

> Written, not executable. No guard detects a sentence that calls the studio a video tool

So the rule is stated here for the public half, where no guard reaches at all, and the two
ADRs together say the same thing on both sides of the repository wall.

## The Arabic mark

Also quoted whole:

> **RULED (owner, 2026-08-29): the Arabic mark is استديو الكاتب** — "the writer's studio,"
> definite, spelled استديو; a form the drafted candidates didn't have, which is exactly why
> the native writer decides names.

This ruling is already in the records — ADR 0150 §4 records it settling D5, and ADR 0152's
context confirms it — and it is already shipped, in the app's small-screen wall
(`apps/studio/src/app/SmallScreenGate.tsx:71`), the About window
(`apps/studio/src/pages/about/AboutWindow.tsx:48`), the site's own strings
(`apps/web/src/i18n/ui.ts:42`) and the identity package
(`brand/identity/standards/KATIB-VISUAL-IDENTITY.md`).

What it is not in is the Charter, which names the product and until now gave only the
etymology.

## The decision

**The identity rule binds every public surface.** Any copy, bio, deck, post, listing or
page that names what Katib Studio *is* says a general, multi-format writing studio. The
YouTube video type appears as the first shipped project type and as proof of the model,
never as the category. This is the same rule as ADR 0155's, for the surfaces ADR 0155 does
not reach.

**The Charter carries the Arabic mark.** Old and new, in full:

> **Was:** **Katib Studio** (كاتب, "writer"; ADR 0009) — a **general, multi-format creative
> writing studio** that takes a piece from raw material to finished across formats…

> **Now:** **Katib Studio** — in Arabic **استديو الكاتب**, "the writer's studio" (كاتب,
> "writer"; ADR 0009, ADR 0150, ADR 0184) — a **general, multi-format creative writing
> studio** that takes a piece from raw material to finished across formats…

The two paragraphs below it, set by ADR 0155, are untouched.

**Two brand decisions stay where they are, deferred.** The Arabic display face is D6, which
ADR 0181 records as deferred to the Arabic build. The bilingual wordmark set the brand
document specifies — Arabic and Latin wordmarks drawn with equal craft, the lockup, the
favicon family, per-language OG templates — is delivered as far as ADR 0152 took it and no
further; nothing here schedules the rest.

## The three questions

**Does it augment the writer?** Yes, at the point a writer first meets the studio. A writer
who works in newsletters, threads or articles and reads "a video scripting app" concludes
the tool is not for them, and never opens it. That is the concrete harm the owner called a
fatal error, and it is the same harm ADR 0155 measured inside the product. The Arabic mark
does the same for an Arabic reader: a studio whose Arabic name is absent from its own north
star is a studio that treats Arabic as a rendering.

**Does it follow the studio's soul and purpose?** Yes, twice. The Charter's first sentence
already says general and multi-format, so this rule enforces the Charter rather than adding
to it. And the equality law (ADR 0183) requires one identity in two scripts with equal
craft, which is exactly what a Charter carrying only the Latin mark fails.

**Is it verified and grounded?** Yes. The ruling is quoted from the owner's own document
with its date; the mark's presence in shipped code is four `file:line` citations checked at
HEAD; ADR 0155's finding and its own stated limit are quoted from the ADR.

## Consequences

- `product/CHARTER.md`'s name line changes, by this ADR, per the Charter's own rule.
- A unit writing a public string — a site page, a bio, a launch post, a listing — has one
  place to check the category question, and one form for the Arabic name.
- Nothing in `brand/identity/` changes. The package is release 1.2 as the owner delivered
  it, and ADR 0152's rule that the studio app is the source of truth for colour and type
  still stands over it.

## Stated limits

- **Written, not executable, on both halves.** ADR 0155 already says no guard detects a
  sentence that miscategorises the studio, and no guard at all can read a bio on a platform
  this repository does not own. The vocabulary table (ADR 0039) holds writer-facing nouns,
  not marketing claims, and widening it to police prose would make it a thing nobody could
  keep true.
- **The Arabic mark is settled; the Arabic wordmark is not.** The name form is ruled and
  shipped. Drawing the Arabic wordmark with the same craft as the Latin one is brand work
  the owner has not commissioned, and this ADR does not schedule it.
- **The identity rule governs how the studio is described, never how a writer describes
  their own work.** A writer whose project is a video script is writing a video script.
