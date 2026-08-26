# The episode teaser / announcement post — the open landscape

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
