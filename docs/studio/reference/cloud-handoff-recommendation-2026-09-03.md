# The cloud hand-off to the editor — the recommendation

_2026-09-17: ADR 0234 adopted this design, unchanged, as roadmap row `road-0b`, the first link in working together; §8's placement and §9's "no ADR yet" are answered there, and the wider path is [`working-together-recommendation-2026-09-17.md`](working-together-recommendation-2026-09-17.md)._

_Written 2026-09-03 for OPEN-QUESTIONS §A21, which asked two questions and had no answer on
disk: where this sits in the road, and whether unifying the persistence stores is its first
unit. This page answers both, names the architecture at the level of components, data flow and
cost, and says exactly which written line an ADR would have to move. It is a recommendation, not
a decision; the owner rules._

**Research this is built on, all landed in the same commit:**
[`research/handing-work-to-a-second-person.md`](../research/handing-work-to-a-second-person.md) ·
[`research/local-first-and-the-second-person.md`](../research/local-first-and-the-second-person.md) ·
[`research/holding-someone-elses-unpublished-work.md`](../research/holding-someone-elses-unpublished-work.md).
Prior work extended here rather than redone:
[`reference/deployment-and-potential-assessment-2026-08-23.md`](deployment-and-potential-assessment-2026-08-23.md) §14
and its research folder's §2d.

---

## 1. What §14 already settled, and what this pass adds or contradicts

§14 of the 2026-08-23 assessment named this as "the first server feature: hand-off by link, and
project backup". Five of its claims, measured against the research and the code.

| §14 said | Verdict | Why |
|---|---|---|
| The editor opens a **read-only page by link** instead of a zip | **Confirmed, and cheaper than it looks** | `editorHandoffHtml` (`packages/core/src/deliverableExports.ts:894`) already emits one self-contained file: doctype, inline `<style>`, no `<script>`, no `<link>`, no external asset. Serving it by URL needs no rendering server and no client app. |
| The editor's notes **come back onto the sections they are about** — a return channel, not sync | **Confirmed, and the mechanism already exists** | `DurableTextRange` is `{id, start, end, quote, prefix, suffix, state}` with a 32-character context — structurally the W3C `TextPositionSelector` + `TextQuoteSelector`, the same context width Hypothesis uses. `restoreRangeComments` and `matcher.ts` (with its never-silent `lost` list) are the re-attachment. |
| Upload **the packet or the `.ktb`** | **Contradicted, on the `.ktb` half** | The `.ktb` is the editable project. Sending it is shape 3 of the local-first taxonomy — the app holding a copy of the writer's source somewhere the writer did not put it — and that is the only shape that engages the "stays on the writer's own machine" line. The rendered page is shape 2 and does not. **Send the rendering. Never the `.ktb`.** |
| Hand-off by link **and project backup**, as one 3–6 week feature | **Contradicted: these are two features with two postures** | The link hand-off needs no owner ruling on the local-first line. Off-device backup does, because it is shape 3. §14 bundled them and so made the cheap half look as expensive as the costly half. |
| The **nine persistence stores** should go behind one port **before any server exists** | **Contradicted as a prerequisite for this feature** | There are now fifteen non-test modules in `apps/studio/src/shared/persistence/`, not nine. The link hand-off touches none of them: it writes derived bytes outward and reads comments back through the document model. Unifying fifteen modules first is a large refactor with no user-visible result. It **is** the right first unit for *project backup*, which is the other half §14 bundled. |
| Cost **$0–150/month at 1k–10k users**, from a survey of Supabase, Neon and Liveblocks | **Superseded for this feature** | That survey priced a sync backend. On Cloudflare, already this project's deploy target, this feature's every metered line falls inside the free allowances (§5). |

**And one thing §14 did not have: the size.** Measured 2026-09-03 by running the real serializers
against a twelve-section document of varied prose — a throwaway probe, deleted after measuring:

| Artifact | Bytes | Per word |
|---|---|---|
| `editor-handoff.html`, 12 sections, 9,588 words | **142,014** (≈139 KB) | ≈14.8 B/word |
| `.ktb` bundle of the same document | **70,983** (≈69 KB) | ≈7.4 B/word |

A 3,000-word script — a typical twenty-minute episode at the studio's own speaking pace —
therefore hands off as a page of roughly **44 KB**. The assessment's cost sketch assumed
megabytes. This is kilobytes, and it changes the arithmetic by about seventy times.

## 2. The recommendation, in one paragraph

