# Shot-type visual depiction, and teleprompter font-size controls

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from `INDEX.md` 2026-09-04, ADR 0154's one-line-per-entry rule; text unchanged):** **Q1, how real tools DEPICT a shot/footage type visually:** the single load-bearing finding is that the studio's ten types are footage PROVENANCE/MEDIUM (talking head, stock, archival, screen recording, animation…), a DIFFERENT axis from the shot SIZE/framing that the trade illustrates richly

**Index summary (moved from INDEX.md on 2026-09-03):** a DISCOVERY pass on two open questions. **Q1, how real tools DEPICT a shot/footage type visually:** the single load-bearing finding is that the studio's ten types are footage PROVENANCE/MEDIUM (talking head, stock, archival, screen recording, animation…), a DIFFERENT axis from the shot SIZE/framing that the trade illustrates richly — so the best-illustrated convention only partly transfers. Four real forms found: the **framing DIAGRAM** (figure-in-a-rectangle — Boords draws its shot types exactly this way, fetched directly; the strongest single named precedent, but it depicts FRAMING, which fits at most one of the ten types); a **small medium ICON** (NLE clip-kind icons; Noun Project ships pictograms for motion-graphic/animation/video/still — buildable for ~6 of 10 medium-type members); a **THUMBNAIL/drawn panel** (the shot's own picture, storyboard tools' actual answer); and **TEXT label/abbreviation/coloured chip** (the working default everywhere — CU/MS/WS, PKG/VO/SOT). **NO standard icon set exists for shot/footage types** (the trade uses text abbreviations; only camera MOVEMENT and TRANSITIONS have a semi-standard arrow/frame notation, which the studio doesn't touch) — so any glyph set would be invention writers must learn, not a convention they know. The four PROVENANCE types (original/stock/archival/re-enactment) have **no picture in the trade at all** — shown as label/source/rights metadata; illustrating them would be invention. Static-vs-animated: Boords animates only camera MOVES (GIFs) and depicts static shot SIZES statically, corroborating the studio's static-frame law. Includes a 10-type mapping table and the "example frames are a teaching-guide artifact, not a shipped per-type picker" caveat. **Q2, teleprompter font-size control:** plain verdict — three FIXED steps (48/60/72pt) is unusually limiting; the real-world norm is a continuous **slider** (Teleprompter.com) or **+/- stepper** (Teleprompter Pro, VideoMyJob), with PitchHub the one preset-based app and even it pairs S/M/L with a free slider (presets-PLUS-a-control, never presets alone). Min/max NUMBERS are essentially unpublished across every app — size is treated as an open, distance-tuned dial, which is itself the argument against a closed 3-step set. Current-state verified: `TeleprompterLens.tsx:97-100` (3 steps), `PreviewLens.tsx:145-149`/`FrameSlot` (footage type drawn as plain-text label in a dashed `.dl-frame__slot` box). Checked 2026-08-23.

_Checked 2026-08-23. A DISCOVERY pass over two open questions — how real tools DEPICT a
shot/footage type to a person (Q1, the deep one), and how real teleprompter apps present the
FONT-SIZE control and what range they allow (Q2, the narrow one). This is a landscape survey,
not a studio design; no recommendation is made here._

## Current studio state (verified at HEAD, so the landscape has something to sit against)

- **Q1 — footage type today is PLAIN TEXT in a dashed box.** The ten footage types are pack
  DATA (`packages/packs/src/deliverableSpecs.ts:363-374`): Talking head, Original footage,
  Stock, Archival, Screen recording, Graphic / motion graphic, Animation, Still or photo,
  Re-enactment, Text on screen. The Preview lens draws the live type through `FrameSlot`
  (`apps/studio/src/pages/editor/PreviewLens.tsx:145-149`) as
  `<div className="dl-frame__slot pv-frame__slot">{label || 'Frame'}</div>` — i.e. the type's
  own words inside a dashed placeholder rectangle (`.dl-frame__slot`,
  `deliverables.css:646-655`, `border: 1px dashed`). In the shot-list table the same field is
  a plain `<select>` (`DeliverablesView.tsx:460-465`). So the studio shows the type as a WORD
  everywhere; the owner expected a small ILLUSTRATION / template frame per type instead.
