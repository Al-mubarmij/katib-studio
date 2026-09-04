# Shot lists, AV scripts, and paper edits — what row is the unit, really?

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** checked ADR 0025's own granularity claim against its own cited sources and refuted it: a classic camera shot list is one row per SHOT (Purchase College SUNY, Cleveland State, CUNY City Tech, StudioBinder — all agreeing on shot size/angle/movement, which this studio still correctly declines to invent); a two-column AV script is one row per SYNCHRONIZED MOMENT/BEAT (Celtx's own words: "every row should represent one synchronized moment"); a documentary paper edit is one row per QUOTE/SOUNDBITE, keyed to the raw transcript rather than to the finished outline at all (reduct.video). **None of the three ties a row to a whole outline section** — corroborated by an independent QA pass two days earlier finding the identical defect from the camera-shot-list side ("a section is not a shot"). Wikipedia's "Documentary editing" article is a dead end (it is about archival-document editing, not film). Also carries the BFI/Channel-4/Getty/WGBH archive-sourcing and duration findings, kept though out of scope for the granularity question itself. Checked 2026-08-20; **as shipped** (ADR 0025 addendum, de-personalization #4) — the entry's dated "As shipped" section records what the refutation built: one row per writer-marked passage on the durable-range substrate, the camera boundary kept, delivery re-homed per-section. **UI and presentation section added 2026-08-21** (the visual/layout angle the granularity pass never covered, for the owner's "the shot list looks weird" report): the standard shot-list form is CONFIRMED a numbered table grouped by scene with an optional thumbnail column and drag-to-reorder (StudioBinder, Boords, classic templates) — so the table shape is standard-correct — but no surveyed tool draws EMPTY scene groups or squeezes the table into a narrow pane; the studio read finds the shot list is its ONLY content table (every sibling deliverable is a reflowing card/list, and the closest analog — Shorts export — solved the same anchored-passage data as cards showing only marked sections), that the empty section groups on a fresh project are a DELIBERATE ADR-0025-addendum tradeoff to keep per-section Delivery always settable (so launcher item #7 must re-home Delivery, not just hide groups), that a fixed 7-column table scrolls sideways in the dock-narrowed middle pane, and that `display:flex` sits on the app's only `colSpan` `<th>` (verify-first). Separates the known #7 empty-groups clutter from four distinct owner-decision items. **"Which attributes are per-row and which per-scene" added 2026-08-21**, on the owner's live question whether per-section Delivery should instead follow the marked passage: camera shot lists have no delivery/mode column at either grain (a moot negative result); an AV script's audio-column content is a per-row fact by construction (re-checked against Celtx directly, with a correction — Celtx never uses VO/SOT notation, that vocabulary is broadcast-newsroom, not AV-script); broadcast rundowns' closest analog, story type/format (PKG/VO/SOT/LIVE/Reader), is a per-item fact everywhere attested (one claim about ENPS held at lower confidence, one source treats Type as non-essential); and no surveyed tool documents an editable control living in a scene/group header (negative result, not proof of absence). Synthesis: the same "no form ties this to a whole section" pattern the original entry found for row count extends to the Delivery attribute — trade-supporting the owner's instinct — but ADR 0025 addendum's per-section grain was chosen for a real, undisputed engineering-continuity reason (preserving `FR-U264`'s already-shipped one-marker-per-section canvas gutter, `documentDeliverables.ts:60-65`), not a trade-convention claim, so this research feeds the B9(2) owner decision rather than settling it. Also flags `FEATURE-REGISTER.md:165`'s `FR-U264` BOUNDED text as stale (still says "stored as a field on `ShotRow`", true before the addendum, not after). **Extended 2026-08-22** for the script-timed preview grounding: `ShotRow.delivery`'s existing `delivery.to-camera`/`-1`/`-2` pack ids are already the "main / cam 1 / cam 2" angle list a multicam-style switcher needs — detail in [Video player controls, scrubbing, and overlay mechanisms](video-player-and-preview-patterns.md). **Extended again 2026-08-22** for the Preview lens's owner-decided configurable default frame: Boords' own storyboard templates carry "Shot type and framing" per individual FRAME (fetched directly), confirming per-frame footage-origin tagging is real storyboard practice at the same per-row grain this entry already found for StudioBinder's "Shot Type" column — so `ShotRow.footageType` is already the right field, no new data needed, only a new reader (`frameCutList`, mirroring the camera-angle cut list above). Full detail in [Preview lens — UX v2 grounding, §3a](../reference/preview-lens-ux-v2-grounding-2026-08-22.md#3a-making-it-configurable--grounded-not-invented).

_Checked 2026-08-20, for the Shot list deliverable audit (ADR 0025). Read before touching
the shot list's granularity — this settles what "one row" is supposed to mean in each of the
three forms the trade actually uses, which turns out NOT to be the same answer for all three._

## The question

`documentDeliverables.ts`'s shot list is one row per script SECTION (`shotListRows`, mapping
`doc.sections` 1:1), and ADR 0025 defends that shape as "the two-column AV script and the
documentary paper edit… the forms that really are one row per script beat." This entry checks
that claim against the sources ADR 0025 itself cites, plus the classic camera shot list for
contrast, and asks one question only: **at what granularity is a row, in each of the three
named forms?**

