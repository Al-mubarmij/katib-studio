# Assessing "export the Preview" — should the script-timed preview leave the app as a file?

**Date: 2026-08-23. Assessment, not build authority — no code touched, `INDEX.md` not touched, nothing committed.**

**The question the owner asked.** The Preview lens (`apps/studio/src/pages/editor/PreviewLens.tsx`,
arithmetic in `apps/studio/src/pages/editor/preview.ts`) plays the script through as a mockup —
a 16:9-or-declared-aspect frame with timed captions, lower thirds, quote cards, camera-angle
calls and a per-section footage-type placeholder, scrubbed against the studio's own estimated
speaking-pace clock. It is deliberately "a drawing, never a file." The owner's idea: let that
preview be **exported — "as a video and html maybe" — to benefit the team** (the editor/crew who
receive the hand-off). The owner is unsure. This is that assessment.

**Bottom line up front:** the HTML form is buildable, reuses machinery the studio already has,
and stays honestly a mockup. The video (MP4) form is technically real but disproportionately
heavy for a web app with no Electron shell, and it is the one export in this whole brief that
puts real pressure on the studio's own pre-production law — not because the CONTENT would
change, but because the FILE FORMAT itself reads as finished footage in a way an HTML mockup
does not. Recommendation: **defer both** for now; if either ships, HTML first, video not without
a direct owner decision that accepts the format risk explicitly.

---

## 1. Q1 — how real pre-production tools actually share a timed preview

Checked live, 2026-08-23 (WebSearch + direct fetch where the source allowed it; two fetches
were blocked by anti-bot 403s and are marked search-aggregated below). This was run as an OPEN
landscape pass, not a check against the owner's two guesses — the guesses (video, HTML) turn
out to map onto real forms, but a third form the owner did not name (the **hosted review link**)
turns out to be the trade's actual dominant pattern, which is the most important finding of
this section.

### The three real forms, found across every tool checked

