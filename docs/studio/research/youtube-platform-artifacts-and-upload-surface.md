# YouTube's own upload/publish surface, and the wider pre-production checklist — the full landscape

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** a DISCOVERY pass on the owner's "what else on YouTube... what's missing or unmapped," sourced from YouTube's own upload-flow Help pages (fetched directly, not just search-aggregated) plus real production-company pre-production checklists. **Full per-video upload/publish field list transcribed from YouTube Help** (`support.google.com/youtube/answer/57407`): playlist assignment, made-for-kids audience declaration, age restriction, altered-content declaration, automatic-chapters toggle, featured places, language/caption certification, recording date+location, licence/distribution, category (with per-category sub-fields — Education's own type/problems/academic-system/level/standards, a real first-party precedent for capability-per-type-as-data), comments/ratings settings, plus the automated Copyright-check/Likeness-detection scans and the Monetization tab — none of these has a studio equivalent today, confirmed against `packagingProfiles.ts`/`deliverableSpecs.ts` directly. **End screens and Cards, transcribed in full** (element types, up to 4/5 respectively, per-element timing+message fields) — structurally close to the studio's own shot-list/screen-note row shape, but no creator TOOL found anywhere plans them ahead of the edit. **"Test & compare" (2025–2026 rollout, confirmed current)** — YouTube's own first-party A/B test of up to 3 titles/thumbnails per video, independent corroboration for the roadmap's already-named, not-yet-built "title/hook + thumbnail-text pack (candidates + length meter)" row. **Channel-level artifacts named and set apart as a different axis** (playlists, channel trailer, Home layout, profile links) — real, but belonging to the CHANNEL, not any one episode's project. **The wider pre-production checklist's operational/legal half** (call sheet, gear list, crew scheduling, sponsorship CONTRACT terms — distinct from the FTC disclosure line the studio already drafts) reported as real pre-shoot artifacts that are logistics/legal documents rather than writing, an honest boundary judgment left to the owner. Checked 2026-08-27.

