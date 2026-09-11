# Broadcast rundowns beyond front-time, production-status vocabulary, and script delivery marks

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounded P7. Broadcast rundown views and item status, and the typed delivery/breath/emphasis/cue marking convention (NPR Training, DINFOS, teleprompter guides): a slash/underline span with no identity or detach state (closer to a TextMark than an anchored record); "breath" and "pause" are one mark, "cue" is a comment, "emphasis" needs a voice other than underline (reserved by formatting). Checked 2026-08-22.

_New corpus entry, checked 2026-08-22, for the P7 grounding pass
(`../../_archive/2026-09-11/p7-grounding-2026-08-22.md`). Extends but does not edit
[`timing-runtime-and-position.md`](timing-runtime-and-position.md) (front-time/position,
already CONFIRMED) and
[`shot-lists-av-scripts-and-paper-edits.md`](shot-lists-av-scripts-and-paper-edits.md)
(per-row vs per-scene attributes, already CONFIRMED) — this entry covers what those two did
not: a rundown's STATUS/asset columns, a real production-status vocabulary for a
readiness grid, and script delivery-marking conventions (pause/breath/emphasis) for a
teleprompter read. Also sits beside
[`bottom-panels-across-studios.md`](bottom-panels-across-studios.md) (where a rundown/
readiness instrument belongs) and
[`video-player-and-preview-patterns.md`](video-player-and-preview-patterns.md) (the
adjacent script-timed-preview grounding, same date)._

## 1. What else a real rundown carries, beyond Front/Back Time

