# The episode teaser / announcement post — the open landscape

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** a DISCOVERY pass on the owner's "creators make posts with a photo, caption, thumbnail and premiere time." **CONFIRMED two structurally different YouTube mechanisms**, often conflated: the Community post (unstructured — an image + free caption text, "premiere time" is just typed into the caption) versus the Premiere page (structured — a real 1280×720 thumbnail field, a real scheduled date-time, a countdown length, all platform-enforced). CapCut ships ready-made "coming soon" teaser video templates for the wider cross-platform genre (Instagram/TikTok), but **no creator tool of any kind was found that PREPARES a teaser as a pre-production planning step** — every source addresses either the platform mechanism or downstream video-editing templates. Maps cleanly onto the pre-production boundary (prepared before Hand off) and the static-template-frame visuals rule (a slot and a caption, never a finished image); the nearest existing shipped precedent is `ShortPlan`'s own title/coverLine/caption packaging-fields-vs-script split; the real seam if built is `packages/packs/src/deliverableSpecs.ts`'s `DeliverablesProfile.nodes` array, the same DATA mechanism every existing deliverable already joins. Checked 2026-08-27. **Second pass, 2026-08-28** (register row 58): widens the landscape (Instagram's Countdown Sticker as a second structured-premiere precedent; the trade's own "teaser campaign"/2–3-"touchpoints" framing — real practice is often a sequence, not one post; podcast "teaser trailers" as a distinct in-episode, downstream-of-production mechanism) and reads ADR 0144 honestly against it: the writing-only scope and caption-holds-the-time modelling match real practice, but the shipped teaser frame's 16:9 aspect is sourced from YouTube's *Premiere*-page thumbnail spec while ADR 0144 explicitly built the *Community post* instead — and YouTube's own Help page states Community-post images want 1:1 ("that's how images are shown in the feed"), a confirmed, sourced mismatch.

**Date checked: 2026-08-27. DISCOVERY pass** — grounds
`reference/owner-feedback-2026-08-27.md` item 16: the owner observed creators announcing
an upcoming episode with a YouTube-community-post-style teaser (a photo plus a caption,
carrying the thumbnail and the premiere time) and asked whether the studio should help
prepare it. Per the standing discovery rule, this reports the WHOLE landscape of
pre-publish announcement/teaser assets found — not narrowed to the one example the owner
gave — with no winner picked. The studio's hard constraints (pre-production boundary,
static-template-frame visuals, per-project-type pack data) are named so a later build
brief can apply them, but they did NOT narrow this pass's search.

---

## 1. YouTube's own two, DISTINCT pre-publish announcement mechanisms

**CONFIRMED, two real, separately-documented YouTube surfaces, often conflated by
creators but structurally different:**

### (a) The Community Post ("teaser post")

A post on the channel's Community tab: an image (or GIF/poll/text) plus a caption,
shown to subscribers in their feed. **CONFIRMED shape, from creator-education sources**
(fetched 2026-08-27, search-aggregated — not YouTube's own primary documentation, which
was not reachable this pass for the Community-post feature specifically): creators post
"a teaser still from the video with captions like 'Tomorrow: my most controversial review
yet,'" or "a screenshot, thumbnail draft, or behind-the-scenes still" paired with a
caption; best practice is to pair the image with a QUESTION to drive comments, and to
reference/link the video (past or upcoming) the post is about. **This is a manually
composed, freeform social post** — YouTube does not templatize its content beyond
"an image and a caption box"; the CONTENT (what image, what words) is entirely the
creator's own choice, with no platform-enforced structure for "premiere time" as a
distinct field — a creator who wants to state a premiere time TYPES it into the caption
text, it is not a structured data field YouTube surfaces specially on a Community post.

### (b) The Premiere page (a genuinely different, platform-STRUCTURED artifact)

**CONFIRMED, and materially more structured than a Community post** — a scheduled
Premiere creates an actual public watch page immediately upon scheduling, with real,
named, platform-defined fields (Google's own Help pages, "Premiere a new video" and
"Customise your Premiere," fetched 2026-08-27):

- A **custom thumbnail**, required at upload, **1280×720px (16:9)** — YouTube's own
  stated spec — which the Help page explicitly frames as promotional: "the thumbnail
  appears on the premiere countdown page from the moment you schedule, so treat it as a
  promotional asset."
- A **scheduled date/time** (the premiere moment itself — a real, structured
  date-time field, not caption text).
- A **countdown length**, 1–5 minutes, playing automatically at the scheduled start.
- An optional **countdown theme/trailer** (for eligible channels) shown only during the
  countdown window, explicitly NOT part of the premiered video itself.
- The page supports pre-start engagement: viewers can set reminders, comment, and chat
  BEFORE the premiere moment arrives.