**Date checked: 2026-08-27. DISCOVERY pass** — grounds
`reference/owner-feedback-2026-08-27.md` item 16 ("what else on YouTube... what's
missing or unmapped") together with `reference/youtube-episode-coverage-map-2026-08-27.md`,
which reads this entry plus `episode-teaser-and-announcement-assets.md` and
`creator-content-types-and-project-axes.md` and maps every item against the studio's
shipped code. Per the standing discovery rule, this reports the WHOLE landscape of what
YouTube's own product asks a creator to prepare, and what real production checklists ask
for around one episode — not narrowed to any single example — with no winner picked.

---

## 1. YouTube Studio's own per-video upload/publish surface

**Source: YouTube Help, "Upload videos" (`support.google.com/youtube/answer/57407`),
fetched 2026-08-27.** Every field below is something the platform's own upload flow asks
a creator to fill in or choose — the rule stated in the brief ("every field the platform
itself asks for is an artifact somebody prepared") applied directly. Grouped as YouTube's
own UI groups them:

**Details tab:**
- **Title** (100-character limit) and **Description** (5,000-character limit) — already
  the studio's own Packaging fields.
- **Thumbnail** — "the image viewers will view before choosing your video."
- **Playlist** — add the video to an existing or new playlist.
- **Audience** — a required "made for kids" (COPPA) declaration.
- **Age restriction** — flag content inappropriate for some viewers.
- **Related video** — link another channel video inside the Shorts player (Shorts-only).
- **Paid promotion** — a tick-box disclosure of sponsored content.
- **Altered content** — a required declaration of synthetic/manipulated media.
- **Automatic chapters** — a toggle for YouTube's own auto-generated chapter timestamps
  (distinct from the creator's own manually-typed description timestamps).
- **Featured places** — geographic locations shown in the video, surfaced to viewers.
- **Tags** — already the studio's own Packaging field.
- **Language & caption certification** — the video's original spoken language, and a
  certification of the subtitle track's accuracy.
- **Recording date and location** — when and where the video was filmed.
- **License & distribution** — standard YouTube licence vs. Creative Commons; whether
  subscribers are notified; embedding permission.
- **Shorts remixing** — whether others may reuse this video's audio in their own Shorts.
- **Category** — a required video classification (Education carries extra sub-fields:
  type, problems addressed, academic system, level, standards).
- **Comments & ratings** — who can comment, and whether like/dislike counts show.
- **Subtitles and captions** — already the studio's own Captions/Translations node.

**Video elements tab (structured sub-artifacts of their own — §2 below):**
- **Cards**, **End screens**, plus the same Subtitles/captions entry point.

**Automated checks (platform-run, not creator-authored):**
- **Copyright check** and **Likeness detection** (a one-time face-scan for enrolled
  creators) — these are the PLATFORM inspecting the finished video, not something a
  writer prepares ahead of time.

**Visibility:**
- **Save or publish now** — Private / Unlisted / Public.
- **Schedule** — a future publish date-time.
- **Premiere** — instant or scheduled; already deep-dived in
  `episode-teaser-and-announcement-assets.md` §1b (a 1280×720 thumbnail field, a real
  scheduled date-time, a 1–5-minute countdown).

**Monetization (YouTube Partner Program only):**
- Per-video monetization on/off, advertising format, mid-roll ad-break placement, and a
  self-rated ad-suitability declaration.

**Honest note on this list's source:** the fetch tool's own summarization of the Help
page is treated as reliable for FIELD NAMES and short descriptions (it quotes the page's
own phrases), but exact character limits and numeric thresholds already stated elsewhere
in this studio's own `packagingProfiles.ts` (title 100, description 5,000, tags 500 chars
total) are the ones to trust where the two could disagree — this entry does not re-verify
numbers this corpus already carries a citation for.

## 2. Cards and End screens — the two structured on-video interactive elements

**Source: YouTube Help, "Add end screens to videos"
(`support.google.com/youtube/answer/6388789`) and "Add info cards to videos"
(`support.google.com/youtube/answer/6140493`), fetched 2026-08-27.**

**End screens** — shown in the last 5–20 seconds of a video (video must be ≥25s):
- Element types: **Video** (latest upload / best for viewer / a specific video),
  **Playlist**, **Subscribe**, **Channel** (promote another channel with a custom
  message), **Link** (external site, Partner-Program-only), and pre-built **Templates**
  combining several of the above.
- Up to **4 elements** on a standard 16:9 video; each is individually positioned (drag
  within a grid overlay, snap-to-grid/snap-to-element) and individually timed (drag on a
  timeline, or type exact start/end times) — elements default to showing simultaneously.
- Not shown on made-for-kids videos, 360 video, Flash, or mobile web.

**Cards** — a `+`-numbered set through the body of the video:
- Four types: **Video**, **Playlist**, **Channel**, **Link** (external site,
  Partner-Program-only).
- Each card has a **start time** and an optional **message + teaser text** — the message
  is REQUIRED for a Channel card specifically, optional for the others.
- Up to **5 cards** per video. Not available on made-for-kids videos.

**The shape, reduced to what a writer could plan ahead of the edit:** both are lists of
`{element type, target (a video/playlist/channel/URL), a short written message, a
timestamp}` rows — structurally close to the studio's own shot-list/screen-note shape
(a typed row anchored to a moment in the script), though the STUDIO holds no equivalent
today. Neither YouTube's Help pages nor this pass found any creator TOOL that plans cards
or end screens ahead of the edit — every guide found (invideo.io, Filmora, MakeUseOf)
addresses using YouTube's own in-editor tool AFTER upload, never a pre-production
planning step.

## 3. Description-content conventions (YouTube's own advice, distinct from the Description field itself)

**Source: YouTube Help, "Tips for video descriptions"
(`support.google.com/youtube/answer/12948449`), fetched 2026-08-27.** YouTube's own
guidance recommends a description contain, in addition to plain descriptive prose:
**1–2 keywords**, **video chapters** (already the studio's Packaging field), **links to
related playlists**, **credits and mentions** of collaborators, and **channel profile
links**. It also documents a **default/channel-wide description block** a creator can set
once to append to every upload automatically. Notably, hashtags and social-media handles
— both common creator practice — are NOT among YouTube's own recommended elements; that
is creator convention layered on top, not a platform-documented one.

## 4. Hashtags — a real but unstructured field

**Source: YouTube Help, "Find playlists and videos using hashtags"
(`support.google.com/youtube/answer/6390658`), fetched 2026-08-27.** Hashtags are typed
directly into the Title or Description field (a `#` plus a word — there is no separate
"hashtags" field in the upload form). Up to **3** of the hashtags placed in the
description are shown above the title on the watch page; all typed hashtags remain
functional links regardless. **Confirmed: this is not a distinct artifact** — it is a
convention for how existing Title/Description text is written, not a new field the
studio would need to add.

## 5. Title/thumbnail A/B testing — "Test & compare"

**Source: YouTube Help, "A/B test titles and thumbnails"
(`support.google.com/youtube/answer/16391400`), search-aggregated (Tubefilter, Social
Media Today, YouTube's own Community threads), fetched 2026-08-27; a 2025–2026 rollout,
confirmed real and current.** A creator can prepare **up to 3 different titles and/or
thumbnails** for the SAME published video; YouTube rotates them across viewers and, at
the test's end, promotes whichever combination won on watch time to all viewers. **Not
available for Shorts, Scheduled Lives, or Premieres**; available for Live Archives.

**This is the platform's own confirmation that preparing MULTIPLE candidate titles (and
thumbnail text) ahead of publish is a real, current, first-party workflow** — not just a
third-party creator-tooling habit. It lines up directly with an already-named, not-yet-built
roadmap row (`docs/studio/roadmap.md`, "Phase 3/4 rows never built" → "↩ reclaimed
craft/reference (ADR 0009)"): *"a title/hook + thumbnail-text pack (candidates + length
meter)."* That row was named from ADR 0009's own recovered-capability inventory, before
this pass; this finding is independent, later, first-party corroboration that the
candidates idea matches a real, current platform mechanism — not a new proposal.

**Read first-hand 2026-12-23** (VD-12, by Opus 5.6 as a subagent; `support.google.com/youtube/answer/16391400`, in
English and Arabic; `13861714` is now the same page). CONFIRMED, with these corrections:

- YouTube no longer says "Test & compare". The control is "A/B Testing" and the page "A/B test titles & thumbnails"
  («اختبار A/B للعناوين والصور المصغّرة»).
- Up to 3 titles and 3 thumbnails: titles only, thumbnails only, or both. On a computer only, with advanced features on.
- Not for Shorts or scheduled lives; a Premiere can be tested once it ends and becomes a long-form video. Not for a video
  made for kids, for mature audiences, or private.
- The highest watch time wins. With no clear winner, the first title or thumbnail given to the test stays.
- A test ends within two weeks, and changing the title or thumbnail stops it.
- New beside it, `support.google.com/youtube/answer/18997321`: "Dynamic Thumbnails", up to 3 thumbnails, each with a title
  if wanted. One experiment at a time; not for Shorts. The studio does nothing with it.

## 6. Channel-level and series-level artifacts (a different axis: the CHANNEL, not the episode)

These are real, platform-documented artifacts, but every one of them belongs to the
CHANNEL as a whole, or to a persistent collection across many episodes — not to any one
episode's own project. Reported for completeness because the brief asks for the whole
landscape, and flagged plainly as a different axis from everything above.

- **Playlists** — source: YouTube Help, "Create & manage playlists"
  (`support.google.com/youtube/answer/57792`), fetched 2026-08-27. A playlist has a
  title, a privacy setting, an ordered list of videos (drag to reorder), a filter by
  content type, and (per a linked, not directly fetched, Help page) its own thumbnail. A
  playlist is a channel-level object that many episodes join — it is not a per-episode
  artifact any single project would "contain."
- **Channel trailer** — source: search-aggregated YouTube Help content (Customize your
  Premiere; Customize your channel layout), fetched 2026-08-27. A dedicated 15-second–
  3-minute video shown ONLY to non-subscribers on the channel's Home tab, available once
  a channel passes 1,000 subscribers with no active strikes. It is itself a full VIDEO —
  its own project/document, not a field on an episode.
- **Channel Home layout** — source: YouTube Help, "Customize your YouTube channel
  layout" (`support.google.com/youtube/answer/3219384`), fetched 2026-08-27. A Home-tab
  toggle, the channel trailer slot, a "Featured video" spotlight for returning
  subscribers, and up to 12 reorderable custom sections (For you, Videos, Playlists,
  Memberships, Channels, Top community clips, Effects, Posts).
- **Channel profile** — source: search-aggregated (`support.google.com/youtube/answer/2657964`
  referenced but not directly fetched this pass), plus the Home-layout page above. Channel
  name, channel description, up to **14 profile links** shown on the Home tab (the first
  shown prominently near Subscribe, the rest behind a "see more"), banner image, and a
  channel URL.
- **Community posts** — already deep-dived in full in
  `episode-teaser-and-announcement-assets.md`. Source: YouTube Help, "Learn about posts"
  (`support.google.com/youtube/answer/9409631`), fetched 2026-08-27, confirming seven
  post formats (poll, quiz, GIF, text, music, image, video) shared to the channel's Posts
  shelf/tab and potentially the subscriber feed — but this second fetch found NO
  additional per-format field detail beyond what the first pass already recorded (still
  an unstructured image+caption artifact at the field level for the teaser use case).

## 7. The wider pre-production checklist — real production-company and creator-education sources

**Source: search-aggregated, multiple production-company and creator-education sites
(Lemonlight, Vidyard, Boords, Spirit Juice Studios, StudioBinder, Wrapbook, Celtx),
fetched 2026-08-27.** Reading across several independent checklists, real-world
pre-production for ONE piece of video content converges on eight recurring phases:
**Script and story · Schedule and budget · Cast and crew · Locations · Storyboard and
shot list · Gear and tech · Logistics and legal · Final prep.** Two of these
(script, storyboard/shot list) the studio already deep-dives elsewhere in this corpus
(`shot-lists-av-scripts-and-paper-edits.md`) and ships. The rest are genuinely
OPERATIONAL/LOGISTICAL rather than writing artifacts:

- **Call sheet** — source: Wrapbook, StudioBinder, Celtx (search-aggregated, 2026-08-27).
  A single daily document naming: production title, key contacts (1st AD/2nd AD/UPM
  phone numbers), date/shoot-timeline/weather, cast+crew+background with individual call
  times, base-of-operations location and meal times, transport/parking/safety-equipment
  logistics, and (on a standard template) sunrise/sunset and nearest-hospital info. This
  is a DIFFERENT KIND of document from anything the studio holds today — it is a
  schedule/roster for people showing up on a day, not a writing artifact.
- **Gear/equipment list, cast/crew scheduling, locations, props, wardrobe, permits,
  insurance/releases** — named across every checklist source as their own line items,
  each a real pre-production task, none of them a written creative artifact.
- **Sponsorship/brand-deal contract** — source: search-aggregated creator-business sites
  (Wrapbook-adjacent, Creators Agency, InfluenceFlow, Meet Sponsors), fetched 2026-08-27.
  A real legal/business document distinct from the FTC disclosure LINE the studio already
  drafts (`YOUTUBE_PACKAGING_PROFILE.disclosureLine`/`sponsorFields`): deliverable format
  and count, publish/draft/review deadlines, an exclusivity window, revision rounds,
  usage-rights scope (own-channel only vs. paid-ad whitelisting vs. perpetual reuse, each
  priced differently), payment terms/schedule, and a kill-fee clause. This is a
  NEGOTIATED CONTRACT between two parties, not a script or packaging artifact a single
  writer drafts alone.

**Honest verdict on this whole section:** these are real, well-attested, PRE-shoot
artifacts by the calendar (they happen before or the same day as the shoot, so they are
not disqualified by "ends at Hand off" on timing alone) — but they are logistics/legal
documents, not writing. Reported in full per the discovery brief; whether that is a real
boundary difference or a boundary technicality is exactly the kind of judgment call this
entry does not make (see the coverage map's "owner decisions" list).

## Found along the way

- **The studio's Packaging surfaces (Search/Suggested/Mobile/Thumbnail/Home,
  `packagingProfiles.ts:190-260`) already model four of YouTube's OWN watch-page/browse
  surfaces with cited safe-area zones** — cross-referencing this pass's field list
  against that file confirms Title, Description, Tags, Chapters, and thumbnail TEXT (never
  the image) are already built to the exact numbers this pass's primary-source fetch
  returned (100/5,000/500-char limits, the 00:00/3-chapters/10s chapter rule) — a
  clean confirmation that nothing already-shipped needs correcting, not just a gap report.
- **"License & distribution" and "Comments & ratings"** are PLATFORM SETTINGS applied at
  publish time (embedding permission, who may comment) — worth naming because they are
  easy to mistake for content the writer prepares, when they are really operational
  toggles with no written material behind them at all.
- **The Education category's own sub-fields** (type, problems addressed, academic system,
  level, standards) are a real example of a category-SPECIFIC field set inside YouTube's
  own upload form — YouTube's own product already does per-category conditional fields,
  independently corroborating this studio's own capability-availability-is-data
  convention (ADR 0002) as a real, converged pattern, not just this studio's own
  invention.
- **YouTube's "Tips for video descriptions" page deliberately does NOT recommend
  hashtags** even though creators widely use them — a real, citable instance of platform
  guidance and creator convention diverging, worth remembering if the studio ever writes
  its OWN guidance copy for a Packaging field (state which is which, the way the studio
  already labels a "convention" apart from a "rule" — `deliverableSpecs.ts`'s own
  three-kinds-of-number split).

Checked 2026-08-27.