Front Time and Back Time (the cumulative running-clock columns) were already confirmed in
`timing-runtime-and-position.md`. This pass checked the REST of a rundown row: **Slug**
(the story's short title) and **story type** are the other universal columns [Essentials
ENPS 5 Training Guide](https://nccnewslinks.syr.edu/wp-content/uploads/2012/07/ENPS-5-Essentials.pdf),
[NBCU Academy — News Package, Rundown, B-roll](https://nbcuacademy.com/news-rundown-terms-lingo/).
**Status**, in real rundown software (ENPS/iNEWS/Cinegy), reads as on-air readiness for
a LIVE desk — whether the script and its attached media are ready to go to air right
now — which is explicitly a live-production concept, not a pre-shoot planning one; the
phase item's own wording ("a planning table, never a live desk") already anticipates
this mismatch, and it is CONFIRMED here rather than assumed. **Linked assets** attach to
a rundown item through the **MOS protocol** (Media Object Server): "a story can be
moved, and all the clips, stills, and CGs used in that story will automatically be moved
with it" — media pointers are embedded as item references, synced without manual data
entry [Avid — Using MOS and ENPS with Thunder](https://resources.avid.com/SupportFiles/attach/Using_mos_and_enps_with_thunder_rev_c.pdf),
[We Are Falcon — How MOS Protocol Connects Rundown Software](https://wearefalcon.tv/how-mos-protocol-connects-rundown-software-with-newsroom-and-automation-systems/),
[Grokipedia — Media Object Server](https://grokipedia.com/page/media_object_server).
**Verdict: CONFIRMED.** The studio's own `MaterialPassageLink` (`document.ts:255-260`,
ADR 0020 — an exact link from a manuscript passage to a Material) is the structural
equivalent of a MOS item reference: both bind a piece of media to a specific place in
the running order/script, both travel with the item, and both are read rather than
re-entered. The one honest gap: real "status" is a live on-air flag with no
pre-production analogue in this studio, so a pre-shoot rundown needs its OWN, differently
-scoped status — see the P7 spec's per-feature fork on this.

## 2. Production-status vocabulary, for a "ready / hold / not-yet-made" grid

Checked against VFX/animation production-tracking practice, since ANIM-003's own Atlas
wording ("existing representation, reusable hold, or named not-yet-made placeholder") is
closest to a shot/asset STATUS board, not a rundown. **CAVE Academy's own published
status list** (industry training material reflecting ShotGrid/Flow-family conventions)
names, among others: **WAITING TO START**, **READY TO START** ("we have all the info we
need to begin the element"), **ON HOLD** ("our internal supe team or the client has
asked us to pop the element on hold"), **WORK IN PROGRESS**, through to **APPROVED**/
**OMIT** [CAVE Academy — Production Statuses](https://caveacademy.com/wiki/production/production-statuses/).
Autodesk's own Flow (formerly ShotGrid) documentation and Netflix's partner-facing Flow
guide corroborate that named, small, per-studio status vocabularies are the universal
mechanism, with delivery-specific statuses elsewhere named **Open / In Progress /
Delivered** — a THIRD wording for the same shape [Autodesk — Tracking statuses for
client-side productions](https://help.autodesk.com/cloudhelp/ENU/SG-Tutorials/files/SG_Tutorials_tu_tracking_statuses_html.html),
[Netflix Partner Help — Navigating Flow Production Tracking](https://partnerhelp.netflixstudios.com/hc/en-us/articles/15978795859475-Navigating-Flow-Production-Tracking-fka-ShotGrid).
**Verdict: CONFIRMED that a small, named, per-production status vocabulary is standard**
practice; **REFUTED that any one exact wording is the industry standard** — three real
tools use three different words for close to the same three ideas, which is itself
evidence for keeping this studio's own vocabulary as pack DATA (ADR 0002) rather than
copying one tool's exact labels.

**One honest mismatch, worth flagging plainly.** None of the surveyed vocabularies has a
status that means what the Atlas's own **"reusable-hold"** appears to mean: an asset
that already exists SOMEWHERE ELSE in the project and could be reused here, as opposed
to paused work (which is what every real "on hold" status means — CAVE Academy's own
definition above is explicitly about PAUSED WORK, not an existing reusable asset). The
closer real concept is a **stock-footage / library-asset bin** — an inventory of
material available for reuse, kept separate from a shot's live status — which is a
different UI idea (a library, not a status value) from "hold." This is flagged, not
resolved, in the P7 spec.

## 3. Script delivery marks — pause, breath, emphasis, for a teleprompter read

Checked against broadcast-journalism training material and teleprompter practitioner
guides, since no corpus entry yet covered how a real script marks ITS OWN text for
delivery (as opposed to `pronunciation-guides.md`'s coverage of how a WORD is marked for
pronunciation, a different, already-confirmed convention: CAPS-for-stress in a
respelling, BBC/AP). Three converging, independent source families:

- **NPR Training**, the trade's own current-day training material: "Marking scripts can
  help you sound more natural on the radio" [NPR Training](https://www.npr.org/sections/npr-training/2025/09/29/g-s1-90460/how-marking-scripts-can-help-you-sound-more-natural)
  (fetch of the full page 403'd/timed out; the finding below is corroborated by the
  independent sources beside it, so it is not relied on alone).
- **DINFOS** (the U.S. Defense Information School's own Broadcast Writing Style Guide) and
  **schooljournalism.org**'s D.C. Public Schools CTE radio curriculum, "Human Voice:
  Marking Copy" — both named via search, direct fetch blocked (403/military-domain), so
  held at search-aggregated confidence, matching this same pass's honest handling
  elsewhere (`video-player-and-preview-patterns.md` did the same for Elgato's page).
- **Practitioner guides**: [Teleprompter.com — How to Write a Script for a
  Teleprompter](https://www.teleprompter.com/blog/how-to-write-a-script-for-a-teleprompter),
  [SyncedCue — How to Write a Teleprompter Script](https://syncedcue.com/blog/how-to-write-a-teleprompter-script/)
  (fetch 404'd; retained via the search summary), [Ikan — Teleprompter Best
  Practices](https://ikancorp.com/teleprompter-best-practices/).

**CONFIRMED, ≥3 independent source families agreeing:**

- **Pause**: a single **`/`** marks a short pause (one beat); a double **`//`** (some
  sources: `///`) marks a longer pause, ahead of a new section or full stop. The trade's
  own name for marking a script this way is **"woodshedding."**
- **Emphasis / stress**: **underline** the word(s) needing stress — the single most
  consistent mark across every source, including broadcast style guides that otherwise
  differ on everything else.

**CONFIRMED but lower-confidence (2 source families, not 3+):**

- **Pace/pitch**: an arrow (up/down) or a bracketed direction such as `[SLOW]` marks a
  tempo or pitch change.

**A genuine negative result, worth stating plainly:** no source treats **breath** as a
mark visually distinct from **pause** — every source that mentions breath describes
marking the SAME pause points and reading them, at delivery time, as breath
opportunities. "Breath" and "pause" are one mark read two ways in the trade, not two
marks. The P7 phase item's four-way naming ("delivery/breath/emphasis/cue") likely
overcounts the real number of distinct marks; the spec treats this as a real finding to
weigh, not something to silently correct.

**The mechanism-level finding that matters most for the studio's own architecture:**
every source describes the SAME thing — **a typed character (`/`) or a text decoration
(underline) applied directly to the script's own words by the person who will read
it** — never a structured record with an identity, a lifecycle, or a detach state. That
is a materially different shape from this studio's five anchored-record families
(comments, source links, screen notes, shot rows, do-not-translate — all `RangeAnchor`-
based, all quote-and-context re-anchored, all with a `.ktb` identity claim) and a much
closer match to the SIX **`TextMark`** spans (ADR 0035 + its strikethrough addendum) —
offsets into the plain string, no detachment concept, dropped in silence if the text
under them is deleted. See the P7 spec (`../../_archive/2026-09-11/p7-grounding-2026-08-22.md`,
feature C) for the architecture recommendation this produces.

## Found along the way

- Real rundown software's MOS-based asset attachment (§1) independently corroborates
  this studio's own `MaterialPassageLink` design (ADR 0020) rather than suggesting
  anything new — worth keeping as a confirmed precedent for future Materials work, not
  only for P7.
- The delivery-emphasis convention (underline, §3) is the SAME visual convention this
  studio already assigns to a writer's own formatting underline (ADR 0035 §4) and to two
  anchor-mark underlines (source-passage, do-not-translate). A delivery-emphasis mark
  reusing underline would collide head-on with marks the studio has already spent two
  ADRs (0028, 0035 §4) keeping apart. Flagged in the P7 spec as a must-not-collide
  finding for the marks ladder (`apps/studio/src/pages/editor/canvas/marks.css`).
- CAVE Academy's status list (§2) is considerably richer than a 3-state grid (it separates
  prep/WIP/version/tech-check/client/publish phases) — useful precedent if the studio
  ever wants a fuller production-tracking surface, but the phase item's own 3-state ask
  (ready / hold / not-yet-made) is deliberately smaller, and rightly so per ADR 0004 (a
  studio that ships no fake scores should not import a 15-state pipeline it cannot back
  with real production data).