**Hand off by link is a second destination on the Hand off page, not a replacement for the
packet.** The writer picks a recipient pack that already exists in pack data, and instead of
downloading a zip, gets a link. What leaves the machine is the rendering the studio already
builds — never the project. The link belongs to one named recipient, expires by default, can be
revoked at once, and says its own expiry on the page so the recipient is never the last to know.
The recipient reads without an account and without JavaScript; if they comment, they type a
name, which the page labels as typed rather than dressing as verified. Each comment travels as
the studio's own `RangeAnchor` shape, so it comes home through `restoreRangeComments` and the
existing matcher, and anything that cannot be re-anchored appears as a loud orphan rather than a
silent mis-attachment. It runs on Cloudflare, where the whole feature costs the **$5/month
Workers Paid floor** and nothing else at this scale.

## 3. What this costs the written record

**Nothing in the Charter.** `docs/studio/product/CHARTER.md` is 34 lines and contains no
local-first line at all — checked at HEAD `990970d` against local, machine, device, cloud,
server, offline, privacy and account. Its only storage-adjacent sentence is the "bridge from
writing to production" bet.

**The line actually at stake is `NOW.md` §1's** *"The work stays on the writer's own machine."*
That is owner-authored destination text whose own header says a session never edits it. **So this
is not an ADR-able line. It is an owner ruling, and an ADR can only record it afterwards.**

**On the recommended design, the ruling is not needed at all.** Local-first's own founding
definition names *"Seamless collaboration with your colleagues"* as ideal 4 of 7 and phrases
ideal 3 as *"The network is **optional**"* — optional, not absent (Ink & Switch, April 2019). And
what leaves the machine here is a rendering the writer explicitly pushes, which is the same event
as attaching the zip to an email — the thing the studio already asks the writer to do by hand.
The writer's project, versions, takes, cuts and materials never leave.

**The ruling becomes necessary the moment the feature moves to shape 3** — the studio holding the
editable project off-device, which is what off-device backup and sync are. That is a separate
decision on a separate schedule, and this page recommends not taking it now.

**A second commitment does move, and it should be stated rather than discovered later:** once the
studio holds a link, the studio is reachable, and it acquires the duties in
[`holding-someone-elses-unpublished-work.md`](../research/holding-someone-elses-unpublished-work.md).
The tightest clock that applies is the GDPR's 72 hours, not the UAE's — the UAE federal PDPL
states no numeric clock — and GDPR Art. 3(2)(a) reaches the product *"irrespective of whether a
payment of the data subject is required"*, so a free tier counts.

## 4. The architecture

### 4.1 Components

1. **The writer's side, in the app.** The existing Hand off page (`PublishView.tsx`) gains a
   second destination beside Download. Nothing about the document model changes. The bytes are
   the ones the page already builds for the chosen `turnoverPreset`.
2. **Availability is pack data, per project type.** The link destination is declared on the
   publish recipe beside `turnoverPresets` (`packages/packs/src/publishRecipes.ts:348`), so a
   project type that should not hand off by link simply does not declare it. This satisfies the
   feature-availability rule without a special case: the per-recipient packs are already data,
   and the link is a way of delivering one.
3. **The store.** R2, a **non-public** bucket behind a custom domain, with a Worker as the only
   reader. Cloudflare's own docs rule out the shortcuts: a public bucket is world-readable with
   unguessability as its only protection, and the `r2.dev` development URL *"is rate-limited and
   should only be used for development purposes"* and cannot carry Cache, WAF custom rules or Bot
   Management at all.
4. **The gate.** A Worker-issued token in the path, checked on every request against a row in
   **D1** (or a Durable Object): `{id, objectKey, recipientLabel, createdAt, expiresAt, revokedAt,
   passphraseHash, permissions{comment, download}, openCount, lastOpenedAt}`.
   **Not KV.** KV is eventually consistent — Cloudflare documents propagation of up to sixty
   seconds or more — so a revoke written to KV is not a revoke.
5. **The reader's page.** The existing static HTML, served as-is, plus one small script that adds
   the comment affordances. **The document must read correctly with the script blocked**: today's
   page is inert, and that property is worth keeping deliberately rather than losing by
   accident.
6. **The return channel.** A comment posts `{sectionId, quote, prefix, suffix, start, end, body,
   authorName, authorDir}` — which is `RangeAnchor` plus the author fields. The studio pulls
   them, `restoreRangeComments` puts them on the document, and `matcher.ts` re-anchors. Every id
   the matcher returns in `lost` becomes a visible orphan the writer must place or dismiss.

### 4.2 The three link mechanisms on this platform, and why only one works

