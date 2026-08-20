# Shot lists, AV scripts, and paper edits — what row is the unit, really?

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
