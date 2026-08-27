# YouTube episode coverage map — 2026-08-27

**What this is:** the owner asked, after noticing the studio has no help for a
community-post teaser, "what else on YouTube... is missing or unmapped." This maps the
FULL real-world landscape of what a creator prepares around one long-form YouTube
episode against what Katib Studio actually ships today — item by item, honestly marked
covered / partial / absent, inside or outside the studio's own pre-production boundary,
and where it would live if adopted. It does not decide anything; the "Owner decisions"
section at the end is exactly the open list the brief asked for.

**Sources (full detail and citations in the corpus, not repeated here):**
- [`research/youtube-platform-artifacts-and-upload-surface.md`](../research/youtube-platform-artifacts-and-upload-surface.md)
  — YouTube's own upload/publish field list, Cards, End screens, description
  conventions, hashtags, A/B testing, channel-level artifacts, and the wider
  pre-production checklist. New this pass.
- [`research/episode-teaser-and-announcement-assets.md`](../research/episode-teaser-and-announcement-assets.md)
  — the Community post vs. Premiere page distinction (issue 16's own trigger). Written
  earlier today, reused here rather than re-derived.
- [`research/creator-content-types-and-project-axes.md`](../research/creator-content-types-and-project-axes.md)
  — the production-kind/medium/platform axes and per-short packaging fields, reused for
  the Shorts-adjacent rows below.
- Studio code read directly: `packages/packs/src/deliverableSpecs.ts`,
  `packages/packs/src/packagingProfiles.ts`, `docs/studio/FEATURE-REGISTER.md`,
  `docs/studio/roadmap.md`, `docs/studio/STUDIO-IDEA-ATLAS.md`.

**On the Idea Atlas:** it was checked directly (`STUDIO-IDEA-ATLAS.md`, 2,687 lines) for
any already-captured candidate before anything below is called "new." It does not carry
YouTube-specific rows — no entry names a community post, a Premiere page, a card, an end
screen, a playlist, or a channel trailer by name. The two entries that brush against this
territory are **ARC-004 "Public Face / Elevation"** (an abstract "titles, thumbnails,
first cards, descriptions, cover copy" framing, not YouTube-specific) and **LIVE-002 /
CMP-001 "Real Output Theatre"** (lists "YouTube captions, lower thirds, chapters, and
teleprompter" as one of many destination surfaces, at the same abstraction level as
Facebook posts or webtoon scrolling). Nothing below duplicates an atlas row; everything
below is new territory for that document too.

---

## The landscape, by category

### A. Already covered by the studio's shipped Packaging profile

Confirmed directly against `packagingProfiles.ts` and `deliverableSpecs.ts` — these
match YouTube's own published numbers exactly (see the corpus entry's "Found along the
way").

| Item | Studio coverage |
| --- | --- |
| Title (100-char limit) | Shipped — `packagingProfiles.ts` `title` |
| Description (5,000-char limit, fold estimate) | Shipped |
| Tags (500-char total limit) | Shipped |
| Chapters (00:00 first stamp, 3 minimum, 10s minimum) | Shipped |
| Thumbnail TEXT (word-count convention, never the image) | Shipped, by design (visuals-are-frames rule) |
| Paid-promotion / sponsorship disclosure line + sponsor fields | Shipped |
| Pinned-comment behaviour note | Shipped (an informational note, not an editable field — matches the platform: only one comment can be pinned, it is picked after publish) |
| Search/Suggested/Mobile/Thumbnail/Home preview surfaces, with safe-area zones | Shipped |
| Captions (untimed, per-language) | Shipped |
| Translations (per-language, per-section) | Shipped |
| Shorts export (title/hook/cover line/caption/estimated duration/appears-at) | Shipped |
| Shot list, on-screen text, quote cards, pronunciation, editor handoff | Shipped |

### B. Real platform/creator artifacts — absent, and where they would live

| Item | Covered? | Inside pre-production boundary? | Where it would live |
| --- | --- | --- | --- |
| **Community-post teaser** (image slot + caption + premiere-time text) | **► SHIPPED 2026-08-27 (ADR 0144)** — built exactly where this row said it would live | Yes — prepared before/at publish | `deliverableSpecs.ts` `DeliverablesProfile.nodes`, the `deliverable.teaser` node (per project type) |
| **Premiere page fields** (thumbnail 1280×720, scheduled date-time, countdown length) | **► PARTLY SHIPPED 2026-08-27 (ADR 0144)**: the scheduled date-time is a Packaging field (`PackagingProfile.premiere`, per destination) and the 1280×720 thumbnail is the teaser frame's aspect. The countdown length stays OUT on purpose — a platform setting, not written material | Yes — structured fields prepared ahead of the scheduled moment | Packaging directly, as this row's second option guessed: it is field-shaped like Packaging's other rows |
| **Playlist assignment** (which playlist(s) this episode joins) | Absent | Yes, as a WRITTEN decision ("this belongs in playlist X") even though the playlist OBJECT itself is channel-level | A field on Packaging, or the "series and episode management across projects" later-bucket row already named in `roadmap.md` |
| **Title/thumbnail A/B-test candidates** (up to 3, YouTube's own first-party mechanism) | Absent, but a matching row is ALREADY named, unbuilt: `roadmap.md`'s "title/hook + thumbnail-text pack (candidates + length meter)" | Yes | Packaging, as a "candidates" list beside the single Title field |
| **Category** (incl. Education's own sub-fields) | Absent | Yes — a one-time classification choice made before publish | Packaging, a single select field; Education-style sub-fields would need their own per-category data shape, a real precedent for ADR 0002 |
| **Made-for-kids / audience declaration** | Absent | Yes, as a written declaration; borderline as it is also a compliance checkbox exercised AT upload | Packaging, a single field |
| **Age restriction** | Absent | Yes, same shape as above | Packaging |
| **Recording date and location** | Absent | Yes — factual metadata a writer/producer would know ahead of publish | Packaging |
| **Language & captions certification** (declare original spoken language) | Absent as its own field (Translations covers the actual translated text) | Yes | Packaging, or a Translations-node field |
| **Credits & mentions** (collaborators named in the description) | Absent as a structured field (nothing stops a writer typing it into Description prose today) | Yes | Could stay prose, or become a small structured list feeding the Description |
| **Channel profile links to feature in this episode's description** | Absent | Yes, as a per-episode CHOICE of which links to surface, even though the links themselves are channel-level | Packaging |
| **Hashtags as a distinct, countable field** | Absent as a field (already possible as plain text inside Title/Description) | Confirmed NOT a distinct platform artifact (§4 of the corpus entry) — a convention for existing text, not a new field | N/A — no seam needed unless the studio wants to COUNT/validate hashtags specifically |
| **Cards** (video/playlist/channel/link, up to 5, message+teaser text, timestamp) | Absent | Yes, as a PLAN (which card, what it says, when) — the actual on-video composition is a platform/editing action, out of scope the same way a shot list's footage is | New deliverable node, shot-list-shaped (a row per card: type, target, message, timestamp) |
| **End screens** (video/playlist/subscribe/channel/link/template, up to 4, per-element timing) | Absent | Yes, as a PLAN, same reasoning as Cards | New deliverable node, same shot-list shape |
| **Automatic-chapters toggle, altered-content declaration, license/distribution, comments/ratings settings** | Absent | Mixed — these are mostly platform TOGGLES exercised at upload with no written material behind them (see the corpus entry's "Found along the way") | Arguably nowhere — see Owner decisions below |
| **Featured places** (geo-tagging) | Absent | Marginal — a factual tag, not written content | Packaging, if adopted at all |
| **Shorts remixing permission** | Absent | Marginal — a platform permission toggle, Shorts-specific | N/A likely |

### C. Channel-level and series-level artifacts (a different axis entirely)

These are real, but they belong to the CHANNEL as a whole or to a persistent
cross-episode collection — not to any one episode's project, which is the studio's
entire current scope (ADR 0029: one project is one video's job). Named for completeness,
not proposed as episode-node additions.

| Item | Covered? | Note |
| --- | --- | --- |
| Playlists (as channel objects, not the per-episode assignment decision above) | Absent | Channel-level; "other project types" / "series and episode management across projects" already named in `roadmap.md`'s later bucket |
| Channel trailer | Absent | It is itself a full VIDEO — its own project/document, not a field |
| Channel Home layout, About page, banner, channel description | Absent | Channel-level identity, a different product surface than an episode's Packaging |

### D. The wider pre-production checklist — operational and legal artifacts

Real, well-attested, and chronologically pre-shoot — but a genuinely different KIND of
artifact than anything the studio currently writes.

| Item | Covered? | Inside pre-production boundary? | Note |
| --- | --- | --- | --- |
| Call sheet (contacts, schedule, location, weather, transport, safety) | Absent | Timing-wise yes; KIND-wise, a scheduling/roster document, not writing | Genuinely boundary-questionable — see Owner decisions |
| Gear/equipment list, crew scheduling, locations, props, wardrobe | Absent | Same as above | Same |
| Legal: releases, permits, insurance | Absent | Same as above | Same |
| Sponsorship/brand-deal CONTRACT (payment, exclusivity, usage rights, kill fee — distinct from the disclosure LINE already shipped) | Absent | A negotiated legal document between two parties | Likely outside scope entirely, not just outside the pre-production boundary |
| Budget | Absent (Brief covers goals/audience, not money) | Marginal | Named only for completeness |

### E. Confirmed out of scope by existing rules (not re-litigated here)

- **Storyboard as a visual drawing** — ruled out by the visuals-are-static-frames
  directive; the shot list is the studio's declared substitute (already covered by
  `research/shot-lists-av-scripts-and-paper-edits.md`).
- **Monetization settings** (ads on/off, mid-roll placement, ad-suitability rating) — a
  platform operational setting exercised at/after publish, not pre-production writing.
- **Copyright check / Likeness detection** — automated platform scans of the finished
  video; nothing a writer prepares.
- **Visibility/scheduling controls** (private/unlisted/public, the schedule picker
  itself) — a publish-time platform action. (Distinct from the Premiere's own
  thumbnail+date FIELDS above, which are content a writer could prepare ahead of time.)
- **End-of-video subscribe/like reminders** — already covered IMPLICITLY, as ordinary
  script content (a CTA line a host says), not a separate deliverable.

---

## Owner decisions

Per the brief: boundary items are reported, not dropped. Two lists — what to build if
adopted, and what needs a boundary call first.

### Absent + clearly inside the pre-production boundary (a build candidate if prioritized)

1. ~~The community-post teaser (issue 16 itself)~~ — **BUILT, ADR 0144 (2026-08-27).**
2. ~~The Premiere page's thumbnail+date-time+countdown fields~~ — **BUILT in part, ADR
   0144:** the date-time is a Packaging field and the thumbnail is the teaser frame's
   aspect; the countdown length was deliberately left out as a platform setting.
3. Playlist assignment (which playlist this episode joins) — a small field, though it
   references a channel-level object the studio does not otherwise model.
4. Title/thumbnail A/B-test candidates — corroborates the roadmap's own
   already-named, unbuilt "candidates + length meter" row; this pass adds first-party
   platform evidence (YouTube's real "Test & compare" feature) that was not cited when
   that row was first named.
5. Category, made-for-kids declaration, age restriction, recording date/location,
   language certification, credits/mentions, featured channel links — a cluster of
   small, mostly single-field Packaging additions, none individually large.
6. Cards and End screens, planned as rows (type, target, message, timestamp) — the
   shot-list-shaped precedent already exists in the studio; no tool anywhere plans
   these ahead of the edit, so building it would be genuinely novel, not transcribed
   from a precedent tool (only from the platform's own field shapes) — flagged per the
   grounding rule that a novel feature should be named as such rather than forced
   through a "find the precedent tool" check that will not succeed.

### Absent + boundary-questionable (the owner's call, not this pass's)

1. **Call sheet, gear list, crew/location/prop/wardrobe scheduling, permits/insurance.**
   Chronologically pre-shoot, so "ends at Hand off, before the shoot" does not
   automatically exclude them by timing — but they are logistics/roster documents, not
   writing, which is a different kind of "in scope" than everything else this studio
   does. Building any of this would be the studio's first non-writing artifact.
2. **Sponsorship/brand-deal contract terms** (payment, exclusivity windows, usage
   rights, kill fee) — distinct from the FTC disclosure LINE already shipped. This is a
   negotiated legal document between the creator and a sponsor; even setting the
   pre-production boundary aside, it is arguably a different PRODUCT (contract
   management) rather than a pre-production writing artifact at all.
3. **Automatic-chapters toggle / altered-content declaration / license & distribution /
   comments & ratings settings.** These are real fields in YouTube's own upload form,
   so the brief's own rule ("every field the platform asks for is an artifact somebody
   prepared") technically includes them — but each is a TOGGLE with no written material
   behind it. Worth an explicit owner ruling on whether "an artifact somebody prepared"
   should stretch to cover a checkbox with no prose, or whether the boundary is really
   "written material," which would exclude all of these cleanly.
4. **Channel-level artifacts** (playlists as objects, channel trailer, Home layout,
   About page) — not questionable on the pre-production-timing axis, but on the
   project-scope axis: the studio's whole model is one project = one video (ADR 0029).
   Nothing here is a new pre-production QUESTION so much as a reminder that "the
   channel" is a scope the studio has never modeled at all, named in the roadmap's later
   bucket as "other project types" / "series and episode management across projects"
   but never as "the channel itself."