**Form A — a hosted, server-backed review LINK (the dominant pattern for "share a timed thing
with a team").** Every professional review/previs tool checked ships this, and it is not a
downloadable file at all — it is a page on the VENDOR'S OWN SERVERS that a recipient opens in a
browser, with comments/approval state stored server-side:

- **Boords** — "Share as animatic": set the option, copy the link, send it. The linked page
  plays the animatic (with subtitles/looping/sound if enabled) and shows notes/comments in a
  sidebar; a separate **Presentation Link** is password-protectable for client review. Frame
  statuses (Approved/Revise) live on the same hosted page. [Boords Help — Sharing
  Animatics](https://help.boords.com/en/articles/1529879-sharing-animatics); [Boords —
  Export](https://boords.com/export), both accessed 2026-08-23 (the Help Center article itself
  403'd on direct fetch; content is from the search engine's cached snippet of the same page,
  so treat exact wording as high-confidence but not a verbatim quote).
- **StudioBinder** — a "live preview link", separate from its PDF export: "generate view-only
  links to keep everyone in the loop... shared with anyone else, regardless of whether they have
  their own StudioBinder account," with in-context commenting.
  [StudioBinder — Storyboarding Web](https://www.studiobinder.com/storyboarding-web/), accessed
  2026-08-23.
- **Frame.io** — Review Pages: a shared link where reviewers "add comments or annotations
  directly on specific video frames in the timeline," with a no-signup-needed option for
  external clients; explicitly used to "package up scripts, storyboards, shot lists... so
  production can hit the ground running." [Frame.io — Video
  Workflows](https://frame.io/enterprise/video-workflows); [Frame.io Legacy Support — Review
  links explained](https://support.frame.io/en/articles/1161479-review-links-explained-for-clients-legacy),
  accessed 2026-08-23.
- **Autodesk Flow Production Tracking (formerly ShotGrid)** — the VFX/animation industry's
  actual dailies/previs review tool: colour-accurate playback, side-by-side version comparison,
  and every note/annotation attached to the media in one persistent, hosted record, spanning
  "from previsualization... through modeling, animation, lighting, and compositing." [Autodesk —
  Flow Production Tracking](https://www.autodesk.com/products/flow-production-tracking/overview),
  accessed 2026-08-23.
- **Milanote** — the same shape at the lighter end: "share a secret link to any board with no
  signup required to view," comments live on the hosted board itself. [Milanote —
  Storyboarding](https://milanote.com/product/storyboarding), accessed 2026-08-23.

**Form B — a rendered VIDEO file (MP4), the portable/offline form.** Every animatic tool checked
ships this as a SEPARATE, distinct action from the hosted link:

- **Boords** — "render and share high-quality animatics — complete with subtitles and sound —
  in seconds... select Download, then Start New Render," output is MP4. [Boords — MP4
  Animatics](https://boords.com/export/mp4-animatics), accessed 2026-08-23.
- **Toon Boom Storyboard Pro** (the professional animation-industry standard) — "an animatic can
  be exported into video files or even Toon Boom Harmony scenes." [Toon Boom — Creating an
  Animatic](https://docs.toonboom.com/help/storyboard-pro-20/storyboard/getting-started/animatic.html),
  accessed 2026-08-23 (the page names the export exists but the full format/settings detail sits
  behind a separate page this pass did not fetch — flagged, not invented).
- **Wonder Unit Storyboarder** (the open-source standard, no company behind it) — exports "an
  animated GIF, or Video file complete with overlaid dialogue captions," alongside PDF contact
  sheets and Premiere/Final Cut/Avid project interchange. Named explicitly: **it does NOT offer
  a shareable link at all** — no hosted-review form, video/PDF/interchange only. [Wonder Unit —
  Storyboarder](https://wonderunit.com/storyboarder/); [Storyboarder
  FAQ](https://wonderunit.com/storyboarder/faq/), accessed 2026-08-23 (search-aggregated).
- **LTX Studio, KROCK.IO** (newer AI-storyboard entrants) — both converge on MP4 as the portable
  export, corroborating MP4 as the trade's settled video container for this job, not a
  Boords-only choice.

**Form C — a static document (PDF), the oldest and still-common form**, for the
non-time-based artifacts (the board itself, the shot list): StudioBinder's "client-ready" PDF,
Milanote's PDF/PNG/Word export, Wonder Unit's PDF contact sheet. Nobody ships a PDF as the
**timed** preview — PDF carries the boards, never the playback.

### What was explicitly checked and found ABSENT or thin

- **A self-contained, downloadable, interactive HTML file — the exact form the owner named —
  has essentially no real precedent in this survey.** One consumer iOS app ("Storyboard
  Animator") lists HTML among its export formats alongside video/PDF/images/text, but nothing
  in this pass could confirm what that HTML actually is (a static contact sheet is the likely
  read, not a scrubbable timed player) — a thin, unverified data point, not a confirmed
  precedent. Every real professional tool checked (Boords, Frame.io, ShotGrid, StudioBinder)
  gives the INTERACTIVE, timed, comment-capable experience through a **hosted link**, not a
  file the recipient downloads and opens locally. This is the honest negative result the brief
  asked for: **"most share a web link or render to video; a self-contained offline interactive
  HTML file is not how the trade does this."**
- **Screenwriting-side precedent, a different but related need**: dedicated "table read" tools
  (Table Read Studio, Screenplayer, tableread) turn a script into a **timed AUDIO** performance
  (AI voices reading the script, exportable as MP3, shareable with executives) — a different
  medium (audio, not video) solving the identical underlying problem this brief is about:
  turning a static script into something a non-writer can experience at its real pace before
  the shoot. [Table Read Studio](https://www.tablereadstudio.app/); [ScreenplayRadio — Best
  Script Readers 2026](https://screenplayradio.com/blog/best-script-readers-2026), accessed
  2026-08-23. This corroborates that "render the script to a consumable timed artifact for
  people who don't have the writing tool" is a real, repeated need across BOTH the
  storyboard/animatic trade and the screenwriting trade — not a one-off idea.

### Q1 verdict

**CONFIRMED, three real forms, ranked by how common they are:** (1) a hosted review link is the
dominant professional pattern and the one the owner did not name; (2) a rendered MP4 is the
universal PORTABLE/offline form, always offered as a distinct action from the link, never the
only option; (3) PDF remains real for the static board/shot-list, never for the timed
playback. **The owner's own third guess, an offline self-contained interactive HTML file, has
no confirmed real precedent** — it would be closest in spirit to Form A (a hosted link) minus
the hosting, which is a genuine, defensible local-first analogue to build, but it should be
named honestly as **this studio's own adaptation of the trade pattern**, not a transcription of
one.

---

## 2. Q2 — assessed against this studio specifically

### What the code actually does today (read, not modified)

- **`apps/studio/src/pages/editor/preview.ts` (511 lines) is already 100% pure, DOM-free
  arithmetic** — `previewChapters`, `graphicOverlays`, `cameraCutList`, `frameCutList`,
  `activeCaptionCues`, `seekPercent`/`seekTimeFromPercent`, `isActiveAt` are all plain functions
  of `(document, chapters, profile, wpm, seconds)` → data. Nothing here touches the DOM, a
  canvas, or a clock of its own except the injectable `PreviewPlayDriver` seam. This was written
  for testability (its own header: "no DOM"), but it is exactly the layer an export would reuse.
- **`apps/studio/src/pages/editor/PreviewLens.tsx` (564 lines) is a live React component**,
  not a static renderer: `useState`/`useEffect` own the play/pause flag, the settings-gear state
  (layer visibility, frame pick, subtitle language, four-step size), a `requestAnimationFrame`
  wall-clock driver (`wallClockDriver` in `preview.ts`), and the real browser Fullscreen API
  (`document.fullscreenElement`, `fullscreenchange`). The overlays are ordinary absolutely-
  positioned `<div>`s shown/hidden by React state, not drawn to a `<canvas>`.
- **`packages/core/src/deliverableExports.ts` already has the exact static-HTML-serializer
  shape an HTML export would extend**: `tablePage()` (a shared, self-contained page shell —
  inline CSS, `dir="auto"` per cell, no JS) and `editorHandoffHtml()` (the script plus every
  attached deliverable, one page, "Read-only — nothing here can be edited, and nothing here has
  been fact checked" stated on the page itself). Every one of these is a pure function
  producing a complete HTML string — no interactivity, no clock, no `<script>` tag anywhere in
  the file.
- **`packages/core/src/publish.ts` bundles those serializers through `PUBLISH_SERIALIZERS`**,
  a registry of pure `(context) => string` functions (its own header: "a function of the context
  and nothing else — no clock, no DOM, no store — so the same document always produces the same
  bytes"), zipped by `zipArchive()`, indexed by a generated `00-START-HERE.html` that is BOTH a
  human-readable preview page and the SHA-256 checksum manifest in one file — a real, cited
  archival pattern (BagIt's `bag-info.txt` + `manifest-sha256.txt`, RO-Crate's
  `ro-crate-preview.html` + `ro-crate-metadata.json`, confirmed in
  `research/archival-package-manifests-and-multilingual-html.md`) already collapsed into one
  file for the same reason a second, unreadable manifest file would be worse. This same page
  also states what was **deliberately held back** ("Not in this folder") — the studio's own
  honesty extension, no external precedent, and the right place for a video-export refusal to
  be stated if that is the decision.
- **One correction to the brief's own premise, stated plainly per the "owner decisions outrank
  records" rule**: no `PUBLISH_BUILDER_REVISION` symbol exists anywhere in the codebase (checked
  by grep across `packages/core/src` and `apps/studio/src`). The real versioning/determinism
  concept is `ADR 0021`'s packet engine (`packages/core/src/deliverables.ts`,
  `ProductionPacketRegistry`/`Sha256Digest`) plus the recipe/serializer split in `publish.ts`
  described above. This assessment cites the real names.
- **The studio is a plain Vite web app with no Electron shell** (`apps/studio/package.json`:
  `"dev": "vite"`, `"build": "vite build"`) — relevant to the video-export feasibility below,
  because it rules out bundling a native ffmpeg binary the way a desktop app could.

### (a) HTML export

**Feasibility.** Real and buildable, but not a drop-in fit for the existing registry's own
design principle. The registry's whole point (`publish.ts`'s own words) is "no clock... same
document always produces the same bytes" — true of every existing item because they are all
INERT markup. An interactive, scrubbable preview export is not inert: it needs a small
JavaScript player loop running in the RECIPIENT's browser after the file is opened. The real
mechanism, named: bake the SAME data `preview.ts`'s pure functions already derive (chapters,
overlay windows, camera/frame cut lists, caption cues) as one static JSON blob into the page,
then ship a small hand-written vanilla-JS player — a seek bar, a `requestAnimationFrame` clock,
show/hide of the same overlay markup already styled by `preview.css` — inlined the same way
`tablePage`'s CSS is inlined today. This is genuinely NEW work (nothing in the codebase writes
`<script>` into an exported file today), but it is bounded: the hard part — deriving what shows
when — is already pure and portable; what's missing is a second, minimal, React-free rendering
of a UI the studio has already designed and shipped once. The file's bytes are still
deterministic per document-state, so it can sit in the packet's checksum manifest exactly like
every other item; only its RUNTIME behaviour differs from its siblings, which is a real but
containable difference, not a structural break.

**Principle fit.** Strong yes, with one condition. The export would show nothing the on-screen
lens doesn't already show — the same placeholder frame, the same "a drawing — never a file"
overlay captions, the same `~` honesty labels on every clock reading. Because it stays IN
BROWSER CHROME (a page with its own visible settings/seek UI, not something a video player
would silently treat as a clip), it reads to anyone who opens it as "a tool", not "footage" —
the closest thing to Form A (the hosted review link) without needing a server, which is a
defensible local-first adaptation rather than an invented departure. The condition: it must
carry the SAME loud, page-level "this is a pre-production mockup, not the show" framing
`editorHandoffHtml` and `00-START-HERE.html` already use — because the moment content leaves
the app as a FILE sitting in someone's folder, it is read with more weight than a view inside
the writer's own tool, regardless of format.

**Team benefit.** Real, and it fills a gap the current packet does not. Today an editor
receiving a hand-off gets the shot list, captions, quote cards and on-screen text each as their
OWN separate table (`shotListCsv`/`onScreenTextHtml`/`quoteCardsHtml`/`captionsText`) — none of
them show how these layers land TOGETHER in time. A scrubbable preview is the one place that
temporal relationship becomes visible (a lower third appearing over a specific line, a quote
card overlapping a camera cut) — closer to what a paper edit or rundown communicates in the
trade (already grounded in `research/shot-lists-av-scripts-and-paper-edits.md`) than to any one
existing static table. This is a broadly-useful pre-production information need for a small
crew, not an owner-specific want.

**Recommendation: defer, not don't.** It is buildable on real, already-shipped machinery and
does not cross the pre-production line — but it is genuinely new engineering (a second,
hand-rolled rendering of the lens), not a quick win, and per the roadmap rule nothing after N10
is authorized without the owner adopting it as its own phase.

### (b) Video export (MP4/webm)

**(i) The pre-production-line question — the sharpest tension in this brief.** The studio's law
("a drawing, never a file," ADR 0024/0025) is written about CONTENT: no real footage, no
finished graphic, static template frames and slots. An MP4 built from nothing but the same
mockup content — the same placeholder frame, the same baked-in "not footage" caption, the same
`~` estimate — does not change WHAT is shown. What changes is the CONTAINER: `.mp4` is the exact
file format a finished cut eventually IS, playable in any ordinary video player, indistinguishable
by icon or file type from real footage sitting in the same folder. Boords' own MP4 export burns
captions and carries an Approved/Revise review status directly on the file because Boords' whole
user base already understands "an MP4 from this tool is an animatic" — that shared understanding
is a property of a previs-specialist tool's audience, not something that transfers automatically
to a broad creator audience or to a recipient two hops downstream (a client, an approver skimming
a shared folder) who has never seen the studio's own "drawing, never a file" language. This is a
real, non-hypothetical risk, not a manufactured objection — it is the literal risk ADR
0024/0025's language exists to prevent, and a video CONTAINER is the one format in this whole
brief that puts genuine pressure on it, even though the pixels inside would still honestly be a
mockup.

**(ii) Technical cost, named mechanisms, not hand-waved.** There is no cheap path for a browser-
only Vite app with no Electron shell:

- **Canvas + `MediaRecorder`** — the standard browser-native video-capture mechanism
  (`canvas.captureStream()` piped into `MediaRecorder`) requires the composited frame to exist
  as a `<canvas>`. The Preview lens draws with ordinary DOM/CSS (absolutely-positioned `<div>`
  overlays, real typography, `dir="auto"` bidi), not a canvas — so this mechanism needs a SECOND
  rendering pipeline that redraws the same layout, typography and bidi handling with canvas
  drawing calls, duplicating `PreviewLens.tsx`'s logic in a second implementation the studio
  would then have to keep in sync forever — the exact "two implementations of one surface"
  problem ADR 0046/`patterns.test.ts` exists to catch, applied to a new place.
- **`getDisplayMedia()` (screen/tab capture)** — real, and avoids a second canvas pipeline, but
  it is a live, permission-gated, non-headless recording of whatever is on screen: it needs a
  user to sit through real time watching the preview play, captures browser/OS chrome unless
  carefully cropped, and cannot be triggered as a background "export" action the way every other
  publish item in this studio is (an instant, deterministic string function).
- **Headless render + ffmpeg** — the mechanism real template-driven video tools (Remotion, and
  almost certainly Boords/LTX/KROCK under the hood) actually use: load the page in a headless
  Chromium, capture frames (screenshot loop or the DevTools Protocol's screencast), stitch with
  ffmpeg. This is the ONLY mechanism that doesn't require a second rendering pipeline — but it
  needs either a native ffmpeg binary (which a plain Vite web app has nowhere to bundle; this
  would need an Electron shell the studio does not have) or `ffmpeg.wasm` (a multi-hundred-
  megabyte WASM payload, slow and memory-heavy for anything beyond short clips, historically
  fragile in-browser) — either way a large, disproportionate new dependency for a pre-production
  tool whose every other export today is a sub-second, dependency-free string function.
- Render time itself scales with the script's own runtime — a ten-minute video's mockup would
  take real wall-clock minutes to render, a genuinely different cost shape from every other
  export in the app.

**(iii) Worth it versus the HTML form?** No, not now. The HTML form reaches the same "see the
overlays land in time" benefit reusing machinery the studio already has (the pure `preview.ts`
layer, the `tablePage`/`editorHandoffHtml` static-page pattern, the packet's own checksum
manifest), stays unambiguously "a drawing" because it never leaves browser chrome, and needs no
new heavy dependency. The video form adds a large, disproportionate engineering cost (a second
render pipeline or a multi-hundred-MB dependency this app has no natural home for) for a benefit
— "the editor can play it in an ordinary video player instead of a browser tab" — that is
marginal, since every recipient of an HTML hand-off page already has a browser open to read the
rest of the packet. It is also the one form that measurably works against the studio's own
pre-production law by format alone, independent of content.

**Recommendation: don't build now; not a permanent never.** The mechanism is real (headless-
render-plus-ffmpeg is exactly how the trade's own template tools do this), so it is not
fantasy — but it is disproportionate to the benefit today, and it is the single item in this
whole assessment that needs the owner to explicitly accept a real, named principle risk before
anyone builds it, not just a resourcing decision.

---

## 3. Bottom line for the owner

Exporting the Preview is not a bad idea, but it is two different ideas of very different weight
wearing one name. **The HTML form is worth taking seriously**: it reuses machinery the studio
already ships (`preview.ts`'s pure derivations, the `tablePage`/`editorHandoffHtml` static-page
pattern, the packet's own checksum-manifest index page), it never stops being visibly "a
drawing" because it stays inside browser chrome rather than becoming an ordinary video file, and
it fills a real gap — nowhere in today's hand-off packet can an editor see the overlays land
together in time the way this would show them. **The video form is a genuinely real, named
mechanism (headless-render-plus-ffmpeg, the same thing tools like Remotion and, almost
certainly, Boords do) but it is disproportionately heavy for a plain web app with no Electron
shell, and — this is the one point that matters most — it is the single export in this whole
brief whose FILE FORMAT itself, independent of its honest mockup content, risks being mistaken
for finished footage two hops downstream from the writer, which is exactly what the studio's own
"a drawing, never a file" law exists to prevent.** My recommendation is to defer both rather than
build either now — nothing after N10 is authorized without the owner adopting it as its own
phase — but if the owner wants to move on this at all, build the HTML form first and treat the
video form as a separate, later decision that needs the owner to explicitly weigh the format
risk above, not a decision this document is making for them. What the owner still needs to
decide: (1) whether either form is worth a build slot at all right now, given N10 already closed
the sequence; (2) if the HTML form goes ahead, whether it lands as a new `PUBLISH_SERIALIZERS`-
adjacent item in the existing Hand-off packet (gated on `isSpokenSurface(format)`, the same
per-Format-data rule the shot list and captions already use) or as a separate export action off
the Preview lens itself; and (3) whether the video form should be ruled out on the format-risk
argument above, or the owner judges that risk acceptable with strong enough on-frame disclaimer
burn-in — that judgment call belongs to the owner, not to this research pass.