- **Q2 — teleprompter font size is 3 FIXED STEPS.** `SIZES` in
  `apps/studio/src/pages/editor/TeleprompterLens.tsx:97-100` is exactly three named steps —
  `48pt` / `60pt` / `72pt` (rendered at 64/80/96px) — chosen from R10's "48–72pt" band, default
  48pt. No slider, no stepper, no numeric field. The owner has re-raised font size, suspecting
  three steps is too limiting.

---

## Q1 — Shot-type / footage-type visual depiction

### The single most important finding, stated first: the studio's list is a DIFFERENT AXIS from the one the trade illustrates

The trade illustrates **shot SIZE and FRAMING** (wide / medium / close-up / POV — "how much of
the subject is in the frame") richly and consistently. The studio's ten types are **footage
PROVENANCE and MEDIUM** (talking head, stock, archival, screen recording, animation, …) — a
different question. Illustrating framing works because framing is a picture-able geometric fact
(a figure at a distance). Most of the studio's types are NOT picture-able that way: "Stock" and
"Archival" describe where a clip came from and who owns it, not what it looks like — two archival
clips can look like anything. So the best-illustrated real-world convention only partly transfers,
and the honest landscape below keeps the two axes apart.

### The four forms found in the wild, and which tools use each

1. **Framing DIAGRAM (silhouette/figure inside a rectangle).** The dominant illustration form for
   shot SIZE. **Boords' own shot-type guide draws its ten storyboarding shot types exactly this
   way** — "framing diagrams featuring silhouettes or figures positioned within rectangular frames
   to illustrate how much of the subject is visible," each labelled with the shot name (fetched
   directly, [boords.com — 16 types of camera shots](https://boords.com/blog/16-types-of-camera-shots-and-angles-with-gifs), 2026-08-23).
   Filmmaking guides (StudioBinder, Artlist, B&H, cadrage, LibreleTexts) all teach shot size with
   the same figure-in-frame diagrams or example photos. **This is the strongest single named
   precedent for "depict a shot kind as a small picture, not a word" — but it depicts FRAMING, which
   maps to at most one or two of the studio's ten types (Talking head, maybe Re-enactment).**
2. **Small TYPE/MEDIUM ICON (monochrome pictogram).** How video editors and asset browsers tag a
   clip's KIND. Final Cut Pro ships small clip-kind icons (compound, multicam, audition,
   synchronized clips) plus status badges ([Larry Jordan — FCPX icon legend](https://larryjordan.com/articles/what-do-the-icons-in-final-cut-pro-x-mean/),
   2026-08-23, fetched — though it leans to status icons, so confidence is moderate on a full
   video/still/graphic legend); Premiere marks clip kind in the Project panel (e.g. an audio
   waveform badge on a clip that carries audio). Icon LIBRARIES ship pictograms for the MEDIUM
   concepts the studio's list contains — Noun Project has established icons for "motion graphics,"
   "animation," "video," "motion pictogram" ([thenounproject.com — motion graphics](https://thenounproject.com/term/motion-graphics/),
   2026-08-23) — so a medium-icon set (screen = screen-recording, film-strip/play = footage,
   image/photo = still, "T" = text-on-screen, motion swoosh = animation/motion-graphic) is
   buildable. What has NO distinct pictogram is provenance: there is no icon that says "this
   footage is stock" vs "archival" vs "original," because those differ in rights and source, not
   appearance.
3. **THUMBNAIL / drawn panel (a real or hand-drawn picture of the actual shot).** Storyboard tools
   depict a shot by its own drawn or uploaded PANEL, not by a type-icon. Boords' default fields are
   text (Sound, Action, Lighting, Camera, Notes) and the picture is the panel you draw or drop in;
   StudioBinder's shot list has an uploadable image column and per-shot colour-coding. Stock
   libraries (Storyblocks, Envato) show each asset as its own thumbnail under a text category. The
   "type" is metadata beside the thumbnail; the thumbnail is the depiction.
4. **TEXT label / abbreviation / coloured chip.** The actual working default across the trade. Shot
   lists and storyboards use standard 2–3-letter abbreviations (CU, MS, WS, EWS) marked on the row
   — "there isn't a universal standardized icon system for camera shot types themselves; instead,
   filmmakers rely on letter abbreviations and specific terminology" (search synthesis across
   StudioBinder/B&H/cadrage guides, 2026-08-23). Broadcast rundowns carry story type as a text code
   (PKG / VO / SOT / graphic) in a column ([NBCU Academy — rundown terms](https://nbcuacademy.com/news-rundown-terms-lingo/);
   ENPS/iNews "type of element" field) — no standard COLOUR or ICON system for these codes could be
   confirmed (a genuine negative result: the search could not verify colour-coding). StudioBinder
   lets you colour-code and label specialty shots, so a coloured CHIP is attested, but the letters
   still carry the meaning.

### Is there a STANDARD iconography for shot types (like the play triangle)? — NO, with one caveat

**No standard icon set exists for shot types or footage types.** The film industry's standard is
TEXT ABBREVIATIONS (CU/MS/WS/…), not glyphs. The one place storyboard NOTATION is genuinely
iconographic is **camera MOVEMENT and TRANSITIONS** — pan/tilt arrows, zoom-in/zoom-out expanding
frames, and cut/fade/dissolve marks are a real, semi-standard visual vocabulary (Envato Tuts+,
storyboard-lingo guides, 2026-08-23). But those describe motion and edits, not the static "what
kind of footage is this." So the answer to "is there a play-triangle-equivalent for shot types" is
**no** — there is nothing a viewer would already recognise, which means any icon set the studio
drew would be its OWN invention that writers must learn, not a convention they already know. (This
is exactly the kind of surface the studio's own precedent rule — `precedents.test.ts` — exists to
catch: an invented icon vocabulary has no named real-world precedent to cite.)

### Mapping the studio's ten footage types to what real tools would actually show

| Studio footage type | Axis | What real tools depict | Picture-able as a per-type illustration? |
|---|---|---|---|
| **Talking head** | framing + subject | Framing diagram (figure in frame ≈ medium shot); or a "person to camera" icon | **Yes** — the one type framing-diagrams fit cleanly |
| **Re-enactment** | staging/provenance | No standard picture; a staged-scene icon at best; usually text | Weak — a generic "scene/actors" icon, invented |
| **Original footage** | provenance | Nothing distinct — it's just "your own clip"; shown as a thumbnail + text | **No** — provenance, not appearance |
| **Stock** | provenance/rights | The clip's own thumbnail under a "Stock" category label; never an illustration OF stock-ness | **No** — provenance |
| **Archival** | provenance/rights | Text label + source/rights metadata; no picture of "archival" | **No** — provenance (flag) |
| **Screen recording** | medium | A monitor/screen icon is a real, recognisable medium pictogram | **Yes** — medium icon |
| **Graphic / motion graphic** | medium | Motion-graphic / shapes / "motion" icon (Noun Project has these) | **Yes** — medium icon |
| **Animation** | medium | Animation / film-frames / motion icon | **Yes** — medium icon (but easily confused with motion-graphic) |
| **Still or photo** | medium | The universal image/photo icon (mountain + sun) | **Yes** — medium icon |
| **Text on screen** | medium | A "T" / text-block icon | **Yes** — medium icon |

**Read-out of the table:** roughly six of the ten are picture-able as a recognisable MEDIUM icon
(screen recording, graphic, animation, still, text-on-screen, and talking-head as a person icon);
four are PROVENANCE (original, stock, archival, re-enactment) with no natural picture — these are
the "how do you draw where-it-came-from" cases the brief asked about, and the trade's answer is: it
DOESN'T draw them. Provenance is shown as a label, a source field, or a rights flag — the same
place the studio already keeps `source` and rights data. Trying to give "Stock" and "Archival"
distinct illustrations would be inventing a picture for a fact that has none.

### Static vs animated — the convention supports the studio's static-frame law

Boords' own guide draws the line cleanly: it uses **animated GIFs only for the six camera MOVES**
(zoom, pan, tilt — things that ARE motion) and **static framing diagrams for the ten shot SIZES**
(things that are compositions, not motion) — fetched directly, 2026-08-23. So the trade animates
only what is inherently temporal and depicts static facts statically. A footage TYPE is a static
fact, so a static frame/icon is the convention-correct depiction — which lines up with the
studio's own "visuals are static template FRAMES, never dynamic" rule (memory; refines ADR 0025).
No surveyed tool animates a shot-type/footage-type label.

### "Example frame" templates per shot type — mostly educational, not a shipped picker

Storyboard tools ship template LAYOUTS (Boords' 6-panel, thumbnail-strip, vertical boards;
StudioBinder's "multiple shot spec templates") and let you DRAW or UPLOAD each panel — they do not
ship a per-shot-type "example frame" you pick from a menu. The per-shot-type example frames that DO
exist live in EDUCATIONAL guides (Boords' framing diagrams, its shot-type GIFs), as teaching
illustrations, not as an in-tool asset the writer selects. So "does any tool ship example-frame
templates per shot type" is essentially **no for the tools, yes for the guides** — worth knowing
before treating a per-type frame set as an established product pattern.

### Verdict for Q1 (landscape only — not a design)

- The dominant, best-attested illustration form is the **framing diagram** (figure-in-a-rectangle),
  but it depicts **shot SIZE**, which maps to at most one of the studio's ten types. It is the
  strongest single named precedent for "a shot kind as a picture," and its precedent is **Boords**.
- For the studio's actual axis (footage provenance/medium), the real forms are, in order of how
  commonly they carry the meaning: **text label / chip** (the working default) > **small medium
  icon** (buildable for ~6 of 10, from established icon libraries) > **thumbnail/drawn panel**
  (the shot's own picture, not a type-glyph). There is **no standard icon set** to inherit.
- The four PROVENANCE types (original / stock / archival / re-enactment) have **no picture in the
  trade** and are shown as labels/metadata; illustrating them would be invention, not transcription.

---

## Q2 — Teleprompter font-size controls

**Plain verdict: three FIXED steps is unusually limiting. The real-world norm is a
continuous control — a size SLIDER or a +/- STEPPER — that a reader nudges freely.** Of the
apps checked, none limits the reader to a short, closed set of three named sizes the way the
studio's `48 / 60 / 72pt` does; the closest thing found (PitchHub) offers S/M/L presets AND a
free slider on top of them, so even the one preset-based app is not preset-ONLY. Published
min/max NUMBERS are rare — most apps expose the control without stating a range — so the
range question is largely unanswerable from public docs, and the honest finding is that these
apps treat size as an open, taste-driven dial rather than a bounded set.

| App | Control form (transcribed) | Range / units | Source (checked 2026-08-23) |
|---|---|---|---|
| **Teleprompter.com** | **Slider bar.** "Use the font size slider bar to increase or decrease the text size as needed." A `Tt` icon (web) / `aA` icon (mobile) opens it. | No min/max or units published. | [teleprompter.com FAQ — change font size](https://www.teleprompter.com/faq/how-can-i-change-the-font-size) (fetched directly) |
| **Teleprompter Pro** (iPhone/iPad/Mac) | **+/- stepper.** "Use the `–` and `+` buttons to adjust the text size." | No min/max or units published in the settings guide. | [guide.teleprompterpro.com/settings](https://guide.teleprompterpro.com/teleprompter/settings/) (fetched directly) |
| **PitchHub Studio Teleprompter** | **Presets + slider (both).** "The recommended size of font is Medium (M), you also have options of Small (S) or Large (L). The Slider allows you to manually increase or decrease size to your preference." | No min/max or units published. | [help.pitchhub.com — studio teleprompter settings](https://help.pitchhub.com/article/fk9yk055ba-studio-teleprompter-settings) (fetched directly) |
| **CuePrompter** | **A "Text Size" chooser in the setup form** (pick a size before the full-screen scroll begins). Not a live in-scroll control in what was surfaced. | No numeric range surfaced. | [cueprompter.com blog — beginner setup](https://cueprompter.com/blog/best-teleprompter-setup-for-beginners-tips-on-how-to-use-a-teleprompter/) (search-aggregated) |
| **VideoMyJob** | **+/- icons** ("adjusts font size using minus and plus icons"). | No numeric range surfaced. | search-aggregated from support.videomyjob.com (the specific KB URL 404'd on direct fetch — treat as lower confidence) |
| **Free/keyboard-driven prompters** (generic) | **Arrow keys** — Up increases font size, Down decreases. A continuous nudge, not steps. | Open-ended. | [telepromptermirror.com — teleprompter software](https://telepromptermirror.com/telepromptersoftware.htm) (search-aggregated) |
| **Elgato Prompter, PromptSmart** | Both ship a plain "font size" control (established in the prior corpus pass); the control FORM was not re-transcribed here, but neither is documented as a 3-step set. | Not published. | corpus: `teleprompter-apps-and-view-controls.md` |

**Directional guidance the apps agree on (secondary, not a platform spec):** general
teleprompter setup advice names a *starting* size around 30–40pt (CuePrompter blog) and R10's
own corpus band is 48–72pt — i.e. real reading sizes sit in a broad 30–72pt window that a
reader tunes to their distance from the screen. That is exactly the case FOR a finer control:
the right size depends on eye-to-screen distance, which the studio cannot know, so the reader
needs to nudge it, not pick from three.

**Honest limits.** (a) Almost no app publishes hard min/max numbers, so "what range do they
allow" cannot be answered precisely from docs — the truthful answer is "an open range, tuned
by feel." (b) I did not re-verify Autocue's or BIGVU's size-control FORM in this pass (Autocue
is broadcast hardware+software; its sizing is driven by the physical prompter and viewing
distance per its own "what size prompter do I need" guidance, a different question). (c) The
one app that DOES use named presets (PitchHub) pairs them with a slider — so if the studio
kept named steps, the attested pattern is "presets PLUS a free control," never presets alone.

---

## Found along the way

- **Camera MOVEMENT and TRANSITIONS do have a semi-standard icon vocabulary**, even though shot
  types do not: pan/tilt directional arrows, zoom-in/zoom-out expanding-frame marks, and
  cut/fade/dissolve transition marks are widely taught storyboard notation (Envato Tuts+
  storyboard-lingo, Boords, 2026-08-23). If the studio ever depicts camera MOVEMENT (it does not
  today — it invents no camera data), this is a real precedent; for static footage TYPE it is not.
- **Boords ships user-assignable field icons** ("add custom icons to your fields") — a real product
  precedent for putting a small icon BESIDE a field/label rather than replacing the word with a
  glyph. Relevant if the studio ever wants icon-plus-text rather than icon-only.
- **Prompter size is fundamentally distance-dependent**, which is WHY the trade favours a free
  control over fixed steps: Autocue's own guidance frames prompter sizing around viewing distance
  ([autocue.com — what size prompter](https://www.autocue.com/education/tutorials/what-size-of-prompter-do-i-need/),
  2026-08-23), and general setup advice says start ~30–40pt then adjust to comfort. The studio
  cannot know the reader's distance from the screen, which is the strongest functional argument for
  a nudgeable size control (this is context for the Q2 verdict, not a new claim).
- **The "template layout" vs "example frame" distinction matters for any future frame-picker work**:
  storyboard tools ship board LAYOUTS you fill, not per-shot-type example frames you pick. Do not
  assume a per-type frame gallery is an established pattern — it is a teaching-guide artifact, not a
  shipped tool control.

## Open / unverified

- **Font-size min/max NUMBERS are essentially unpublished** for every prompter app checked. The
  control FORM (slider / stepper / preset) is documented; the numeric range is not. "What range do
  they allow" is therefore answered as "an open, distance-tuned range," not a precise figure — this
  is a real gap in the public docs, not a gap in this pass's effort.
- **StudioBinder's exact in-cell rendering of a shot-TYPE value** (plain text vs coloured chip vs
  icon) was not confirmed — its customization page lists "Shot Type" as a column and documents
  colour-coding and an image column, but does not state how the type value itself displays. Inferred
  (moderate confidence): text in a dropdown/cell, with optional user colour-coding. Needs a look at
  the live product to confirm.
- **A full FCP/Premiere "video vs still vs graphic vs title" clip-KIND icon legend** was not fully
  surfaced — the FCP icon article leaned toward status/structure icons (compound, multicam,
  favourite, missing-media). Moderate confidence that NLEs use small clip-kind pictograms; low
  confidence on the exact per-kind glyphs.
- **Whether newsroom rundown software colour-codes or icon-codes story types** (PKG/VO/SOT) could
  not be confirmed — the codes are text; a colour/icon layer is plausible per station but
  unverified. Treat "rundowns use text codes" as the confirmed claim.
- **Autocue and BIGVU font-size control FORM** were not re-transcribed in this pass (Autocue is
  broadcast hardware-driven; BIGVU was checked in the prior corpus pass only for its "mirror"
  meaning). Not load-bearing for the Q2 verdict, which already rests on five directly-checked apps.