| Mechanism | Time-limited | Revocable before expiry | Knows who opened it | No account needed |
|---|---|---|---|---|
| Presigned R2 URL | yes, **1 s to 7 days hard maximum** | **no** — only by deleting the object or rotating the signing key, which kills every URL that key signed | no | yes |
| **Worker-issued token over D1/DO state** | **any duration** | **yes, immediately** | **yes** | **yes** |
| Cloudflare Access policy | by session duration | yes, by editing the policy | yes, by **verified** email | yes — One-time PIN needs no account, but the policy must name the address or domain |
| Public bucket | no | only by deleting the object | no | yes |

Only the Worker-issued token has all four properties at once. Access gives a *stronger*
guarantee — a verified identity rather than mere link possession — but cannot express "anyone
with this link" and cannot be handed to an unknown recipient. **The right reading is that Access
is the upgrade path for a writer who needs it, not the default**: its One-time PIN sends a code
that *"expires 10 minutes after the initial request"*, is *"single-use"*, and is only sent *"if
the user is allowed by an Access policy"* — with Cloudflare's own warning that an Allow policy
whose only rule is One-time PIN means *"anyone will be able to access your application"*.

### 4.3 Data flow

```
writer presses Hand off ▸ Link
  → the app builds the chosen pack's bytes (unchanged code)
  → PUT to a Worker, which writes the object to R2 and one row to D1
  → the app shows the link, its recipient label, and its expiry

recipient opens the link
  → Worker reads the D1 row: expired? revoked? passphrase? → 404 or serve
  → the static page is served; it renders with no JavaScript
  → the comment layer loads and offers "add a note"

recipient adds a note
  → the page captures {sectionId, quote, prefix, suffix, start, end}
  → POST to the Worker → one D1 row, tied to the link id

writer presses "Get the notes"
  → the app pulls the rows
  → restoreRangeComments + matcher.ts re-anchor them
  → anything in `lost` is shown as an orphan, never silently re-pointed
```

Nothing in that flow reads or writes the fifteen local persistence stores. That is the evidence
for §1's ruling that unifying them is not this feature's first unit.

## 5. What it costs

