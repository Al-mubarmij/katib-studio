I have comprehensive, well-cited coverage across all five tools. Here is the deliverable.

---

# What lives in the BOTTOM region of pro video/audio editors — cited findings

Scope note: I report the *default* workspace. All five apps have fully rearrangeable, resizable, dockable, tabbable panels, so "bottom" means the vendor's shipped default layout, which is what conventions are built on.

---

## Per-tool findings

### 1. Adobe Premiere Pro (Editing workspace)

| Panel (vendor name) | Region | Role |
|---|---|---|
| **Timeline** | **BOTTOM** (spans the lower area, under the Program Monitor) | **TIMELINE** — positional multi-track view of the sequence |
| Program Monitor | Top-right | (viewer — contrast) |
| Source Monitor / Effect Controls / Audio Clip Mixer | Top-left (nested/tabbed together) | (viewer / EDITOR / mixer — contrast) |
| Project / Media Browser | Bottom-left in some layouts, but primarily left | MEDIA/BIN |
| Audio Track Mixer | Not in default Editing workspace; lives in the **Audio** workspace | MIXER |

- The Timeline "is usually located under the Program Monitor" and "occupies the bottom-right of the screen, providing a wide horizontal canvas for complex multi-track sequencing."
- Effect Controls is nested with the Source Monitor (top-left), **not** at the bottom. The Audio Track Mixer is not part of the default bottom region — it surfaces in the Audio workspace.
- Panels are dockable/resizable; `Window > Workspaces > Reset to Saved Layout` restores defaults.
- Sources: [Adobe: Workspaces overview](https://helpx.adobe.com/premiere-pro/using/workspaces.html) (fetch timed out, but corroborated); [Noble Desktop — Premiere Pro Interface Guide](https://blog.nobledesktop.com/learn/premiere-pro/premiere-pro-interface-guide); [ArhFoundation — Premiere Pro Layout Guide](https://www.arhfoundation.org/premiere-pro-layout-guide). Checked 2026-08-21.

**Bottom occupant: Timeline (only).**

### 2. Apple Final Cut Pro

| Panel (vendor name) | Region | Role |
|---|---|---|
| **Timeline** (the magnetic timeline) | **BOTTOM** of the window | **TIMELINE** — positional view of the project |
| **Timeline Index** | **BOTTOM, docked on the LEFT side of the timeline area** (opens via the "Index" button in the top-left corner of the timeline, or Shift-Cmd-2) | **MARKERS/INDEX** + list navigation — a searchable, list-based view of the timeline |
| Browser | Top-left | MEDIA/BIN |
| Viewer | Top-center | (viewer — contrast) |
| Inspector | Top-right | (inspector — contrast) |

- The Timeline Index is "a list-based view of the timeline" with three/four tabs: **Clips**, **Tags** (markers, keywords, to-do, chapter markers), **Roles**, and **Captions**.
- Crucially for the hypothesis: **it is a jumpable index** — "clicking any clip or element in the Index jumps the playhead to that location," and "the playhead in the timeline and the horizontal playhead in the Index move in sync." It is fully searchable (by clip name, keyword, marker, caption, role, note, reel, scene, camera angle/name, custom metadata, effect name).
- Filter buttons live at the *bottom of the Timeline Index* to switch what's shown (all/video/audio/titles; markers, keywords, to-dos, chapters).
- Sources: [Apple Support — View your project in the timeline index](https://support.apple.com/guide/final-cut-pro/view-your-project-in-the-timeline-index-ver4e30596/mac); [Peachpit — The Timeline Index](https://www.peachpit.com/articles/article.aspx?p=3150365&seqNum=7); [Apple Support — Intro to the FCP interface](https://support.apple.com/guide/final-cut-pro/intro-to-the-final-cut-pro-interface-verc9d0806e/mac). Checked 2026-08-21.

**Bottom occupant: Timeline + Timeline Index (markers/index list), side by side.** This is the single clearest confirmation of the hypothesis — a positional timeline with an integrated jumpable index in the same bottom region.

### 3. DaVinci Resolve

**Edit page:**

| Panel (vendor name) | Region | Role |
|---|---|---|
| **Timeline** | **BOTTOM** (lower portion of the window) | **TIMELINE** — positional edit view |
| Edit Index | **TOP-LEFT** (toggle in the top-left toolbar) | MARKERS/INDEX — EDL-style list of all edit events, clips, flags, markers; clicking an entry moves the playhead |
| Effects Library / Media Pool | Top-left | MEDIA/BIN |
| Inspector | Top-right | (inspector — contrast) |
| Viewers (Source/Timeline) | Top-center | (viewer — contrast) |

**Fairlight (audio) page:**

| Panel (vendor name) | Region | Role |
|---|---|---|
| **Timeline** (clip + waveform, combined) | Central / lower workspace | **TIMELINE** |
| **Mixer** | **RIGHT** | MIXER — channel strips for timeline tracks and busses |
| **Index** (multi-purpose) | **LEFT** | MARKERS/INDEX — interactive lists of Clips / Tracks / Markers; "instantly navigate to specific elements" |
| Sync Scrollers (filmstrip + waveforms) | Bottom of screen | TIMELINE-adjacent scrub aid |

- Notable divergence from FCP: in Resolve the **Index/Edit Index docks on the LEFT (or top-left), not in the bottom region**. The bottom region itself is the Timeline. Markers made on Edit propagate to Color, Fusion, and Fairlight pages.
- The Cut page (fast-edit variant) also puts its timeline(s) at the bottom (a dual timeline: full + zoomed).
- Sources: [Blackmagic — Fairlight](https://www.blackmagicdesign.com/products/davinciresolve/fairlight); [2pop / CalArts — DaVinci Resolve Interface](https://2pop.calarts.edu/technicalsupport/davinci-resolve-interface/); [steakunderwater/VFXpedia — Resolve 18 Manual: Edit Index](https://www.steakunderwater.com/VFXpedia/__man/Resolve18-6/DaVinciResolve18_Manual_files/part31.htm). Checked 2026-08-21.

**Bottom occupant: Timeline (Edit/Cut); on Fairlight the timeline sits between a left Index and a right Mixer.**

### 4. Avid Media Composer

| Window (vendor name) | Region | Role |
|---|---|---|
| **Timeline window** | **BOTTOM** (the lower of the two windows on the Edit monitor) | **TIMELINE** — positional track view |
| Composer window (Source monitor left, Record monitor right) | Top (above the Timeline) | (viewers — contrast) |
| Bins / Bin Container | Dockable to top/bottom/left/right (default left) | MEDIA/BIN |

- "The Composer window is the upper of the two windows on the Edit monitor, while the Timeline is the lower window." The Composer holds the Source monitor (left) and Record monitor (right).
- Since Media Composer 2019, the UI is panel-based: Bins, Timeline, and Source/Record can be docked anywhere and locked to any edge, but the conventional/default arrangement keeps the **Timeline at the bottom**.
- Avid does not ship a distinct bottom "index" panel like FCP; markers/locators are managed via a Markers/Locators window and the timeline itself.
- Sources: [Avid — What's New for Media Composer v2019.6 (PDF)](https://resources.avid.com/SupportFiles/attach/WhatsNew_MediaComposer_v19.6.pdf); [Emerson College — Basic Editing in Avid](https://support.emerson.edu/hc/en-us/articles/21709228732699-Basic-Editing-in-Avid); [Freddy's Big List — MC 2019 Panel UI/Bins/Timeline](https://www.freddylinks.com/media-composer-2019-panel-ui-bins-bin-containers-and-timeline-updated/). Checked 2026-08-21.

**Bottom occupant: Timeline window.**

### 5. DAW — Apple Logic Pro (primary) + Ableton Live (contrast)

**Logic Pro (main window):**

| Area (vendor name) | Region | Role |
|---|---|---|
| **Tracks area** | Central | **TIMELINE** — record/arrange audio & MIDI regions along the ruler |
| **Editors** (Piano Roll, Audio Track Editor, Step Editor, Score) | **BOTTOM** — they "open **below** the Tracks area" | **EDITOR** — detail editor for the selected region |
| **List Editors** (Event List, Marker List, Tempo List, Signature List) | Right-side pane (or separate window), NOT bottom by default | **MARKERS/INDEX** — numeric list of MIDI events, markers, tempo, signature |
| Control Bar / Toolbar | Top | (transport — contrast) |
| Inspector | Left | (inspector — contrast) |
| Mixer | Opens at the bottom when toggled (or as a separate window) | MIXER |

- Confirmed bottom behavior: "The Piano Roll Editor opens **below** the Tracks area" and "The Audio Track Editor opens **below** the Tracks area." So a DAW's bottom region is dominantly a **detail EDITOR** for the selected element — a different dominant role than the video NLEs.
- The **Marker List** (a jumpable list of markers) exists but lives among the List Editors (right/separate), not in the default bottom slot.
- Sources: [Apple Support — Piano Roll Editor overview](https://support.apple.com/guide/logicpro/overview-lgcpa9111b0d/mac); [Apple Support — Audio Track Editor](https://support.apple.com/en-bh/guide/logicpro/lgcp650a7dcc/mac); [Logic Pro X Help — Main window](https://logicpro.skydocu.com/en/logic-pro-basics/logic-pro-interface-overview/logic-pro-main-window/). Checked 2026-08-21.

**Ableton Live (contrast):** Arrangement View is a linear timeline (the tracks fill the main area); the **Clip/Device Detail View sits at the BOTTOM** of the window (EDITOR role — waveform/notes/devices of the selected clip). Session View is a non-linear clip grid instead. So Ableton, like Logic, puts a **detail EDITOR** at the bottom, under the arrangement.
- Sources: [Ableton Reference Manual — Arrangement View](https://www.ableton.com/en/manual/arrangement-view/); [Ableton Reference Manual — Session View](https://www.ableton.com/en/manual/session-view/). Checked 2026-08-21.

**Bottom occupant: a detail EDITOR (piano roll / audio / clip), below the tracks/arrangement timeline.**

---

## Synthesis

**Standard occupant-set of the bottom region in this family:**

- **Video NLEs (Premiere, FCP, Resolve Edit/Cut, Avid): the TIMELINE is the near-universal bottom occupant.** All four put a positional, multi-track, horizontally-scrolling timeline across the bottom of the default workspace. This is the strongest, most consistent convention in the study — 4 for 4.
- **DAWs (Logic, Ableton): the bottom is a detail EDITOR** (piano roll / audio editor / clip detail) that opens *below* the tracks/arrangement. The tracks-with-ruler (the timeline equivalent) sits in the *center*, and the drill-in editor takes the bottom.

**On your specific hypothesis (bottom = TIMELINE + a jumpable markers/index list):**

- **The TIMELINE half is strongly CONFIRMED** for the video family (4/4), and is the single dominant role of the bottom region overall.
- **The "jumpable markers/index list in the same bottom region" half is PARTIALLY confirmed — and it depends on the tool:**
  - **Final Cut Pro is the clean, full confirmation:** the **Timeline Index** docks *inside the bottom timeline area, on its left*, is fully searchable, and clicking an entry jumps the playhead (synced playheads). This is exactly the pattern you hypothesized, in one product.
  - **DaVinci Resolve has the index concept but docks it elsewhere:** the Edit Index (Edit page) and the multi-purpose Index (Fairlight) are jumpable marker/clip lists, but they sit **top-left / left**, not in the bottom region. The bottom is the timeline alone.
  - **Premiere and Avid do not ship a dedicated bottom index panel** — marker navigation lives on the timeline itself and in separate Markers panels/windows. So the "index list" is present as a *capability* but not as a *default bottom co-occupant*.

**Single dominant role of the bottom region:** the **TIMELINE** (positional-along-the-piece). Confidence: **high** for the video family; the timeline is the bottom in every video NLE checked.

**The paired markers/index list:** confidence **medium**. It is a recognized, recurring companion to the timeline across the family (every tool has a searchable, jumpable clip/marker/role index), but only **FCP places it in the bottom region by default**. Elsewhere it is a left/top-left or side/separate panel. So it is fair to say "a jumpable markers/index list is a standard *companion to the timeline* in this family," but **not** that it is a standard *bottom-region* occupant — FCP is the one that co-locates it at the bottom.

**Disagreement between tools (worth carrying):**
- Video NLEs put the *timeline* at the bottom; DAWs put a *detail editor* at the bottom and keep the timeline/tracks in the center. If Katib's "piece" is text rather than time, the DAW pattern (bottom = detail editor for the selected element) and the FCP pattern (bottom = positional list + jump-to) are the two precedents most relevant to a *bottom index/navigator*, and they agree that the bottom is for **navigating/positioning within, or drilling into, the current piece** — not for asset browsing (that's the left/media area) and not for property inspection (that's the right/inspector). This is a consistent, citable cross-tool boundary.

**Incidental findings kept:**
- All five apps: bottom panels are **resizable, dockable, and tabbable/collapsible**; vendors ship a default and offer "reset to default layout" (Premiere: `Window > Workspaces > Reset to Saved Layout`; FCP Index toggles with Shift-Cmd-2; Logic editors toggle from the Control Bar; Resolve panels toggle from the top toolbar).
- FCP Timeline Index has its own **filter buttons along its bottom edge** (all/video/audio/titles; markers/keywords/to-dos/chapters) and syncs a horizontal playhead with the timeline playhead.
- Resolve markers set on the Edit page **propagate across Color, Fusion, and Fairlight pages** — the index is a cross-page navigation spine.
- Avid's post-2019 panel UI lets the Bin Container lock to any edge (top/bottom/left/right); the Timeline-at-bottom is the default, not a hard constraint.
- Logic's **Mixer** also opens at the bottom when toggled (sharing the bottom slot with the editors), and List Editors can detach as floating windows.

This topic is not in the product's research corpus; the above is the raw, cited material for a corpus entry if you decide to write one.
