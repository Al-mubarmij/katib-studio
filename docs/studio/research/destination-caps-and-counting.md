# A destination's published cap, and what counting it honestly requires

**Provenance:** claude-opus-5 · main session · 2026-09-04

_A Sonnet subagent made the fetch attempt reported in §0; every finding kept here was
written by the main session from the corpus and from ADR 0024._

**Index summary (moved from INDEX.md on 2026-09-05, ADR 0154's one-line-per-entry rule; text unchanged):** What a character IS (grapheme clusters, and Bluesky/Threads say so in those words while X counts by its own weighted method); the field YouTube caps TWICE, 5,000 characters on its Help page and 5,000 bytes in its Data API, which for Arabic is half the character count and was making the description panel report room it did not have; and the question that came back EMPTY — what YouTube does past a limit, because every Google page returned `EGRESS_BLOCKED` on 2026-09-04, so no posture is declared and §4 names the pages a later session must fetch. Checked 2026-09-04.

_Checked 2026-09-04, for ADR 0208 (the counted slot). It answers three questions the
studio had to settle before it could show a writer a cap: what a character IS, whether
a destination publishes its limit in one unit or two, and what a destination does when
the writer goes past it. The first two came back with answers. The third did not, and
that is the most important line on this page._

## 0. The egress block, stated first because it bounds everything below

**No first-party Google page could be fetched from a session on 2026-09-04.** A Sonnet
subagent tried `support.google.com/youtube` and `developers.google.com/youtube` with
both `curl` and `WebFetch`; both returned `EGRESS_BLOCKED` from the network proxy, and
so did `example.com` and `en.wikipedia.org` — the block is general to the sandbox, not
specific to Google. The only tool that reached anything was server-side web search,
which returns a search engine's synthesis rather than the page.

That is a weaker source than reading the page, so **nothing new was taken from it.**
The numbers this studio ships were verified in the 2026-08-16 pass and are recorded in
ADR 0024; this pass reused them rather than re-buying them at lower confidence, which
is the corpus-first rule doing exactly what it is for. What a later session with working
egress should fetch is listed in §4.

## 1. What a character is, and why the studio counts grapheme clusters

Settled since ADR 0024 §3 and unchanged: a count is in **grapheme clusters** —
user-perceived characters. `text.length` counts an emoji as two, a flag as four, and an
Arabic letter carrying a diacritic as two. GOV.UK document that mis-count as a known
defect in their own character-count component; it is not one to inherit when half the
writing here is Arabic.

**Found along the way, and worth keeping:** the destinations themselves disagree about
this, and one of them agrees with the studio in so many words.
`newsletter-and-thread-tools.md` (checked 2026-08-28) records that **Bluesky and Threads
count by grapheme cluster — "what you see is what's counted" — while X uses its own
weighted method.** So "count what a reader counts" is not merely the honest choice; it
is the shipped convention of two of the four platforms in that family. Where a
destination's own method differs and is not published in enough detail to implement (X),
the studio counts graphemes and says in the cap's own source sentence that the
destination's count may differ. An honest labelled proxy, the same posture the speaking
clock takes (ADR 0004, ADR 0042 §1).

## 2. One field, two published caps — the finding that changed the code

ADR 0024's research note recorded this in 2026-08-16 and nothing was built on it:

> description 5,000 (stated as characters in the Help pages and as *bytes* in the Data
> API — very different numbers for Arabic)

It is very different indeed. An Arabic letter is two UTF-8 bytes, so an Arabic
description reaches the API's 5,000-byte limit at roughly 2,500 characters — half way
to the number the Help page states. Until ADR 0208 the studio counted characters and
printed the byte count beside it as a footnote, which means **an Arabic writer at 2,600
characters read "2,400 characters remaining" of a field their upload had already
outgrown.** The count was right; the sentence built from it was wrong.

The fix is not a special case for description. A field carries **every** cap its
destination publishes, each with its own unit and its own source, and the readout is
driven by whichever has the least room left. English text hits both walls at the same
place, so nothing changes there; Arabic hits the byte wall first, and now the sentence
says so.

**Found along the way:** the same bytes-versus-characters failure is documented in the
wild outside this studio. A GitHub bug report (reachable, unlike Google's own pages)
shows YouTube's Live Streaming API rejecting a 100-character **Devanagari** title
against what is nominally a 128-character limit — the same class of bug, in the same
vendor's API, against a different non-Latin script.

## 3. What a destination does at the cap — NOT established for YouTube

This is the question that came back empty, and the studio's answer is to say nothing.

A cap has two separate facts attached: the number, and what happens past it. Google
Ads refuses a thirty-first character in a 30-character headline; Meta accepts the whole
text and folds it behind "See more". A writer needs to know which, because one is a
wall they must cut for and the other is a choice about what shows first. The two
postures are named in `reference/copywriting-studio/01-pains-and-answers.md` §5 as
something the studio should state "in the platform's own words".

For **YouTube**, no first-party statement of the posture could be reached. The search
tool surfaced a plausible chain — the Data API's `titleLengthExceeded` error reason,
returned as an HTTP 400, implying refusal rather than truncation — but that is a
paraphrase of a page nobody read, about an API rather than the upload form the writer
actually uses. **So the shipped YouTube profile declares no posture at all**, and no
surface claims one. An unstated posture is not "refuses"; it is a fact the studio does
not have (ADR 0004).

For **X, Threads, Bluesky and Mastodon**, the posture IS on record and is now shipped.
`newsletter-and-thread-tools.md` (2026-08-28) found that across that whole family
"every POST is a hard, platform-enforced, PER-UNIT limit", validated before publishing
rather than trimmed afterwards. That is the one destination posture the studio states,
and it is why a Thread's posts can now say what X will do.

## 4. What a session with working egress should fetch

In this order, and each replacing a paraphrase with the page's own sentence:

1. `developers.google.com/youtube/v3/docs/errors` — the posture for title, description
   and tags: which error reasons exist, and whether any field truncates rather than
   refuses. This is the single gap that keeps `posture` undeclared on YouTube.
2. `developers.google.com/youtube/v3/docs/videos` — `snippet.title`,
   `snippet.description`, `snippet.tags`: confirm the byte framing of the description's
   5,000 verbatim, and check whether the title's 100 is also stated in bytes anywhere.
3. `support.google.com/youtube` for a **comment's** maximum length. The studio shows no
   counter on the pinned comment field and says in the code why: nothing publishable
   was found. Secondary sources circulate ~10,000 characters and a
   `commentTextTooLong` API error, but the only trail found for the number was a
   community forum thread, which is not a citation. Until a Help Center or API page
   states it, the field stays uncounted.
4. Nothing for **thumbnail text**. A thumbnail is an uploaded image, not a parsed text
   field, so no maximum exists to publish and none should be invented; the 3–5 word
   figure the studio shows is already labelled as practitioner convention.

## 5. Numbers the studio ships, and where each is from

| Cap | Number | Unit | Source tier |
|---|---|---|---|
| YouTube title | 100 | characters | first-party, ADR 0024 (2026-08-16) |
| YouTube description | 5,000 | characters | first-party, ADR 0024 (2026-08-16) |
| YouTube description | 5,000 | UTF-8 bytes | first-party, ADR 0024 (2026-08-16) — the API's framing of the same field |
| YouTube tags | 500 | characters, commas included | first-party, ADR 0024 (2026-08-16) |
| X post | 280 | characters, X's own weighted method | `newsletter-and-thread-tools.md` (2026-08-28) |
| A Short's runtime | 45 | seconds | **this studio's own working target, not a published limit** — labelled as such in the pack data, and the reason no surface shows it |

Two of these were uncited in code before ADR 0208: X's 280 lived as prose inside a slot
hint where nothing counted it, and the Short's 45 carried no source at all, which is
precisely why no surface ever dared display it.

**Not shipped, deliberately:** any cap for the pinned comment (§4.3), any cap for
thumbnail text (§4.4), and any posture for YouTube (§3).
