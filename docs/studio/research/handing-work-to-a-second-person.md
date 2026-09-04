# Handing finished work to a second person who does not use the tool

**Provenance:** Claude Opus 5 · subagent · 2026-09-03

**Index summary (moved from `INDEX.md` 2026-09-04, ADR 0154's one-line-per-entry rule; text unchanged):** **Six structurally different mechanisms, not one** (review link · free seat · reduced role · publication · tracked send · round-trip file), and mechanisms 1 and 6 are opposite answers both correct in their own trade. The wall is at WRITING, not reading; the recipient is never billed and never counted (Filestage: *"They don't need to make an account to give feedback"*, unlimited on every plan); the review trade converged independently on comment-not-edit with download as a separate permission (Final Draft's Editor/Reviewer, Frame.io's Comment/Download/Passphrase/Expiration date). **Anchoring has a published standard that anchors to WORDS, not offsets** — W3C Web Annotation Data Model's `TextQuoteSelector` (REC, 2017-02-23), Hypothesis' three selectors and four ordered strategies with a 32-character context, and the named failure (an **orphan**, shown not hidden) — and this studio's `DurableTextRange` already implements it, more strictly. Plus: published ≠ findable; account-less attribution is an unverified self-assertion printed without a caveat; a comment thread is user-generated text of unknown direction, so its bidi literature is in chat, not review tools; and of the eight duties a read-only page owes its reader, exactly two are enforceable. Checked 2026-09-03

**Index summary:** a DISCOVERY pass on how real products let a writer give finished work to
an editor, client, reviewer or translator. Six structurally different mechanisms exist, not
one; the wall is at WRITING, not at reading; the recipient is never billed and never counted
(Filestage, on its own pricing page: *"They don't need to make an account to give feedback"*);
comment anchoring has a published W3C standard that anchors to WORDS, not offsets, and this
studio already implements it; local-first's own founding definition names collaboration as
ideal 4 of 7, so a hand-off does not contradict the local-first promise — end-to-end
encryption is what it contradicts; and the failure modes of link-sharing are a small, closed,
well-documented set. Checked 2026-09-03.

_Method note, stated because it bounds every claim below. This pass read `INDEX.md` in full
first: four existing entries touch this territory and are cited rather than re-bought (§0).
Five research subagents then ran in parallel on separate questions, each writing to disk as
findings landed; the main session fetched primary pages for all of them, because subagent
page-fetching was blocked for most of the pass and the shell's egress proxy refuses direct
requests. Two consequences are visible in the text and are not hidden: several claims are
marked **not confirmed this pass**, and a number of located-but-untranscribed sources are
named in §9 so the next session can finish them rather than re-find them. Nothing is asserted
from training memory. Where a first assumption turned out wrong on verification, the
correction is kept visible (§8) rather than silently fixed._

## 0. What the corpus already covers (read first, per the research-first rule)

- [`film-post-production-turnover-packages.md`](film-post-production-turnover-packages.md)
  (2026-08-23) — each downstream department gets a differently-scoped SLICE of the same cut,
  never a new file type per department. That is the *contents* question; this entry is the
  *delivery* question.
- [`handoff-packet-naming-conventions.md`](handoff-packet-naming-conventions.md) (2026-08-23) —
  how the packet's folders and files are named, with Frame.io's own file-naming guide as the
  closest precedent.
- [`comment-review-surfaces-and-add-flow.md`](comment-review-surfaces-and-add-flow.md)
  (2026-08-27) — the studio's own in-app Comments card against Google Docs and Word. That is
  comments made by the WRITER; this entry is comments made by somebody who is not a user.
- [`local-first-data-safety.md`](local-first-data-safety.md) (2026-08-25) — persistence,
  eviction, backup. It establishes what "the work stays on the machine" costs to keep true.
- [`rtl-and-localization.md`](rtl-and-localization.md) — the UI mirrors with the display
  language, never with the content's direction. §7 below extends it to the comment grain.

## 1. Six mechanisms, not one

The hand-off to a non-user is not a single pattern. Mapping every product checked this pass,
it is six structurally different mechanisms with different walls, different return channels
and different failure modes. Naming them is the most useful thing this pass produces.

| # | Mechanism | The recipient's position | What comes back | Verified examples |
|---|---|---|---|---|
| 1 | **The review link** — a hosted page built for the outsider | opens a URL, no account; names themselves only when they write | comments anchored into the work | Frame.io Shares, Vimeo review links, Dropbox Replay, Pastel, Filestage |
| 2 | **The free seat** — a real account at zero price | signs in; identity durable; can be @-mentioned | durable comments they can edit later | Figma Viewer (*"Viewers don't require a paid license"*) |
| 3 | **The role on a link** — the same app, permissions dialled down | opens the app itself in a reduced mode | comments or suggestions inside the document | Google Docs Viewer / Commenter / Editor; Final Draft Editor / Reviewer |
| 4 | **The publication** — the app is stripped away | reads a plain page, no controls, often no identity | **nothing** | Google Publish to the web; Notion public pages; Obsidian Publish; Joplin publish link |
| 5 | **The tracked send** — a file behind a metered URL | may have to prove an email; watched while reading | telemetry, not opinion: who opened it, when | Croogloo distribution reports; DocSend |
| 6 | **The round-trip file** — a file leaves, is worked on in a *different* tool, and comes back | uses their own familiar tool | an edited FILE, merged by the sender's tool | memoQ bilingual export/import; Trados return package; Word track changes |

**Mechanisms 1 and 6 are opposite answers to the same problem and both are correct in their
own trade.** Video and design converged on 1. Translation, legal and book publishing converged
on 6. The deciding variable is not technology: it is whether the recipient owns a professional
tool for that medium. A producer has no "film tool", so they get a page. A reviser has Word,
so they get a file. (Confidence: high on each leg, moderate as a generalisation.)

**Mechanism 5 is the one nobody asks for and everybody meets.** It treats the hand-off as a
*distribution* problem rather than a *feedback* problem. Croogloo, the script-distribution
product used in film and television production, makes this first-class: *"From Basecamp,
select Track Distribution. On the left you will find the list of all distributions made by all
active users"*; Distribution Reports are emailed to the sender by default; *"Bounce
notifications will be sent independently of the tracking report, should any of your recipients
fail to receive the message"* ([support.croogloo.com](https://support.croogloo.com/en/articles/10911315-distribution),
checked 2026-09-03). Croogloo also watermarks per recipient, with the watermark configurable to
carry the *"Recipient's Name to reflect the individuals in the recipient's list"*
([support.croogloo.com](https://support.croogloo.com/en/articles/6273126-watermarking-for-distribution),
checked 2026-09-03).

**The baseline all of this competes against is an email with a list of timecodes, or a PDF with
a covering note.** Any hand-off feature is measured against a mailed file, not against Frame.io.

## 2. The wall is at writing, not at reading — and the recipient is never the metered unit

Reading is anonymous almost everywhere. The recipient's *first comment* is what costs a name
and an email, and that identity is usually session-only, so the outsider's comment is not
durably theirs to edit afterwards.

What is charged for is sender seats, storage, and **control over the link**: branding,
passphrase, expiry, watermark, version hiding.

The flattest statement of the rule found this pass is Filestage's own pricing page (Free $0 ·
Starter $199/month · Business $329/month · Enterprise custom): reviewers and collaborators are
*"unlimited"* on every plan including the free one, and *"They don't need to make an account to
give feedback"* — an email address serves notifications only, and a free reviewer account is
optional ([filestage.io/pricing](https://www.filestage.io/pricing/), checked 2026-09-03).

The opposite answer exists and is instructive. Obsidian's shared vaults require the recipient
to pay: *"All collaborators must have an active Sync subscription to access a shared vault"*,
with a 20-user cap and, verbatim, *"Fine-grained permissions are not supported yet. All
collaborators receive the same permissions as the vault owner"*
([obsidian.md/help/sync/collaborate](https://obsidian.md/help/sync/collaborate), checked
2026-09-03).

**For a tool whose point is handing work to people who will never buy it, the Obsidian answer
is commercially fatal and the Filestage answer is the one to study.** A colleague who lives in
the document is a seat; a producer who reads once and leaves nine notes never will be.

**The billing unit that fits is per destination, not per seat.** Obsidian prices its two
servers on two different units and refuses to bundle them: Sync at *"$4 USD/month"* yearly /
*"$5"* monthly **per user** (1 GB, 1 month version history) or *"$8"*/*"$10"* for Plus (10 GB,
12 months, upgradable to 100 GB); Publish at *"$8 USD/month billed annually, $10 USD/month
billed monthly"* **per site** ([obsidian.md/sync](https://obsidian.md/sync),
[obsidian.md/publish](https://obsidian.md/publish), both checked 2026-09-03). Per site — that
is, per destination — is the friendlier unit for one writer sending to many recipients.

**Nobody sells "sharing" as its own named product.** In every product surveyed it is a line
item inside a sync or hosting subscription priced by storage. That is worth knowing before
inventing a tier.

## 3. The permission shape the review trade converged on

Two products with nothing else in common land on the same shape, independently.

- **Final Draft** names it as a role. Editor: *"They can make changes to the document itself,
  they can download, save, and print the file."* Reviewer: *"They are able to view the file and
  it's contents, but not make any changes. They are able to create, edit, and view ScriptNotes,
  but cannot make edits to the file itself."* A recipient without a subscription gets the
  reduced role automatically: *"they will only be able to have 'Reviewer' permissions, meaning
  they can read your file and add ScriptNotes, but not make any edits or changes"*
  ([kb.finaldraft.com, roles](https://kb.finaldraft.com/hc/en-us/articles/46582420179988-What-is-the-difference-between-sharing-with-a-Collaborator-as-an-Editor-and-as-a-Reviewer);
  [kb.finaldraft.com, non-subscribers](https://kb.finaldraft.com/hc/en-us/articles/44711730109076-Can-I-share-a-document-with-someone-who-isn-t-subscribed-to-Final-Draft-Cloud-What-can-they-do-with-it),
  both checked 2026-09-03).
- **Frame.io** names it as a toggle set on a first-class object: *"Shares are how you create
  external links to send media to collaborators, clients, producers, stakeholders, and more for
  review"*, with per-share **Comment**, **Download**, **Passphrase**, **Expiration date** and
  **Show all versions** ([help.frame.io](https://help.frame.io/en/articles/9105232-shares-in-frame-io),
  checked 2026-09-03).

Two details in that convergence matter more than the convergence itself.

1. **"You may read this" and "you may keep a copy of this" are two different permissions.**
   Both products grant download separately from view.
2. **A share is a first-class OBJECT, not a copied URL.** Frame.io calls it a Share, Vimeo a
   review link, Croogloo a distribution. Each is created, named, listed, managed and revoked.
   Products that treat sharing as "copy the address bar" are the outliers.

**Neither the local-first products nor the review products ship both halves.** The local-first
products have the storage answer and no permission model (Obsidian, verbatim: *"Fine-grained
permissions are not supported yet"*). The review products have the permission model and are
wholly server-based. That the gap is real and not a survey artefact is corroborated by two
current, independent research efforts aimed at exactly it: Ink & Switch's **Keyhive** and
p2panda's access-control CRDT work (located 2026-09-03; not transcribed this pass).

## 4. Published and findable are two different states

Link-sharing defaults to unlisted, not indexed, and the mature products make the difference an
explicit control rather than a side effect.

- Google's third access level is stated as its own thing: *"Anyone can search on Google."*
- Notion ships a separate **"Search engine indexing"** toggle, described as making a site
  *"Discoverable on the web"*, with the honest caveat that *"Sites can take up to four weeks to
  be indexed and appear in search results"*
  ([notion.com/help](https://www.notion.com/help/public-pages-and-web-publishing), checked
  2026-09-03). Publishing itself is described as *"Anyone on the web can view it"*, and
  subpages publish by default — a real footgun worth transcribing. Notion's admin-level control
  is a prohibition rather than a toggle: *"Disable publishing sites, forms, and public links"*.

**The individual gets toggles; the organisation gets prohibitions.** Frame.io Enterprise has the
same shape with *"Require Secure Shares"* and *"Require Authorized Domain"*.

## 5. Anchoring: there is a published standard, it anchors to words, and failure has a name

This is the deepest finding of the pass, and the one with the most direct consequence for this
studio.

**The standard.** The W3C **Web Annotation Data Model** (W3C Recommendation, 23 February 2017,
[w3.org/TR/annotation-model](https://www.w3.org/TR/annotation-model/), checked 2026-09-03)
defines eight selectors: FragmentSelector, CssSelector, XPathSelector, TextQuoteSelector,
TextPositionSelector, DataPositionSelector, SvgSelector, RangeSelector. **TextQuoteSelector**
*"describes a range of text by copying it, and including some of the text immediately before (a
prefix) and after (a suffix) it to distinguish between multiple copies"*, with exactly one
`exact` property — *"A copy of the text which is being selected, after normalization"* — plus
`prefix` and `suffix`.

**The reference implementation.** Hypothesis stores *three* selectors per annotation —
RangeSelector (*"a pair (for start and end) of XPaths pointing to the DOM elements, and the
string offsets inside them"*), TextPositionSelector (*"a pair of string offsets"*), and
TextQuoteSelector (the exact text plus a **32-character** prefix and suffix) — and tries four
reattachment strategies in order: from the range selector, from the position selector,
context-first fuzzy matching (find prefix and suffix fuzzily, then verify the exact text
between them), and finally selector-only fuzzy matching on the exact text alone. The named
algorithms are Bitap plus Myer's diff, via google-diff-match-patch
([web.hypothes.is](https://web.hypothes.is/blog/fuzzy-anchoring/), checked 2026-09-03).

**The failure has a name and is shown, not hidden.** When all four strategies fail, Hypothesis
calls the annotation an **orphan** and displays it as one. It is not deleted and it is not
silently re-pointed at whatever matched best.

**The other honest answer is to sidestep re-anchoring entirely.** Dropbox Replay stamps each
comment with the version it was made against — the string **"V2"** in brackets, in place of a
timestamp, behind a Current/Previous selector. The comment is not re-anchored; it is dated to
a document state.

**And the CRDT answer, for completeness.** Yjs relative positions are *"fixated to an element in
the shared document and [are] not affected by remote changes"* and are *"guaranteed to always
point to the same location"*; the API is `Y.createRelativePositionFromTypeIndex`,
`Y.createAbsolutePositionFromRelativePosition`, `Y.encodeRelativePosition`,
`Y.decodeRelativePosition` ([docs.yjs.dev](https://docs.yjs.dev/api/relative-positions), checked
2026-09-03). This is the right mechanism when both parties edit the same live document, which is
not the case a hand-off describes.

**What this studio already has.** `packages/core/src/textRange.ts:42` defines
`DurableTextRange` as `{id, start, end, quote, prefix, suffix, state}` — structurally the
W3C `TextPositionSelector` plus `TextQuoteSelector`, with `TEXT_RANGE_CONTEXT = 32`, the same
context width Hypothesis uses. `packages/core/src/document.ts:277` builds `RangeComment` on it
(ADR 0019), `packages/core/src/matcher.ts` re-anchors block ids by exact match then Sørensen–Dice
character-bigram similarity at a 0.6 threshold and returns every unmatched id in `lost` under a
stated "NEVER SILENT" rule, and `packages/core/src/document.ts:1002` already exposes
`restoreRangeComments`. **The studio's re-attachment is stricter than Hypothesis': it refuses to
attach on a tie or with no contextual support and returns `state: 'detached'`, deliberately
lacking the context-free fuzzy strategy that is the one which silently attaches a comment to the
wrong sentence.** The conclusion for any future work is therefore the opposite of "build
anchoring": do not build a second anchoring model.

## 6. Identity without an account: an unverified self-assertion, printed without a caveat

Across the products checked, account-less attribution sits on a short ladder, and almost
everyone sits low on it.

| Rung | Mechanism | Who ships it |
|---|---|---|
| 1 | Nothing — the comment is anonymous | rare |
| 2 | A typed name | common |
| 3 | A typed name plus a typed email | Frame.io, Vimeo, Filestage, Articulate |
| 4 | An emailed one-time code, verified per device | Ziflow (sold as a security setting, not a default) |
| 5 | A named identity provider | Cloudflare Access and equivalents |
| 6 | A real account | the free-seat mechanism |

Frame.io's own wording for rung 3: *"If this is your first comment and you're not actively
signed into Frame.io, you will be prompted to enter your name and email address."* None of the
rung 2–3 products prints a caveat beside the resulting name.

**The sharpest single piece of evidence that the category has not decided what the name is for**
is Filestage contradicting itself across two of its own pages: its pricing page says the email
is *"only for notifications"*, while its help centre says it is *"for project collaborators to
know who left feedback"*.

Two adjacent findings bound this properly.

- **A link is a bearer credential.** The W3C TAG's *Good Practices for Capability URLs* (First
  Public Working Draft, 18 February 2014) is the standing statement of this. "Sent to Maha" is
  never "used by Maha".
- **A correction worth keeping visible.** Google Docs' anonymous animals are not a fallback for
  signed-out visitors: they are the display rule for a *link* grant, so a fully signed-in Google
  user still gets one. Google has the identity and withholds it. That turns the design question
  from "how do we get a name?" into "what has the reader agreed to reveal, and to whom?".

## 7. The bilingual case: a comment is user-generated text of unknown direction

No review or proofing product checked this pass documents its Arabic or bidi behaviour, and the
complaints cluster in the annotation layer rather than in the document. Microsoft's own support
hosts carry several threads on Word comment balloons in RTL, one of them titled *"Bug in Arabic
Word makes comments backward in English Word"* — which is the bilingual hand-off failure exactly.
Adobe Workfront has an open request to *allow* Arabic comments; Zoho has a report that Arabic
text cannot even be selected in order to start one. Figma states that *"RTL languages and
bidirectional text are supported in Figma Design and FigJam files"* and says nothing at all
about comments or its own interface
([help.figma.com](https://help.figma.com/hc/en-us/articles/4972283635863-Add-right-to-left-text),
checked 2026-09-03).

**The reframing that makes this tractable: a comment thread is not a document.** It is a list of
short strings, each of unknown and independent direction, written by different people, rendered
inside a container whose own direction is fixed by the UI language. That problem's literature is
in chat and social media, not in review tools — W3C's *Bidi in social media* and *BidiProposal*
i18n wiki pages, W3C TR *Additional Requirements for Bidi in HTML & CSS*, a CHI 2021 paper
*"Towards the Right Direction in BiDirectional User Interfaces"*, and Rocket.Chat PR #29367 as a
working open-source implementation (all located 2026-09-03; transcription pending, §9).

**The three-layer model this implies for any review surface:**

1. The chrome's direction follows the **display language** (already confirmed in the corpus).
2. The document's direction follows the **document's** language, declared once.
3. **Each comment's direction is its own, resolved per comment** — not inherited from the chrome
   and not inherited from the document. A reviewer writing English on an Arabic script, or Arabic
   on an English script, is the normal case in a bilingual studio, not the edge case.

**And the known limit that must be stated beside any recommendation to use `dir="auto"`:** it
resolves on the **first strong character**, so a comment opening with a Latin name, a URL, a
digit or an emoji and continuing in Arabic resolves LTR and reads wrongly. W3C's own guidance is
blunt about the general case: *"Add `dir="rtl"` to the html tag any time the overall document
direction is right-to-left (RTL)"*, never use CSS for base direction, and use `dir` on a block
element *"only when you need to change the base direction of content in that block"*; on `auto`
it shows a worked failure — *"the final paragraph in this example is misinterpreted as being
right-to-left text, since it begins with an Arabic character"*
([w3.org/International/questions/qa-html-dir](https://www.w3.org/International/questions/qa-html-dir),
checked 2026-09-03). The implication: **a comment should carry its author's declared direction
as a field rather than re-infer it at render.**

## 8. What a read-only page owes its reader — and the two duties that are enforceable

Eight duties are usually named for a page served to somebody outside the product: keyboard
reachability, screen-reader behaviour, language marking, phone behaviour, printing, offline
saving, working without JavaScript, and deep-linking into a position. **Exactly two of them have
a compliance floor.**

- **Accessibility**, via WCAG 2.2 (2.1.1 Keyboard, 1.3.1 Info and Relationships, 1.4.10 Reflow,
  and the rest) and, for a document specifically, EN 301 549 clause 10.
- **Language marking**, via **WCAG 2.2 SC 3.1.2 Language of Parts, Level AA**, whose text is:
  *"The human language of each passage or phrase in the content can be programmatically
  determined except for proper names, technical terms, words of indeterminate language, and words
  or phrases that have become part of the vernacular of the immediately surrounding text"*
  ([w3.org/WAI/WCAG22/Understanding/language-of-parts.html](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html),
  checked 2026-09-03).

Printing, offline saving, no-JS operation, deep-linking and most phone behaviour beyond reflow
are governed by nothing. That is why read-only shared pages are, as a category, so uneven: the
parts somebody can be sued over get built and the rest is discretionary. A product that treats
the other six as duties will be visibly better than its category for exactly that reason.

**Two corollaries for a bilingual studio, both load-bearing.**

1. **SC 3.1.2 is the criterion a bilingual page fails silently.** Nothing looks wrong. The Arabic
   renders. A screen reader announces it in an English voice, which is unintelligible.
2. **`dir` is a rendering fact; `lang` is a pronunciation fact.** A missing `dir` is visible to a
   sighted reader and invisible to a screen-reader user; a missing `lang` is exactly the reverse.
   Testing by looking catches half.

**Measured against this studio's own shipped artifact:** `editorHandoffHtml`
(`packages/core/src/deliverableExports.ts:894`) sets `lang` once, on `<html>`
(`deliverableExports.ts:303` and `:950`), and uses `dir="auto"` at fifteen field sites. It
therefore satisfies SC 3.1.1 Language of Page and **does not satisfy SC 3.1.2 Language of
Parts** on a bilingual document. This is a real, checkable gap in a page that is already handed
to people outside the studio, and it is worth closing whether or not any link hand-off is ever
built.

**The durable mechanism for deep-linking into a position** is not Chrome's contested
`#:~:text=` fragment but the same `TextQuoteSelector` from §5 — a standard, already implemented
here.

## 9. What could not be determined this pass

Stated so the next session finishes these rather than re-finds them.

- Whether Frame.io, Notion and Obsidian Publish let a visitor comment without an account is not
  stated on the pages fetched. Existence is confirmed for Frame.io's toggle; the account
  question is not.
- The exact UI strings the brief asked for largely **do not exist in public documentation**.
  Vendors document what they collect, never what they render. Getting them needs a live share
  link opened in two or three products, which is a look-pass, not a research pass.
- The file-round-trip leg of §1 (memoQ bilingual export/import, Trados `.sdlrpx` return
  packages) was located but not transcribed.
- The sync-engine pricing layer (Jazz, Liveblocks, PowerSync, Triplit, Instant), Anytype's
  peer-to-peer mechanism, and whether Standard Notes declines to ship note sharing on encryption
  grounds — all located, none confirmed.
- The bidi-in-chat literature named in §7 is established as existing and relevant; its text is
  not transcribed.
- W3C's *Arabic & Persian Layout Requirements* (`alreq`) and the Unicode Bidi FAQ are both absent
  from this corpus and worth an entry of their own regardless of this question.

## 10. Corrections kept visible

- **The premise of the question was wrong in a useful way.** This pass began expecting to find
  local-first products *narrowing* their promise when sharing shipped. They do not, and the
  movement's own definition never required it — see
  [`local-first-and-the-second-person.md`](local-first-and-the-second-person.md), which carries
  that finding in full.
- **Obsidian Publish is private by default, not a public web garden.** An early draft of this
  research recorded Publish's destination as the public web. Obsidian's own page says
  *"private by default"* with *"password protection"* available to *"restrict access"*, which
  makes a published Obsidian site a viable one-to-one hand-off, not only a digital garden.
- **Google Docs' anonymous animals are not a signed-out fallback** (§6). This was assumed and is
  wrong.