All unit prices from Cloudflare's own pricing pages, checked 2026-09-03. Assumptions are stated
so the sum can be re-run: 1,000 hand-offs a month, **44 KB each** (§1's measured figure), each
opened ten times, each collecting five comments, each kept a full month.

| Line | Quantity | Rate | Cost |
|---|---|---|---|
| R2 storage | 1,000 × 44 KB = **0.044 GB-month** | $0.015 / GB-month | $0.0007 |
| R2 Class A (uploads) | 1,000 | $4.50 / million | $0.0045 |
| R2 Class B (opens) | 10,000 | $0.36 / million | $0.0036 |
| R2 egress | 10,000 × 44 KB = 0.44 GB | **free** | $0.00 |
| Worker requests | ~20,000 | 10M/month included | $0.00 |
| Worker CPU | ~100,000 CPU-ms | 30M CPU-ms/month included | $0.00 |
| D1 rows written | ~8,000 | 50M/month included | $0.00 |
| D1 rows read | generously, 10M | 25 **billion**/month included | $0.00 |

Every quantity sits inside the free allowances (R2 free tier: 10 GB-month, 1M Class A, 10M Class
B). **The entire cost of the feature is the $5/month Workers Paid floor**, which is also what buys
the CPU headroom — 30 million CPU-ms a month instead of the free plan's 10 ms per invocation.

At **ten times** this volume the sum is still under a dollar above the floor. The zero-egress
property is what makes that true: on a vendor billing egress at, say, $0.09/GB, downloads alone
would scale linearly with readers.

**One caveat stated honestly.** If Durable Objects are used instead of D1 for per-link state,
Duration bills wall-clock time an object is active rather than requests, and that is the one line
that could plausibly leave the included 400,000 GB-s. The exact billing basis was **not confirmed**
in the research pass. D1 has no such line, which is a reason to prefer it here.

## 6. The controls, and why each one is in the first build rather than a later tier

The research is unusually clear that these are not premium features. They are the repair for
defects the primitive has.

- **Expiry by default, shown on the page.** A link handed to a client is a promise with a shelf
  life the maker controls and the recipient cannot see; every product that shipped link-sharing
  eventually shipped extension and revocation. **Printing the expiry on the recipient's own page
  is the part nobody does**, and it is cheap.
- **One link per named recipient.** The trade's actual control for unreleased work is
  per-recipient traceability, not link secrecy — because the documented leaks came from the
  people who were legitimately sent the work. Croogloo watermarks with the *"Recipient's Name"*
  for exactly this reason.
- **Revoke, immediately.** Which is why the state is in D1 and not KV (§4.1).
- **Download as a separate permission from view.** Final Draft and Frame.io both treat "you may
  read this" and "you may keep a copy of this" as two permissions. So should this.
- **The recipient is never billed and never counted.** Filestage's pricing page states the rule
  flatly — unlimited reviewers on every plan including the free one, and *"They don't need to make
  an account to give feedback"*. Obsidian's opposite answer (*"All collaborators must have an
  active Sync subscription"*) is commercially fatal for a tool whose whole point is handing work
  to people who will never buy it.
- **A typed name is labelled as typed.** Every product surveyed at this rung prints an unverified
  self-assertion with no caveat. ADR 0004 already forbids that here: a plainly labelled value,
  never a guess.
- **The packet's outbound links are the leak channel.** Dropbox's own 2014 write-up is the case:
  a link inside a shared document sends the sharing URL to a third party in the `Referer` header.
  A hand-off page full of Materials URLs is the worst case, and the mitigation —
  `rel="noreferrer"` on every outbound link in the rendered page — costs one attribute.

## 7. The units, in order

1. **The link destination.** Pack data declares it; the Hand off page offers it beside Download;
   the app uploads the chosen pack's bytes and shows the link, its recipient label and its
   expiry. Nothing is revocable yet and nothing comes back.
2. **The gate.** Worker plus R2 plus the D1 link record: expiry, revoke, passphrase, per-recipient
   label, open count. The page still serves with no JavaScript.
3. **The notes come back.** The comment layer on the recipient's page; the anchor captured in the
   studio's own `RangeAnchor` shape; the pull into the studio through `restoreRangeComments`; the
   loud orphan for everything `matcher.ts` returns in `lost`.
4. **The honest surface.** The recipient's page states its own expiry and who it was sent to. The
   studio shows every live link and its state. Each comment carries its author's declared
   direction rather than re-inferring it, because `dir="auto"` resolves on the first strong
   character and a note opening with a Latin name and continuing in Arabic reads wrongly.
5. **The duties.** A privacy policy whose contents answer GDPR Art. 13; a DPA with Cloudflare
   (Art. 28(3) sets what it must contain); a breach runbook built to the 72-hour clock, including
   the Art. 33(5) duty to log breaches that are *not* reported; deletion on expiry, which the
   product needs anyway; and the licensing-jurisdiction question, because UAE PDPL Art. 2(2)
   carves out free zones with their own law, so where the company sits decides which regime
   applies.

**One fix that is worth doing whether or not any of this is built.** The hand-off page sets
`lang` once on `<html>` and `dir="auto"` at fifteen field sites, so it satisfies WCAG 2.2 SC
3.1.1 Language of Page and **fails SC 3.1.2 Language of Parts (Level AA)** on a bilingual
document: a screen reader announces the Arabic in an English voice. That page already goes to
people outside the studio.

## 8. Where it sits in the road, and what it is not

**Recommended placement: after row 0 (the first copywriting project type) and before row 1
(Newsletter).** Two reasons, and the first is the stronger.

1. **By then two project types exist, which is exactly what proves the link hand-off is per-type
   data rather than video-shaped.** Building it while only the video type exists would produce
   the hardcoding the feature-availability rule exists to prevent. Building it after the whole
   road would mean five types shipped with no way to hand any of them to a second person except a
   zip.
2. It is the first thing that makes the studio useful to a **team**, and the assessment already
   named the zip-by-email hand-off as the biggest usability hole in a local-only tool.

**What it is not, stated so the scope cannot drift.**

- **Not sync.** No account holds the writer's project. No second device.
- **Not backup.** Off-device backup is shape 3, needs the owner's ruling on `NOW.md` §1, and its
  first unit genuinely is the persistence-store unification §14 called for — for that feature, not
  this one.
- **Not co-editing.** The recipient comments; they never edit. That is the shape Final Draft and
  Frame.io converged on independently, and it is the shape a script hand-off wants.
- **Not a new writer-facing noun.** The word is already "Hand off" (ADR 0027). If a new noun turns
  out to be needed for the link itself, it takes a `vocabulary.test.ts` row first (ADR 0039), and
  the surface takes a `Precedent:` line citing one of the entries this page is built on (ADR 0046
  addendum).

## 9. No ADR yet, and why

CLAUDE.md's rule is not to add planning records before the existing record has been checked
against working software (ADR 0006). Nothing here is built, the decision is the owner's, and the
line it touches is owner-authored text a session may not edit. **The ADR is what the owner's
ruling produces, and it lands with unit 1.** Recording an accepted decision now would be a
planning record standing in for a ruling that has not happened.