## Three forms, three different answers — and none of them is "one row per outline section"

**1. The classic camera shot list — one row per SHOT.** Real production paperwork, not just
templates: Purchase College SUNY's shot list has columns for setup number, sub-shot number,
subject, shot size, camera, angle, movement, equipment, mic position, lens, sound, notes, take
number, setup time and estimated shoot time
([purchase.edu](https://www.purchase.edu/live/files/3701-dn-shot-list-v18pdf)); Cleveland
State's student form carries shot number, shot size, angle, movement and notes under a
scene/location header
([csuohio.edu](https://artsandsciences.csuohio.edu/sites/default/files/Filmsourcing_Camera_Shot_List_v1.1.pdf));
CUNY City Tech's fuller version adds interior/exterior and time of day
([citytech.cuny.edu](https://openlab.citytech.cuny.edu/culminationproject/files/2018/02/Filmsourcing_Shot_List-ADVANCED_v.1.0.pdf));
StudioBinder — a vendor, not a standards body — lists scene number, shot number, description,
shot size, angle, equipment, movement, lens, frame rate, cast and notes
([studiobinder.com](https://www.studiobinder.com/blog/how-to-make-a-shot-list/)). **The scene
is a grouping ABOVE the row; the row is one shot.** Every one of these sources agrees on shot
size, angle and movement as the near-universal columns — the exact camera-department
information this studio correctly refuses to invent, because it knows the script and nothing
about the camera (ADR 0025's own reasoning here is sound and untouched by this entry).
The Evergreen State College teaching page is explicit that a shot list "should be as detailed
and specific as possible," breaking a script's broad description into "granular, numbered
shots" — its own worked example turns one script line ("Close ups of lens elements") into two
separate granular shot-list rows
([helpwiki.evergreen.edu](https://helpwiki.evergreen.edu/wiki/index.php/A/V_Two_Column_Script_and_Shot_List)).

**2. The two-column AV script — one row per SYNCHRONIZED MOMENT/BEAT, not per scene.**
This is the form ADR 0025 actually names for this studio's shot list, and it is the one that
matters most here. Celtx's own guide — the exact source ADR 0025 cites — states the grain
directly: **"Every row should represent one synchronized moment of the finished video,"** and
"for every audio moment, decide what the viewer should see. These must connect directly and
there should be no room for ambiguity… every audio moment gets matched to a visual moment in
the row across from it"
([blog.celtx.com](https://blog.celtx.com/essential-av-script-template-for-better-video-scripts/)).
That is a beat/moment grain — closer to a sentence or a clause than to a whole outline section.
StudioBinder's own AV-script piece (title only fetched via the corpus's existing citation,
not re-verified line-by-line here) is cited by ADR 0025 alongside Celtx for the same
two-column concept. The Evergreen State College page (also cited by ADR 0025) calls the
two-column script "a 1:1 description of exactly what the viewer will see and hear" — and
draws its own three-way granularity distinction in one place: the **script** may use "broad
descriptions to allow the reader to use their imagination," the **shot list** must be as
granular as possible, and the **two-column AV script** sits between them at 1:1 sync. None of
the three is "one row per outline heading."

**3. The documentary paper edit — one row per QUOTE/SOUNDBITE.** A paper edit is "a process in
which you review transcripts, identify the quotes you'll want to use, and lay out the story
using the dialogue… the final product… consists of quotes from the transcripts, arranged in
order," where "each quote also references its source video and timecode, and may have
additional notes (like the accompanying visuals, b-roll, or music)"
([reduct.video](https://reduct.video/blog/paper-edits-for-documentary-filmmakers/) — a
transcription-software vendor's own blog, so read as trade description rather than a
standards body, same posture this corpus already takes toward StudioBinder and Caption Easy).
The unit is a soundbite, which in a talking-head documentary is routinely a sentence or two —
again well under a whole outline section, and **not tied to the writer's own outline structure
at all**: a paper edit's rows come from where the USABLE QUOTES fall in the raw transcript, an
axis that has no necessary relationship to how the finished narration is later organized into
sections.

**Dead end, kept so it is not re-fetched:** Wikipedia's "Documentary editing" article is about
the ARCHIVAL-document editing process (selecting and annotating historical documents for
publication), not film/video editing at all — it says so itself via a disambiguation note. It
has nothing on shot lists, paper edits or script breakdown. Do not cite it for this question.

## The honest verdict

**Refuted:** ADR 0025's granularity claim — that "one row per section" is what an AV script or
a paper edit "really is." Read for grain rather than for the two-column CONCEPT, none of the
three forms surveyed here, including the two ADR 0025 itself cites, ties a row to a whole
outline section. The two-column IDEA (video and audio as separate, independently-authored
tracks) is correctly attributed to Celtx/StudioBinder and stands; the ROW-GRAIN claim built on
top of it is not supported by either source once checked at this level of detail.

**Confirmed, and worth keeping because it is still correct:** the boundary ADR 0025 drew
against the classic CAMERA shot list is right and is untouched by this finding. Shot size,
angle, movement, lens and take are camera-department information a writing studio genuinely
has no basis to invent, and every classic-shot-list source agrees those are its defining
columns. The mistake is not "AV script vs. camera shot list" — that choice stands. The mistake
is applying the outline's own section boundary as the row boundary, when none of the cited
forms uses the outline as its grain at all.

**Corroboration already in this repository, from a different angle, two days earlier:** the
independent production-run QA pass found the identical defect from the classic-shot-list
literature rather than the AV-script one: "a section is not a shot… a two-and-a-half-minute
montage of perhaps twenty or thirty shots, described in one sentence, on one line… It is not a
shot list, and nobody could shoot or schedule a day from it," citing the same Evergreen State
College page
(`../reference/production-run-2026-08-18-review/production-run-2026-08-18-package-qa.md:560-572`).
That pass also measured the practical cost of the current shape even at coarse grain: two of
seven columns mostly empty (Source blank on 6 of 8 rows, Notes on 5 of 8) — more rows at the
wrong forced grain would not by itself fix a fill-rate problem; who decides where a row exists
is the more load-bearing question than how many rows there are.

## Found along the way, kept because a pass that reads ten sources and keeps one throws nine away

- **Duration is not optional for archive-heavy, non-scripted pieces**, for reasons with real
  costs attached: the BFI's own rate card charges per second for archive footage licensing —
  "£840 for the first 60 seconds and £14.00 per second thereafter" for single-country TV over
  five years
  ([bfi.org.uk](https://www.bfi.org.uk/archive-content-sales-licensing/archive-footage-sales/archive-footage-licensing-rates));
  the Channel 4 / DPP delivery spec caps lower-resolution material at "25% of the programme's
  total duration," which is unenforceable without per-item durations
  ([channel4.com](https://assets-corporate.channel4.com/_flysystem/s3/documents/2023-03/ProgrammeDeliverySpecificationFile_DPP-Channel4_v5.2.pdf)).
  This studio's shot list has no duration column at all. Out of scope for this granularity
  question, but a real, separately-citable gap for whoever picks up the shot list next.
- **Archive sourcing is a whole job the current "Source" column cannot represent**: a real
  archive request needs an agency, an item reference, in/out timecodes, territory, term and
  media, and clearance of every separate rights holder in frame — Getty warns a single clip can
  carry "copyright, talent, music, speeches, trademarks, artwork" as separate rights
  ([gettyimages.ae](https://www.gettyimages.ae/rights-and-clearance)); WGBH's own licensing
  desk asks researchers to "identify the series, program and actual shot" and "give us in and
  out timecode" ([wgbhstocksales.org](https://wgbhstocksales.org/licensing/)). A one-line free
  text field cannot carry this; not this studio's problem to solve, but worth knowing the "Source"
  column is a pointer for a human to start from, never a cleared credit.
- **A "Combined Continuity and Spotting List"** is the actual POST-production document
  (frame-accurate timecodes, full dialogue, scene descriptions, music cues) that this studio's
  "editor handoff" is sometimes mistaken for; it is explicitly a pre-production package instead
  and should never be sent as the other thing
  ([captioneasy.com](https://captioneasy.com/combined-continuity-and-spotting-list/) — a
  commercial service, treated as trade description, not a standard).

## As shipped (2026-08-20; ADR 0025 addendum, de-personalization item #4)

The refutation drove the build. `Deliverables.shots` became an anchored `ShotRow[]` on the
durable-range substrate — **one row per writer-marked passage** (`anchor.quote`), zero-to-many
per section, in script order — closing the "who decides where a row exists" question in the
writer's favour. The camera-department boundary this entry confirmed was kept: the studio still
invents no shot size, angle, lens or take. The duration gap this entry flagged ("Found along the
way") is still open and still out of scope — no duration column was added. Delivery (`FR-U264`)
was re-homed to a per-section `deliveries` map, preserving the canvas gutter marker; per-passage
delivery and a canvas voice for shot passages are named as deferred in the ADR addendum.

## UI and presentation (audit 2026-08-21)

_The entry above settled ROW GRANULARITY (what one row represents). This section is a separate
angle it never covered: the VISUAL/LAYOUT form — how a shot list should be LAID OUT and PRESENTED
— checked because the owner reported the shipped shot-list view "looks weird." Read-only audit at
HEAD `7ccd8b0`; the live look-pass in the running app is the owner's. Sources for the convention
are dated below; the "current studio" reads carry file:line evidence._

### The convention — what a shot list looks like in real tools

**A shot list's standard visual form is a NUMBERED TABLE, grouped by scene, one shot per row,
with a near-universal OPTIONAL image/thumbnail column and drag-to-reorder that auto-renumbers.**
This is consistent across the vendors this corpus already cites (reused, not re-bought) plus a
short presentation-only pass:

- **StudioBinder's shot-list builder** — a customizable column-based table: columns (Scene #,
  Shot #, Subject, Description, Camera, Shot Size, Shot Type, Movement, Equipment, Lens, Special
  Equipment) can be "enabled or disabled on-the-fly"; shots carry an **uploadable image column**
  ("Easily upload images to your shot list… make storyboards and slideshows"); shots are **grouped
  by scene** and — the load-bearing detail — a scene is populated ON DEMAND ("select a scene and
  start adding shots"), not pre-drawn empty; **drag-to-reorder auto-updates the shot number**
  ([studiobinder.com, customization/interface](https://www.studiobinder.com/blog/shot-lists-complete-customization-intuitive-interface/);
  [studiobinder.com, reorder support](https://support.studiobinder.com/en/articles/1458619-how-to-reorder-shots-in-shot-lists-storyboards);
  [studiobinder.com, shot-list-storyboard](https://www.studiobinder.com/shot-list-storyboard/), all checked 2026-08-21).
- **Boords** — "a shot list is a **numbered table**. Each row represents one shot. Columns
  typically include scene number, shot number, shot size, camera angle, lens, movement,
  description, equipment"; 14 toggleable columns; you toggle between the storyboard (drawn panels)
  and the shot-list (column table) view of the same data
  ([boords.com, shot-list template](https://boords.com/shot-list-template), checked 2026-08-21).
- **Classic printable templates** (the paper form the earlier entry's Purchase College / Cleveland
  State / CUNY / Evergreen sources back) — tabular, A4/Letter landscape, scene heading ABOVE the
  numbered rows, "single-page per scene where possible"
  ([typecalendar](https://www.typecalendar.com/shot-list.html),
  [boords template](https://boords.com/shot-list-template), checked 2026-08-21). The scene is a
  grouping above the row; the table itself is a full-width surface.

**Verdict — CONFIRMED for the shape, with two things NONE of the surveyed tools do.** The studio's
choice of *a table grouped by section with a per-section banner* is the standard shot-list form and
is **not** where the weirdness comes from. But (1) **no surveyed tool draws EMPTY scene groups by
default** — scenes populate on demand; and (2) every surveyed tool renders the table as a **full-width
work surface**, not squeezed into a narrow side-docked pane. The near-universal **image/thumbnail
column** is the one standard column the studio omits — defensibly, since the studio holds words not
pictures (the "static template frame / slot" rule), and it already expresses that slot elsewhere
(`ShortFrame`, the quote-card frame in `ScreenNotesView.tsx`); noted, not a defect.

### Current studio vs the convention

**1. The shot list is the studio's ONLY content table; every sibling deliverable is a reflowing
card/list.** Overview is `<ul class="dl-overview">` (`DeliverablesView.tsx:175`), Captions an
`<ol class="dl-cues">` (`:498`), Pronunciation a CSS-grid `<ul class="dl-terms">`
(`:541`, `deliverables.css:307-317`), Shorts export a card `<ul class="dl-shorts">` + preview frame
(`:668`), on-screen-text / quote cards a card `<ul class="dl-notes">` + preview frame
(`ScreenNotesView.tsx:178`). The only `<table>` in the whole app besides the shot list
(`DeliverablesView.tsx:282`) is Preferences' keyboard-shortcut REFERENCE
(`PreferencesWindow.tsx:437`) — a key/action reference, not writer content. So a table is *externally*
correct for a shot list (convention above) but *internally* foreign to this studio's house style,
which is why the execution problems below read louder than they would in StudioBinder.

**2. The studio's own closest precedent solved the same problem WITHOUT a table and WITHOUT empty
groups.** The Shorts export (`shortRows`) is the same kind of data — anchored writer-marked passages
grouped in script order — and it shows **only marked sections** as cards (`rows.length === 0` →
"Nothing marked yet"; `DeliverablesView.tsx:662-665`), never an empty group. The shot list instead
draws **every** section as a panel-tinted banner plus a "No shots marked in this section yet." row
whenever the profile declares delivery marks — which the shipped YouTube profile does (7 of them,
`packages/packs/src/deliverableSpecs.ts:301-308`) — through the view's `entries.length > 0 ||
hasDelivery` gate (`DeliverablesView.tsx:233`). Note the empty groups are added in the **VIEW**:
`shotListRows` in core already omits sectionless-and-markless sections
(`documentDeliverables.ts:993-1028`). Crossed with the seeded Hook/Context/Payoff/CTA sections on a
new project (see the "seeded section templates" corpus entry), a brand-new script shows four empty
banners + four "No shots" rows + four Delivery selects before a single mark exists.

**3. This empty-group behavior is DELIBERATE, not an accident — which is why it needs an owner
decision, not a bug fix.** ADR 0025's addendum states it in words: "A section with no marks shows
its banner and 'No shots marked in this section yet'… When the production declares no delivery
vocabulary, only sections that actually carry a mark appear" (`decisions/0025-…md:274-279`). The
reason given is that per-section **Delivery must always be settable**, and the banner is where the
Delivery `<select>` lives. So the empty-group clutter and always-settable Delivery are the same
decision: hiding empty groups (the launcher's planned item #7) also has to **re-home the Delivery
control**, or that capability is lost. `git blame` puts the CSS and the gate in commit `26fbe9f`
(the #4 addendum phase itself), not a later hand-edit — so under "owner decisions outrank records"
this is a recorded-phase decision, correctly changed only by adopting #7, never reverted silently.

**4. A fixed 7-column table is squeezed into the dock-narrowed middle pane and scrolls sideways.**
`.dl-table` sets `min-inline-size: 44rem` with `.dl-table-scroll { overflow-x: auto }`
(`deliverables.css:178-187`); the deliverable views render in the middle canvas pane, which the
studio's own CSS notes is "narrowed by the two side docks" (`deliverables.css:322-324`). Seven
columns of text inputs and `<select>`s at a 44rem floor therefore cramp and scroll horizontally in
a way the reflowing card/grid siblings (which use container queries — `deliverables.css:313` for
`.dl-term`, the `.dl-shorts` container-query note at `:322`) never do. The addendum's own review
recorded "horizontal overflow on all seven nodes at desktop and at 700px" as a checked concern
(`decisions/0025-…md:181`). Standard shot-list tables are full-width work surfaces; this one is not.

**5. `display: flex` is applied to a `colSpan={7}` `<th>` — the app's only colspan cell, and a
fragile table combination to verify in-browser.** The section banner is
`<th scope="colgroup" colSpan={rowColumns=7} class="dl-shot-group__head">`
(`DeliverablesView.tsx:300`) and `.dl-shot-group__head` is `display: flex; flex-wrap: wrap;
align-items: baseline` (`deliverables.css:217-224`). Setting a flex/grid inner display on a spanning
table cell is a known-fragile combination (whether the cell still spans all columns is
browser-dependent); it is worth the owner's visual pass checking FIRST whether the banner actually
spans the table and seats the right-aligned Delivery (`margin-inline-start: auto`, `:232`) where
intended. If it misrenders, that is a concrete instance regression from `26fbe9f` — a plain fix, not
a design change. Incidental, harmless: `dl-shot-table`, `dl-shot-empty`, `dl-input` are naming hooks
with no CSS rule (styling comes from `ed-input --well` / `w-note`); not a defect, just noise.

### The gap, separated (for whoever the owner directs next — not a design)

- **(i) Already-known, and already assigned to launcher item #7:** the empty section groups on a
  fresh/lightly-marked project (finding 2). Root-level, in the view's `|| hasDelivery` gate crossed
  with the seed. #7's own catch is finding 3: hiding empty groups must relocate the always-settable
  per-section Delivery, or lose it.
- **(ii) Distinct from #7, would each need the owner to adopt:**
  - Banner WEIGHT even when a section is non-empty (finding 2, second half) — every section is a
    panel-tinted full-width banner carrying a `<select>`; a lightly-marked script reads as mostly
    banners, not shots. Root-level (banner design), not covered by #7's empty-hiding.
  - The dock-squeezed horizontal-scroll table (finding 4) — root-level (a fixed-column table in a
    narrow pane vs the studio's reflowing house style); the studio already owns the fix pattern
    (container queries) but did not apply it here.
  - The lone-table outlier shape (finding 1) — a consistency question: the table is the external
    standard, so this is "keep the standard table but make it behave like the studio's other
    surfaces" vs "move to cards like Shorts"; the owner's call, not ours to design.
  - `display:flex` on the colspan `<th>` (finding 5) — verify-first; a plain regression fix if it
    misrenders, otherwise nothing.

### Found along the way, kept

- **The empty groups live in the VIEW, not the data** (`shotListRows` already omits empty sections,
  `documentDeliverables.ts:993-1028`; the view re-adds them at `DeliverablesView.tsx:233`). Whoever
  does #7 changes the view gate, not core — and the CSV/HTML exports already only carry marked rows,
  so they are unaffected.
- **The studio holds no thumbnail/image column** where every surveyed shot-list tool offers one.
  This is consistent with the studio's "words not pictures / static slot" rule and is expressed as a
  slot in the sibling frames (`ShortFrame`, the quote-card frame); flagged so a later reader does not
  re-discover the omission as a defect. Whether a shot row deserves a "picture of X here" slot the
  way a Short or a quote card does is a legitimate open question, not a bug.

## Which attributes are per-row and which per-scene — checked 2026-08-21

_Opened by the owner's report: "shot list delivery appears per section and not per something that
is highlighted — the sections should be for sorting or to make it look neat but have nothing to do
with the actual work, unless the whole section is selected, right?" That clicking shot-marked text
does nothing is a SEPARATE finding, covered by another research pass — this section is only the
granularity question: where does the trade key an attribute like "how this is performed", and does
that support the owner's instinct or the shipped shape? **This is a live owner input against a
shipped decision, not a silent flip**: per-section Delivery is ADR 0025 addendum's own choice
(2026-08-20), re-homing what ADR 0036 §2 (N7, 2026-08-18) had put on the row — both are recorded
below honestly, and nothing here changes the code._

### 1. Camera shot lists — which columns are per-shot, which are per-scene, and is "delivery/performance mode" ever standard at either level?

Reusing the corpus's own already-verified column lists (Purchase College SUNY, Cleveland State,
CUNY City Tech, StudioBinder — see the entry above) sorted by the grain question this section asks:
**per-SHOT-ROW**: shot/setup number, subject, shot size, angle, movement, equipment, lens, mic
position/sound, take number, notes, estimated shoot time. **Per-SCENE/GROUP**: scene number,
location, interior/exterior, time of day. StudioBinder's own scene-heading guide confirms the
scene-level cluster directly: "A scene heading primarily consists of three important pieces of
information: interior or exterior, location, and the general time of the day"
([studiobinder.com](https://www.studiobinder.com/blog/how-to-write-a-scene-heading-in-a-script/),
checked 2026-08-21) — inherited straight from screenplay convention, which is why every shot-list
template groups by it. A stripboard — a different, scheduling-only document, not a shot list, kept
here only as corroboration that this cluster recurs across production paperwork generally — lists
the same scene-level facts plus script day and cast: "each strip should include a scene number,
location, interior vs. exterior, length in eighths, script day, approximate shoot times, and cast
names" ([studiobinder.com](https://www.studiobinder.com/blog/shooting-schedule-stripboard/),
checked 2026-08-21).

**Is "delivery" or "performance mode" a standard column anywhere in this form? No — a fresh pass
found nothing.** A search across five current shot-list guides not yet in this corpus
(Spotlight FX, Assemble, SetHero ×2, LTX) turned up shot size, angle, movement, equipment/lens,
audio notes ("boom mic, lav, or MOS" — a mic-technique fact, not a performance one) and
director/DP notes as the columns, with the search tool's own summary stating the negative result
plainly: "the search results do not specifically mention 'performance' or 'delivery mode' as
standard attribute columns in shot lists"
([spotlightfx.com](https://spotlightfx.com/blog/what-is-a-shot-list-your-filmmaking-blueprint-explained),
[onassemble.com](https://www.onassemble.com/template-library/shot-list-template),
[sethero.com/template](https://sethero.com/template/professional-shot-list-template/),
[sethero.com/blog](https://sethero.com/blog/free-shot-list-template-and-guide/),
[ltx.io](https://ltx.io/glossary/film-shot-list), all via one search pass, checked 2026-08-21 —
method note: this is a search-engine synthesis across the five pages, not five individual full
fetches, so treat it as a directional negative result rather than a page-by-page audit). **Verdict:
confirmed absent at both grains** — the classic camera shot list has no "how is this performed"
column at all, so it cannot settle the question either way; it only rules out one candidate answer
(there is no third convention hiding here).

### 2. Two-column AV scripts — is the audio column's content a per-row fact?

**Yes, by construction, and already established by this entry's own primary source — but one detail
needs a correction.** The existing entry already proved the row grain directly from Celtx: "every
row should represent one synchronized moment of the finished video." Re-fetching that same page for
this narrower question (checked 2026-08-21) confirms what the audio column HOLDS: "Narration and
voiceover / Dialogue / Music selections / Sound effects" — content that lives inside that one-row
grain, so whatever the audio column says is a per-row fact for the same reason the row itself is
([blog.celtx.com](https://blog.celtx.com/essential-av-script-template-for-better-video-scripts/),
re-checked 2026-08-21). **Correction, made honestly:** an early search-engine summary in this pass
claimed Celtx's own guide uses newsroom shorthand ("VO for a voice-over... SOT for a recorded sound
bite"). Fetching the actual page directly shows this is NOT there — Celtx's guide never uses VO/SOT
notation at all; it names audio-column content in plain words only. That abbreviation vocabulary
belongs to broadcast newsroom practice (§3 below), not to the AV-script form, and should not be
cited to Celtx. Keeping this correction in the record rather than quietly using the better citation,
per the rule that a verified entry stays honest about what a source does and does not say.

### 3. Broadcast rundowns — is the source/type column (PKG/VO/SOT/LIVE) a per-item fact?

**Confirmed, with one claim flagged as lower-confidence.** Every rundown source that defines these
terms defines them as a property of ONE story, never of a run of stories. NBCU Academy: VO is "When
an anchor narrates a news story while video of the story is playing on screen," PKG is "A
pre-recorded, pre-produced news story, usually presented by a correspondent," SOT is "sound on
tape... another phrase for a soundbite" — each a kind of STORY
([nbcuacademy.com](https://nbcuacademy.com/news-rundown-terms-lingo/), checked 2026-08-21, directly
fetched). A journalism course page states the same shape most plainly: "the five basic broadcast
story formats (Readers, Voice Overs, Sound on Tape, Package, and DONUT)" — five formats, one per
story
([revolutionsincommunication.com](https://revolutionsincommunication.com/journalism/write-radio-and-tv-scripts/),
checked 2026-08-21, directly fetched and quoted). A secondary, search-aggregated claim about ENPS
(the newsroom rundown software many US stations use) lists a "Segment/Type of Element" field per
story with values RDR/OTS/SOT/VO/PKG/OC/INTRO — consistent with the pattern, but **I could not
verify this against ENPS's own primary training PDF**: a direct fetch of that document
(`nccnewslinks.syr.edu/.../ENPS-5-Essentials.pdf`, attempted 2026-08-21) did not surface this text,
so this one claim rests on the search engine's own synthesis rather than a page I read myself —
flagged, not treated as load-bearing. **A complicating, honestly-kept counterpoint:** one educator's
rundown how-to names only three fields a rundown "NEEDS" — TRT/Duration, Segment Title, and
Notes/Video Notes — with Type not among them, calling it optional at best
([phillycam.org](https://phillycam.org/blog/how-make-rundown), checked 2026-08-21, directly
fetched). So Type/Format is a common, well-attested per-story field, not a universally mandatory
one — the closest real-world analog to this studio's "Delivery" is real, and it is per-item where it
exists, but it is not load-bearing in every rundown the way duration and slug are.

### 4. Editable controls in a group/scene header — what does one actually contain?

**Negative result, stated plainly rather than papered over.** Re-fetching the corpus's own
already-cited StudioBinder customization piece, plus Boords' template guide and a printable-template
vendor (TypeCalendar), specifically for scene/group HEADER content turned up no description of an
interactive picker, dropdown, or mode-selecting control living in a scene header in any of the three
([studiobinder.com](https://www.studiobinder.com/blog/shot-lists-complete-customization-intuitive-interface/),
[boords.com](https://boords.com/shot-list-template),
[typecalendar.com](https://www.typecalendar.com/shot-list.html), all re-checked 2026-08-21). Where
scene-header content is documented at all (§1 above), it is exclusively descriptive/locational —
scene number, INT/EXT, location, time of day — never a production-mode selector. The one behavior
that IS documented for a scene group is passive grouping with an add-action: "select a scene and
start adding shots," already in this corpus. **Honest limit:** none of these marketing/guide pages
is a pixel-level spec of the actual header row's controls, so this is a negative result from what
IS published, not proof that no shot-list tool anywhere puts an editable control in a group header —
the right-sized claim is "not documented," not "impossible."

### 5. Synthesis — does the evidence support "one delivery mode per section," or is per-row/per-item the trade norm?

**The three forms line up the same way the 2026-08-20 pass found for row COUNT, and the pattern now
extends to this attribute too.** The camera shot list has no delivery/mode column at any grain
(§1 — moot, not supporting either side). The AV script's closest analog (what the audio column
says) is a per-row fact by construction (§2). The broadcast rundown's closest analog — story
type/format — is a per-item fact everywhere it is attested, with one claim held at lower confidence
and one source treating it as non-essential rather than universal (§3). **No source, anywhere in
this pass, stores or displays a "mode" once per scene/section governing several items beneath it.**
Where a form has an analogous field at all, the field is kept once per item, and several consecutive
items simply happen to carry the same value when the production really is one continuous take —
that resemblance is real, but it lives in the DATA (repeated values), not in the SCHEMA (a
group-owned field).

This means the evidence pattern from the original refutation — "none of the three forms ties a row
to a whole outline section" — is not limited to row COUNT; checked here for the DELIVERY attribute
specifically, the same absence holds. **The owner's instinct is trade-supported**: "the sections
should be... have nothing to do with the actual work, unless the whole section is selected" matches
how a rundown or an AV script would model it — the value rides the marked item, and a section-wide
value falls out naturally when one anchor happens to span the whole section, rather than being a
separate field the section itself owns.

**This does not make ADR 0025 addendum's own reasoning wrong, only its storage grain unattested.**
The addendum's claim — "a section is often one delivery mode over many visual beats" — is a
plausible PRODUCTION observation that nothing surveyed here contradicts; a to-camera piece
genuinely can run many shots before a cut. What the sources do not support is making that the
STORAGE unit: nobody surveyed keys the field to the group merely because its value often repeats
across the group's members. The addendum chose the section grain for a documented, non-arbitrary
reason of its own — preserving `FR-U264`'s already-shipped per-section canvas gutter marker
(`documentDeliverables.ts:60-65`, quoted below) — which is an engineering-continuity argument, not a
trade-convention one. Both are real; this pass only speaks to the second.

### Studio half — what moving Delivery per-row would touch

`documentDeliverables.ts` states its own rationale for the current shape in its header comment,
worth quoting exactly because it names the constraint B9(2) also names: "DELIVERY moved OUT of the
row and stays per-SECTION (`deliveries`, below): how a part is performed ('To camera', 'Voice-over')
is a property of the presenter's mode over a whole section, and `FR-U264`'s canvas gutter marker is
per-section by construction. The reason ADR 0036 §2 gave for putting it on the row — 'the row
already IS this studio's video column, keyed by section' — was exactly the per-section grain this
addendum removes, so its home follows the grain, not the row" (`packages/core/src/documentDeliverables.ts:60-65`).
Concretely, today:

- `ShotRow` (`documentDeliverables.ts:73-90`) carries no delivery field — `visual`, `footageType`,
  `source`, `notes`, an anchor, and a timestamp only.
- `Deliverables.deliveries` is a flat `Record<sectionId, string>` (`documentDeliverables.ts:207-213`),
  read and written only by section id through `sectionDelivery`/`setSectionDelivery`
  (`documentDeliverables.ts:446-460`).
- The shot-list view's group banner binds its `Delivery` `<select>` to `group.sectionId`, one control
  per section, skipped only for an orphaned section
  (`apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx:307-339`).
- The canvas resolves its gutter value the same way: `deliveryLabelFor(sectionId)` calls
  `sectionDelivery(deliverablesOf(activeDocument), sectionId)` — section id in, one label out
  (`apps/studio/src/pages/editor/EditorPage.tsx:671-687`).
- `ProseCanvas.tsx` builds `sectionInfo` as `Map<sectionId, SectionToolsInfo>`, computing `delivery`
  once per section and attaching it to that section's one tool-row/gutter marker
  (`apps/studio/src/pages/editor/canvas/ProseCanvas.tsx:310-330`). This is B9(2)'s named constraint
  in code: there is exactly one marker per section today, so a section with zero, one, or several
  differently-delivered anchored rows has nowhere finer to put a second value without either (a)
  picking one row arbitrarily to represent the whole section, or (b) growing a new per-anchor
  decoration — which is exactly the not-yet-built "shot-passage rung on the marks ladder" B9(1)
  already names as the reusable path (`docs/studio/OPEN-QUESTIONS.md:262-276`).
- `docs/studio/FEATURE-REGISTER.md:165` (`FR-U264`) still reads, in its BOUNDED text, "stored as a
  field on `ShotRow`" — that was accurate when N7/ADR 0036 §2 shipped it (2026-08-18) and is now
  stale: the 2026-08-20 ADR 0025 addendum moved delivery off `ShotRow` into the `deliveries` map, and
  the register row's prose was not updated to match. Flagged here as a found discrepancy, not
  corrected — this research entry has no license to edit the register, and the fix belongs with
  whoever next touches `FR-U264`.

**Honest verdict.** The trade evidence leans toward the owner's reading: where the surveyed forms
have anything resembling "Delivery," they key it to the item, not the group, and the studio's own
ADR 0036 §2 said the identical thing about the row before the addendum moved it. But the addendum's
own stated reason for the move was never a trade-convention claim — it was preserving a shipped,
working canvas feature (`FR-U264`'s gutter marker) built for exactly one marker per section. Nothing
found here says that preservation reason was wrong; it says the "delivery is genuinely a
per-section thing" framing is not backed by precedent the way the addendum's prose implies. Per B9,
moving `delivery` onto the anchored row is an owner decision, and changes `FR-U264`'s shipped shape —
it needs its own ADR, which would also decide the marker's fate: represent the section by its own
anchor's delivery if the anchor spans the section (the owner's "unless the whole section is
selected" case falls out for free here), reduce to a most-common-value summary, or become several
per-anchor markers via the B9(1) marks-ladder rung.

## Extended 2026-08-22 — camera-angle switching, for the script-timed preview grounding

Grounding the owner-adopted script-timed preview's multicam angle selector found that
`ShotRow.delivery`'s already-shipped pack vocabulary (`packages/packs/src/deliverableSpecs.ts:369-375`)
already IS the angle list a "main / cam 1 / cam 2" switcher needs — `delivery.to-camera`,
`delivery.to-camera-1`, `delivery.to-camera-2` are three of its seven ids, restored onto the row
by ADR 0058 (this entry's own "Which attributes are per-row" finding, above). No new field, no
new pack data: the studio already carries per-passage camera-angle intent as data, it has simply
never been read as a cut list. Full mechanism (Premiere's multicam swap-at-cut-point behaviour,
the web's `VideoTrackList` selected-index primitive, and how walking `ShotRow`s in front-time
order produces the cut list) is in
[Video player controls, scrubbing, and overlay mechanisms](video-player-and-preview-patterns.md#6-camera-angle-switch--confirmed-mechanism-and-the-studios-pack-data-already-names-it),
checked 2026-08-22.

## Extended 2026-08-22 — per-frame shot-TYPE assignment (footage origin), for the Preview lens's configurable frame

Grounding the owner-decided "configurable default frame" (owner: "configurable from a
YouTube-style settings gear... like YouTube") for the Preview lens's own default-frame chooser,
asked whether a per-frame footage-origin designation (talking-head / archival / stock / b-roll,
this studio's own `footageType` axis) is a real storyboard/shot-planning convention, at what
grain, and whether the studio's own `ShotRow.footageType` is already the right field for it.

**CONFIRMED, at the per-frame grain, from a direct fetch.** Boords' own storyboard templates
carry **"Shot type and framing"** as a named field on every individual frame — not a setting for
the whole board — alongside camera-movement notes, per-frame
([boords.com/storyboard-template](https://boords.com/storyboard-template), fetched directly
2026-08-22). This corroborates, from the origin-axis side, what this entry's own 2026-08-21 "which
attributes are per-row and which per-scene" pass already found from the camera-department side:
StudioBinder's shot-list builder ships a literal **"Shot Type"** column, one value per row (§ above,
2026-08-20), and every categorical shot attribute surveyed there (size, angle, movement) is kept
per-shot-row, never once per scene. The same fetch notes video storyboards generally plan
"on-screen text and graphics alongside live-action or B-roll footage," without this particular free
template exposing a fixed origin-axis column for it — an honest partial result, not a full
confirmation of the STUDIO's specific ten-value `footage.*` vocabulary at the frame level, only of
the general practice "a frame carries its own shot-type tag."

**Direct consequence for the studio's own data:** `ShotRow.footageType`
(`packages/core/src/documentDeliverables.ts:79-104`, "Empty means unset") is already exactly this
field, at exactly this grain — one pack-declared `footage.*` id per anchored passage, matching
`ShotRow.delivery`'s own shape one field over. Nothing needs to move or be added to the data model
to support a "what does THIS passage show" read; only a new consumer (a `frameCutList`, mirroring
`cameraCutList`) needs to be built to read it as a cut-over-time list the way the camera-angle
mechanism (§ "Extended 2026-08-22" above) already reads `delivery`. Full grounding, the
manual-vs-automatic design fork, and the exact control shape are in
[Preview lens — UX v2 grounding, §3a](../reference/preview-lens-ux-v2-grounding-2026-08-22.md#3a-making-it-configurable--grounded-not-invented),
checked 2026-08-22.