**The load-bearing distinction for this studio's own question**: the Community post is
UNSTRUCTURED (an image + free text, the creator invents the message each time); the
Premiere page is STRUCTURED (a thumbnail field + a date/time field + a countdown
parameter, each a real, named, platform-enforced input) — and only the Premiere page's
FIELDS (thumbnail, premiere date/time) are the kind of thing a pre-production tool could
meaningfully help PREPARE ahead of time, in the same "fill in this field" sense the
studio's own Packaging node already works. The Community post's actual CONTENT (the
teaser image itself, the caption copy) is a genuinely creative/marketing artifact more
than a structured data field.

## 2. Sibling conventions on other platforms

**CONFIRMED as a genuine, cross-platform genre ("coming soon" / teaser posts), but with
NO evidence found of any dedicated creator TOOL for preparing them** (search-aggregated,
2026-08-27 — an honest negative result, not a confirmed absence, since deep individual
tool audits were out of this pass's scope):

- **Instagram / TikTok**: "coming soon" teaser posts and Stories are a well-established,
  widely-used creator convention (confirmed as a genre by volume of creator-education
  content found, e.g. TikTok's own Creative Center topic pages for "coming soon"/teaser
  content) — typically a short video or image with overlaid text ("coming soon," a
  countdown, a release date), sometimes across a MULTI-POST arc (teasing across several
  days before a reveal) rather than a single artifact. **CapCut ships ready-made
  "coming soon" video TEMPLATES** for this — a real, named, existing tool precedent for
  templatized teaser PRODUCTION (not for a pre-production STUDIO like this one, but
  evidence the genre is common enough to have dedicated templates built for it
  elsewhere).
- **Podcasts**: episode-drop announcements commonly follow the same photo+caption
  community-post shape on the podcast's own social channels — not independently deep-
  dived this pass, noted as a plausible sibling rather than confirmed in detail.
- **No creator tool found this pass that PREPARES a teaser/announcement asset as a
  pre-production step** — every source found describes either the PLATFORM mechanism
  (YouTube Premiere/Community, both above) or downstream VIDEO-EDITING templates
  (CapCut) for producing the teaser video/image itself, never a planning surface that
  helps a creator draft the caption, pick the premiere time, and hold the "picture of
  the thumbnail here" slot ahead of the shoot — which is exactly the shape a
  pre-production tool's version of this feature would need to be, and which this pass
  found NO existing precedent for, positive or negative.

## 3. What the artifact actually consists of, reduced to fields

Reading across both YouTube mechanisms and the cross-platform genre, the artifact
decomposes into a small, real set of pieces, each independently attested above:

1. **An image** — a teaser still, a thumbnail (draft or final), or a behind-the-scenes
   photo. Per the Premiere page's own stated spec, when it doubles as the eventual
   thumbnail it wants a 16:9, 1280×720 frame — a real, citable number, not invented.
2. **A caption / message** — free text, platform-unstructured, the creative-writing part
   of the artifact (this is script-adjacent — pre-production, plain writing — unlike the
   image, which is visual).
3. **A premiere/release date-time** — a real, structured field on YouTube's own Premiere
   mechanism; folded into caption TEXT (not a structured field) on a plain Community
   post.
4. **(Sometimes) a countdown parameter** — Premiere-specific, platform-configured, not
   something a pre-production tool would prepare content for (it is a platform SETTING,
   not written material).

## 4. How this maps against the studio's own constraints — reported, not resolved

**Fits the pre-production boundary.** A teaser/announcement is, by every source found,
prepared and posted BEFORE (or at) publish — squarely inside "ends at Hand off." The
image is only ever a THUMBNAIL/STILL reference or a caption-writing task, never the
finished, shot, edited teaser video itself — consistent with the studio's own
visuals-are-static-template-frames rule (ADR 0025 + the owner directive): the studio
would hold a SLOT ("picture of the episode's cold open here") and the WRITTEN caption,
never a rendered or finished graphic.

**The nearest existing shipped precedent inside this studio is the Shorts/`ShortPlan`
data** — already found by this corpus's own prior pass
(`creator-content-types-and-project-axes.md`, "second pass, 2026-08-21, per-short
metadata"): `ShortPlan` (`packages/core/src/documentDeliverables.ts:253-264`) already
carries `title` / `coverLine` / `caption` as PACKAGING fields (ADR 0024's scoped-down
model) plus a `hook` that is actual script — a title + a caption + a cover-line-shaped
field is structurally close to "a caption + a thumbnail reference" for a teaser, and the
existing split (packaging fields vs. script text) is the same split a teaser's own
CAPTION (packaging-shaped, marketing copy) vs. any premiere-time/date (a plain fact,
not prose) would want.

**The real seam for declaring it, if built, is pack DATA, gated per project type — not a
hardcoded addition.** `packages/packs/src/deliverableSpecs.ts`'s `DeliverablesProfile`
(`:187-316`) is exactly the mechanism every existing deliverable (shot list, on-screen
text, quote cards, captions, translations, pronunciation, shorts, handoff — the `nodes`
array, `:321-365`) is already declared through, keyed to a project type's own profile
(`LONG_VIDEO_DELIVERABLES_PROFILE`, `:316`) — a new `deliverable.teaser` (or
`deliverable.announcement`) node would join that array the same way `deliverable.shorts`
already does, satisfying the feature-availability-is-data rule (a second project type
that does not premiere episodes the same way would simply not carry the node) without
inventing a new mechanism.

## Found along the way

- **YouTube's premiere-thumbnail spec (1280×720, 16:9) is the SAME dimension the
  studio's own packaging safe-area research already uses for thumbnail-adjacent work**
  (`packaging-safe-area-and-crop-zones.md`) — a real, reusable, already-verified number,
  not a new one to source separately if a teaser feature is ever built.
- **The "pair the image with a question" caption-writing advice** (§1a) is a genuine,
  citable creator-education convention distinct from the studio's existing Packaging
  copy (title/description/tags) — a caption's JOB (drive a comment reply) is different
  from a title's JOB (drive a click/search), worth keeping distinct if this is ever
  modelled as its own field rather than reusing an existing one.
- **No source found ties a "premiere time" field to anything the studio already
  computes** (e.g. a scheduled Hand-off date) — if built, the premiere date/time would
  be new, writer-entered data, not derivable from anything already in the document
  model.

Checked 2026-08-27.

---

## Second pass, 2026-08-28 — widening the landscape further, and the honest divergence against the shipped ADR 0144

**Context.** ADR 0144 shipped the same day this entry's first pass was written, from
this entry alone. The owner has since judged the shipped teaser "improvised — built from
the owner's own word and description instead of from evidence." This pass does two
things the brief asks for separately: (1) widens the landscape further, per the standing
discovery rule (go wide, do not stop at the first answer), with new platforms and trade
terminology the first pass did not reach; (2) reads ADR 0144 and the shipped
`DeliverablesView.tsx` Teaser surface directly and reports, plainly, where the shipped
thing matches the landscape and where it does not.

### 1. The wider landscape — new findings

**A second real, structured, platform-native "premiere-shaped" mechanism exists, on a
different platform.** Instagram's **Countdown Sticker** (Stories) is CONFIRMED
structurally close to YouTube's Premiere page, not the Community post: a creator gives
the countdown "a descriptive name and enters the start date and time," and viewers tap
**"Remind me"** to get a push notification when it ends (search-aggregated, several
independent creator-marketing sources, 2026-08-28). This is a second, independent,
real-world precedent for "a named, structured moment a viewer can opt in to be reminded
of" — the exact shape YouTube's own Premiere date/time field has — corroborating that
the studio's split (an unstructured caption-post vs. a structured scheduled-moment
mechanism) is a genuine cross-platform pattern, not a YouTube-only quirk. It sits outside
this studio's current scope only because the studio's pack data is YouTube-only today
(ADR 0002) — not because the pattern is unique to YouTube.

**The trade's own name for this whole genre is "teaser campaign," made of several
"teaser posts" or "teaser touchpoints."** A dated marketing-agency source (Heighton
Agency, "What Is a Teaser Campaign & Why They Work," search-aggregated 2026-08-28)
states plainly that a teaser campaign is "a pre-launch marketing strategy designed to
create curiosity, anticipation and early engagement before a brand, product or campaign
goes live," built from "two to three teaser touchpoints before the public reveal" —
**a SEQUENCE, not one artifact.** This is a real, load-bearing landscape fact the first
pass did not surface: real practice frequently treats "the teaser" as a small CAMPAIGN
(several posts across several days, sometimes different in kind — a quick teaser, then a
main announcement, then a closer-to-release reminder) rather than one static post. The
studio's own "Teaser post" label and its single-artifact `TeaserPlan` model exactly ONE
touchpoint — reported here as a landscape fact for the divergence section below, not
pre-judged as a defect (a deliberate one-artifact simplification is a legitimate design
choice; an invented multi-post campaign-management feature would be exactly the kind of
scope creep this studio's own principles warn against).

**Podcasts carry a related but DISTINCT in-episode mechanism: the "teaser trailer,"
played inside the PRIOR episode**, not posted to social media at all. The Podcast
Consultant and Libsyn (both search-aggregated, 2026-08-28) distinguish a **coming-soon
trailer** (a dedicated, uploaded trailer episode, used before a show or season launches)
from a **teaser clip** ("an unstructured audio excerpt, typically shared on social
media") and note some creators "drop... a quickie to set up the feed, then the main
trailer, then another host-centric teaser" — a real, three-artifact drip sequence,
independently corroborating the campaign-not-single-post finding above from a completely
different medium (audio, not image+caption). **None of this is pre-production writing
work in the sense the studio's own boundary draws it** — a teaser TRAILER is itself a
produced audio/video artifact, downstream of a shoot/record, not a caption a writer
drafts ahead of one — so it is reported as landscape, not as a feature candidate.

**No new creator TOOL was found this pass either** (re-confirming the first pass's own
negative result) that prepares a teaser/announcement asset as a pre-production planning
step, across the wider set checked (Buffer, Later, Hootsuite as the major scheduling
tools, search-aggregated 2026-08-28) — these tools schedule and publish posts a creator
has already written; none was found offering a dedicated "draft your teaser ahead of
time" workflow distinct from composing any other scheduled post.

### 2. The honest divergence — ADR 0144 read against the landscape, not softened

Read directly: `docs/studio/decisions/0144-the-teaser.md`, and the shipped surface,
`apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx`'s `Teaser` component
(`:1513-1558` at this check) plus its `TeaserFrame` in `ShortFrame.tsx` and its Help
page (`helpContent.ts`'s `teaserPage()`).

**Matches, confirmed:**

- The two-mechanism split (unstructured Community post vs. structured Premiere page) is
  correctly modelled, and the writing-only scope (picture description in words + caption
  text) matches the Community post's own real shape — an image and a free caption box,
  nothing else.
- The premiere time living inside the caption's free text, with no second structured
  time field on the teaser itself, is exactly right: YouTube's Community post has no
  time field, so a creator who wants to state one types it into the caption — the ADR's
  own reasoning matches the mechanism precisely.
- The frame drawing no title and no clock is correct: neither exists on a real Community
  post.
- No line of the script is offered as the teaser's source (§5 of the ADR) is consistent
  with the finding, unchanged from the first pass, that a teaser announces the WHOLE
  episode and has no natural single-passage source the way a Short's opening line does.

**A real, confirmed divergence — not a matter of interpretation.** The ADR states the
teaser frame's aspect is **16:9**, "from YouTube's own published 1280×720
premiere-thumbnail spec" (ADR 0144 §4) — but the ADR's OWN decision, one section
earlier, is that the teaser writes the COMMUNITY POST, the unstructured mechanism, on
purpose, specifically declining the Premiere page's structured fields. **YouTube's own
Help page for Community posts** (`support.google.com/youtube/answer/7124474`, fetched
directly 2026-08-28) states the opposite spec for the artifact the studio actually
built: **"We suggest 1:1 ratio because that's how images are shown in the feed."** The
studio drew the frame for the mechanism it chose NOT to model (the Premiere thumbnail,
16:9) rather than the mechanism it chose TO model (the Community post image, 1:1) — a
real, sourced, first-party-confirmed mismatch between the shipped drawing's shape and
the real shape of the artifact ADR 0144 itself says it is drawing. This is not a matter
of the number being merely uncited; the correct, sourced number for the artifact the ADR
says it built is the opposite of the one shipped.

**A real, reported gap — not necessarily a defect.** The studio models the teaser as
exactly ONE static artifact (one picture description, one caption). §1 above confirms
the wider trade frequently treats this as a CAMPAIGN of two or three touchpoints,
sometimes in different forms. This is reported plainly because the brief asks for it
reported plainly, but it is not automatically a build item: a single, honest, one-post
artifact is a legitimate, bounded pre-production deliverable, and building toward a
multi-post campaign-scheduling feature would itself need its own grounding and its own
owner decision — flagged, not resolved, exactly as the first pass's own open questions
were left.

**Terminology — no violation found.** "Teaser post" sits comfortably inside the trade's
own vocabulary (teaser post / teaser touchpoint / coming-soon post / announcement post,
all attested this pass and the first pass) — the label is not an invention, even though
it is one of several equally valid trade names.

**Not re-checked this pass, flagged as still resting on the first pass's own confidence
level**: the caption-holds-hashtags claim, and the "picture, then words" vs. "words,
then picture" order question — YouTube's own Help page (§2 above) describes the COMPOSE
flow (text field first, then attach an image/video/poll from a bottom menu) but does not
state the rendered POST's own display order; the ADR's "channel row, words, then the
picture" was not independently confirmed or refuted against a primary source this pass,
and is named here as an open confirmation gap rather than silently treated as settled.

Checked 2026-08-28.
