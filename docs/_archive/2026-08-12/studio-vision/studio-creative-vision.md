# LONGPLAY
### The writing studio that treats prose like a performance.
*Cut it like film. Mix it like a record. Develop it like a photograph. Play it at the speed of a reader's eye.*

---

## 0. The one unifying metaphor

**A book is a recording of a voice thinking, and the reader's attention is the playhead.**

You do not write a document. You cut a performance in time. When someone reads your sentence, they are *playing it back* — at their own speed, in their own head, one beat after another. That playback is the only reality that matters, and it is the one thing every writing tool on Earth hides from you. Word processors show you a static page. LONGPLAY shows you the **signal**: the thing unfolding in time.

So the whole studio runs on a single clock that is **not word count**. It is **runtime** — minutes-to-read. Every panel, meter, and gesture answers one question a producer asks and a writer never gets to: *what does this actually feel like as it plays?*

The three great creative traditions each get a room, and each is just a different lens on that same playing signal:

- **The Edit Bay** (Premiere / Final Cut) — arrange the performance in **time**. Where beats fall, how they're cut, what the throughline is.
- **The Board** (Logic Pro X / Adobe Audition) — balance the performance in **voice**. How loud each thread is, the diction EQ, the rhythm, the tension curve.
- **The Darkroom** (Photoshop) — develop the performance in **texture**. Layers of meaning, masks, emphasis, the grain of a single sentence.

One clock. One signal. Three rooms. The record spins the whole time.

---

## 1. The house voice — "the Engineer"

LONGPLAY talks like a great mix engineer at 2 a.m.: calm, dry, unsentimental about your words, deeply respectful of the work. It never gushes and never scolds. Its whole ethic is one line, printed on the splash screen:

> **"I don't judge the words. I show you the levels. You make the calls."**

It calls the writing session **"the room."** It calls you nothing precious — sometimes just "you," sometimes "chief." It refuses to rewrite you unless you hand it the fader. When something's wrong it doesn't say "this is bad" — it says what an engineer says:

- *"You're clipping. Three things happen in one beat and none of them land."*
- *"Dead air at the top of the scene. You're clearing your throat for four lines. Trim to the entrance?"*
- *"That's the fourth 'suddenly' this side. Want me to spectral-scan for the rest?"*
- *"Tension curve says climb here. The signal's flat. Not wrong — just noting it."*
- *"Nice take. Print it."*

Empty states are engineer deadpan. The blank manuscript reads: **"No signal. Hit record, or just start typing — same thing."** The export-complete toast: **"Mastered. Runtime 6h 12m. Go get a coffee, you earned the runout groove."**

---

## 2. The instrument at a glance

You open a project — a **session** — and it opens as an LP. The book is **the record**. Parts/volumes are **sides** (Side A, Side B). Drafts are **pressings**. The finished file is **the master**. Reading time is **the runtime**, printed everywhere as `mm:ss` per beat and `h:mm` for the whole. Cover + metadata is **the sleeve**. Acknowledgments/author's note is **liner notes**.

Five rooms, recalled with number keys like Logic screensets:

- **`1` The Blank Page** — distraction-free drafting. Just a cursor and a runtime counter ticking up. Everything else gone.
- **`2` The Edit Bay** — the timeline. Threads, beats, the throughline, the razor.
- **`3` The Board** — the mixer. Faders, EQ, compression, automation, meters.
- **`4` The Darkroom** — the layers and the sentence-level texture tools.
- **`5` The Reading Room** — full-screen playback. No tools. Just the Reader running your prose at reading speed while you sit on your hands.

---

## 3. The core clock: RUNTIME (word count is retired)

**Origin:** the timecode / duration readout in every NLE and DAW.
**New name:** **Runtime.**
**UX copy:** `Side A — 2h 41m` · `This scene: 3m 20s` · `Sag detected: reader likely skims 0:40–1:10`
**What it does:** replaces word count as the primary unit everywhere. Every beat carries a runtime chip. The whole book has a runout timeline. You set a **target runtime** (a 4-hour thriller; a 90-second flash piece) and the studio shows you the delta as you cut.
**How it behaves:** runtime is computed at an adjustable **reading tempo** (default 240 wpm, per-project). Change the tempo and every number re-flows — feel your book at "commuter skim" vs. "savored aloud." Dialogue and short lines read faster; dense Latinate blocks read slower, and the clock knows the difference. The counter is always ticking somewhere in your peripheral vision. You stop asking "how many words" and start asking "how long does this take to live through."

---

## 4. THE EDIT BAY — arranging the performance in time
*(origins: Premiere Pro, Final Cut Pro)*

### The Readline
**Origin:** the timeline / sequence.
**New name:** **the Readline.**
**UX copy:** the tab just says **`READLINE`**; the ruler is marked in minutes, not frames.
**What it does:** the horizontal spine of the book. X-axis is reading time. Beats sit end to end. The playhead is the reader's eye.
**How it behaves:** zoomable from "whole book as a two-inch strip" to "one paragraph fills the screen." Every beat carries an **intensity ribbon** — a little waveform baked from measured tension/pace, so the Readline literally *looks like* a record's groove: loud passages fat, quiet passages thin.

### The Reader (the playhead)
**Origin:** the playhead + transport.
**New name:** **the Reader.**
**UX copy:** `▶ Space to play · reading at 240 wpm · ⤓ drop to 180 to savor`
**What it does:** THE keystone feature. Press space and your prose *plays back at reading speed*, karaoke-highlighting word by word, auto-scrolling. You experience your own pacing from the outside, as a listener — not as an author who already knows what happens.
**How it behaves:** the Reader accelerates on short sentences and dialogue, drags on dense syntax — so a monotonous stretch literally *feels* like a drone. The meters (§5) light up live as it runs. It is the most honest mirror a writer has ever had: you cannot argue with the clock.

### The Reader-Drift Simulator  ⚠️ WILD CARD
**Origin:** none, really — it's the dark cousin of scrubbing + a loudness meter.
**New name:** **Drift.**
**UX copy:** `Reader drifting… eyes skimming 4:10–4:55 · signal below attention floor`
**What it does:** models a *tired, distracted reader* — the one you're actually writing for. As the Reader plays, if your signal (novelty, tension, sensory input, forward motion) drops below an attention floor, the simulated reader **starts to skim**: the playhead speeds up on its own and the text visibly blurs and desaturates, exactly the way a bored person's eyes slide down a page.
**How it behaves:** the Drift meter is a single needle that swings from *rapt* to *gone*. Where it pins to "gone," LONGPLAY drops a grey haze over the passage and a flag: `reader left the room here.` Brutal, unforgettable, and the single best argument for cutting a scene ever built. (Flagged wild card — this is a foot-gun for the anxious. Ships off by default with a warning.)

### Braids (tracks / lanes)
**Origin:** video/audio tracks; roles.
**New name:** **Braids.** Each lane is one thread of the book.
**UX copy:** `A-plot · B-plot · Theme: inheritance · POV: Mara · Motif: water`
**What it does:** stacks the book's parallel strands as horizontal lanes so you see how they *braid* through time — where the B-plot goes dark for 60 pages, where two threads finally cross.
**How it behaves:** **solo** a braid to read only that strand top to bottom (read the entire romance subplot in one sitting). **Mute** a braid to pull it out of playback. Drag a beat from one braid to another to reassign it. A braid that goes silent too long throws a soft flag: `B-plot dark for 41 minutes — reader may forget it exists.`

### Passages (clips)
**Origin:** clips.
**New name:** **Passages** (scene-length) and **Beats** (smaller).
**What it does:** the movable units of prose on a braid. Trim, drag, blade, fold.
**How it behaves:** every Passage has grabbable **handles** at head and tail. Grey **pre-roll** shows at the head where you're entering the scene too early — the studio literally paints your throat-clearing grey and whispers *"in late?"* Same at the tail: *"out early?"*

### The Caesura (razor / blade)
**Origin:** the razor / blade tool.
**New name:** **the Caesura.**
**UX copy:** `B — cut at the Reader`
**What it does:** slices prose at the playhead into two beats, even mid-sentence.
**How it behaves:** press `B`; a hairline seam appears where the Reader sits. Cut a run-on into two beats and watch the rhythm waveform (§5) instantly get more interesting.

### Ripple · Roll (Seam) · Slip · Slide
**Origin:** the trim family.
**New names & behaviors:**
- **Ripple** — trim a beat and everything downstream slides up to close the gap; runtime re-totals live. *"Tighten this; let the rest fall in."*
- **Seam** (roll) — drag the boundary between two adjacent scenes; one grows as the other shrinks. Perfect for moving where a chapter break lands. LONGPLAY re-drafts the transition sentence on the fly.
- **Slip** — you drafted 1,000 words for a scene but only 300 fit the runtime; the beat stays exactly where it is and keeps its length, but you *slide which take of the writing shows through the window.* The rest waits in the beat, not the trash.
- **Slide** — move a beat earlier or later while its neighbors absorb the shift. Reorder without gaps.

### The Magnetic Throughline
**Origin:** Final Cut's magnetic timeline.
**New name:** **the Throughline** (magnetic).
**UX copy:** `Throughline re-tensioned. 1 payoff orphaned.`
**What it does:** causality is magnetic. Pull a scene out and the story closes the gap and re-tensions — no dead space in the logic.
**How it behaves:** if a removed beat was a **setup**, its downstream **payoff** doesn't just sit there — it **glows red and dangles**, because the gun on the mantel now belongs to no one. This is the connected-clip idea turned into story physics.

### Chekhov Pins (connected clips)
**Origin:** FCP connected clips; anchored B-roll.
**New name:** **Chekhov Pins.**
**UX copy:** `Pinned: the revolver (set 0:12:00 → fire 5:40:00)`
**What it does:** binds a setup to its payoff — a planted object, an epigraph, a footnote, a callback — so they travel together and can never drift apart.
**How it behaves:** a **taut wire** stretches across the Readline from setup to payoff. Move the host beat and the wire follows. A gun that's set but never fired shows a **slack, greyed wire** and a note: `loaded, never fired.` A payoff with no setup shows a wire dangling into nothing: `fired blank — plant it earlier?`

### Segues (transitions)
**Origin:** cross-dissolve, hard cut, match cut.
**New name:** **Segues.**
**What it does:** the treatment between two beats. **Hard Cut** (white space, jolt). **Dissolve** (a time-skip — the studio drafts a one-line bridge: *"Three winters passed."*). **Match Cut** (link two echoing images across the seam). **Smash Cut** (deliberate tonal whiplash, flagged so you know it's on purpose).
**How it behaves:** drop a Segue on a seam like an effect; it writes or marks the connective tissue and shows the transition as a little iris on the Readline.

### Angles (multicam / POV sync)
**Origin:** multicam editing.
**New name:** **Angles.**
**UX copy:** `3 angles synced · [1] Mara [2] Devi [3] the room`
**What it does:** the same event written from multiple POVs, locked in sync on the Readline. Press a number to switch whose eyes are live; **cut** between them to build the final scene from the strongest angle at each moment.
**How it behaves:** exactly like a multicam cut — you "perform" the edit while it plays, tapping angles, and LONGPLAY assembles the POV-braided scene. Leftover angles stay in the beat as alternate coverage.

### Pace Ramp (time remapping)  ⚠️ WILD CARD
**Origin:** speed ramps / time remapping.
**New name:** **the Pace Ramp.**
**UX copy:** `Dilate ×8 (a heartbeat → a page) · Compress ×0.02 (a year → a line)`
**What it does:** stretch or crush *narrative* time inside a beat. Grab the ramp handle and pull a single second into a page of lush slow-motion detail, or crush a decade into a single sentence montage.
**How it behaves:** a ramp curve overlays the beat. Where you dilate, LONGPLAY prompts for more sensory/interior material (or drafts it in your voice on request); where you compress, it offers montage connectives (*"For months, she…"*). You are conducting the relationship between story-time and reading-time by hand. (Wild card because it invites gorgeous abuse.)

### Flags, Breath Marks, Roles, Keywords & Favorites
- **Flags** (markers): drop `🔴 fix · 🟡 fact-check · 🟢 keep · 💎 darling · ☠️ kill?` on the Readline; a navigable flag list becomes your revision to-do.
- **Breath Marks** (chapter markers): where the reader is allowed to put the book down. The studio warns if two are 90 minutes apart: `no exit ramp for 90 min — cruel or intentional?`
- **Roles** (FCP roles): every beat carries a role — *Dialogue, Action, Interiority, Exposition, Description, Comedy.* Tint the whole book by role and instantly see the chapter that's 80% interiority and 0% action. Show/hide by role.
- **Keyword Ranges & Favorites:** tag any range with keywords (character, place, motif, mood); **star** a passage to send it to the auto-built **Best-Of reel**; **reject** a range to grey it and file it under "not working." The Library filters on all of it, FCP-style.

---

## 5. THE BOARD — balancing the performance in voice
*(origins: Logic Pro X, Adobe Audition)*

The Board is a real mixing console. Every **braid** gets a channel strip: fader, pan, EQ, inserts, sends, meter. Plus master-bus tools across the bottom.

### Presence Faders (volume)
**Origin:** channel faders.
**New name:** **Presence.**
**UX copy:** `B-plot +3 dB in Act III · Exposition −6 dB`
**What it does:** how prominent a thread is in the mix. Push **Theme** up and the studio surfaces and weights thematic language, flags thin spots. Pull **Exposition** down and it hunts info-dumps to trim.
**How it behaves:** faders are a *lens and a target*, not an auto-rewrite. Ride a fader live during playback (two-finger drag) and watch the relevant material light up on the Readline. It suggests; you print.

### Distance Pan (pan)
**Origin:** the pan pot.
**New name:** **Distance.**
**UX copy:** `Pan: intimate ◄———○——► god's-eye`
**What it does:** controls **psychic distance** / narrative closeness. Center-close = inside the character's skull. Wide = cool, aerial, omniscient.
**How it behaves:** pan a scene toward intimate and LONGPLAY flags anything that breaks the spell — filter words (*"she saw," "she felt"*), naming emotions instead of rendering them. Pan wide and it lets the camera pull back.

### Diction EQ (equalizer)
**Origin:** the EQ / spectrum analyzer.
**New name:** **the Diction EQ.**
**UX copy:** `Lows: Anglo-Saxon · Mids: abstract (muddy) · Highs: sensory sparkle`
**What it does:** the equalizer's frequency bands become **lexical registers.** Lows = plain, Anglo-Saxon, monosyllabic weight. Mids = abstract/Latinate/conceptual. Highs = concrete sensory detail. Boost the lows for punch; **cut the abstract mud in the mids**; add sparkle up top.
**How it behaves:** a live **spectrum analyzer** shows your current lexical balance against a **target curve** (per voice patch). A passage drowning in abstraction shows a fat ugly midrange bump you can *see* before you read a word. Sweep a band and the matching words highlight in the text.

### The Concision Compressor (compressor)
**Origin:** the compressor / limiter.
**New name:** **the Concision Compressor.**
**UX copy:** `Threshold: purple · Ratio 4:1 · Makeup gain: re-inflate the flats`
**What it does:** tames dynamic range. Set a threshold; anything more overwrought than that — purple peaks, run-ons, padding — gets flagged and reined in by the ratio. **Makeup gain** does the opposite: finds the flat, mumbling low passages and prompts you to lift them so the whole thing sits at an honest, even intensity.
**How it behaves:** in **Expander mode** it does the reverse — widens dynamics for more contrast (great for prose that's gone monotone-tasteful). A gain-reduction meter shows how hard it's working. *"You're squashing this scene flat. Ease the ratio."*

### The Filler Gate (noise gate)
**Origin:** the noise gate.
**New name:** **the Filler Gate.**
**UX copy:** `Noise floor set · 214 crutch words below the floor`
**What it does:** everything under the threshold — *just, very, really, actually, quite, somewhat, in order to, began to, started to* — gets ducked, greyed, and counted.
**How it behaves:** ride the floor up and down and watch the hedges vanish in real time. One-click "gate the room" strips them all (reversible). *"Floor's clean. You just found 800 words of runtime."*

### Spectral Echo Repair (spectral frequency display / de-esser / healing)
**Origin:** Adobe Audition's spectral frequency display + healing brush.
**New name:** **Spectral Repair** / **Echo Repair.**
**UX copy:** `Repeated: 'shimmered' ×6 this side — lasso to heal`
**What it does:** shows a **spectrogram of your diction** — a heat-map of every word across the runtime. Overused words and accidental echoes appear as **bright vertical streaks and harmonics.** Lasso a streak and heal it — the studio proposes varied replacements in-register from the surrounding voice.
**How it behaves:** this is the single most beautiful panel in the studio. Your tics *glow.* An unintended rhyme, a word you love too much, a filler cadence you repeat every third paragraph — all of it visible as pattern before it's visible as meaning. Lasso, heal, done. (Reimagines Audition's most iconic screen more literally than anything else here.)

### Room Tone (reverb / ambience)
**Origin:** reverb / room simulation.
**New name:** **Room Tone.**
**UX copy:** `Wet: dreamlike, lingering · Dry: taut, clipped`
**What it does:** ambient saturation of a passage. Wet = atmospheric, sensory, lingering, lyrical. Dry = clipped, urgent, close.
**How it behaves:** dial reverb up on a memory sequence and LONGPLAY loosens syntax and invites sensory bloom; go bone-dry for the interrogation scene and it tightens everything. A thriller mastered too wet gets a note: *"Too much air. The tension's leaking out."*

### The Theme Bus (sends & buses / aux)
**Origin:** aux sends and buses.
**New name:** **the Theme Bus.**
**UX copy:** `Send scene → 'grief' bus · Bus level: +4`
**What it does:** route any number of scenes to a shared **motif bus** — a "grief" bus, a "hunger" bus, a "water imagery" bus. Treat the motif once on the bus; every scene that sends to it deepens together.
**How it behaves:** push the grief-bus fader up and every send-scene gets prompted toward the motif at once, coherently, so the theme thickens across the whole book from **one control.** Soloing the bus reads you a "motif reel" — every grief-touched moment in sequence, so you can hear whether the theme actually develops or just repeats.

### Tension Automation (automation lanes)
**Origin:** automation lanes / rubber-band envelopes.
**New name:** **Tension Automation** (and its siblings: Pace, Mystery, Humor, Intimacy).
**UX copy:** `Draw the rollercoaster. We'll show you where you fell off it.`
**What it does:** draw the **intended** intensity curve across the whole runtime with a pen — the rise, the false calm, the midpoint spike, the climax. LONGPLAY overlays your **measured** intensity on top.
**How it behaves:** where intended and actual diverge, the gap shades red: `you wanted a climb here; the signal's flat.` Drop **keyframe nodes** to shape it. Ride the automation live and it becomes a revision map. This is the beat sheet as a living envelope instead of a dead spreadsheet.

### The Meters (VU / LUFS / loudness)
**Origin:** VU meters, loudness/LUFS, clip indicators.
**New name:** **the Meters.**
**What they are:** a meter bridge that lights up as the Reader plays — **Tension VU, Pace, Info-Density, Sensory, Novelty, Drift.**
**How they behave:** **Info-Density clips red** when three facts hit in one breath (*"reader can't process this — spread it out"*). **Sensory flatlines** grey when a scene has no smell, taste, texture (*"where are we? I can't feel the room"*). **Novelty** dips when nothing new has happened for a while. Peak-hold and true-peak, borrowed straight from mastering.

### The Prosody Scope / Rhythm Waveform (scopes + waveform)
**Origin:** DAW waveform display; Premiere scopes.
**New name:** **the Rhythm Waveform.**
**What it does:** renders your prose as its actual **rhythm** — every sentence a vertical bar sized by length, stacked left to right. You *see* your music: varied bars = groove; a picket fence of identical bars = a drone; a wall of long bars = a swamp.
**How it behaves:** hover a bar to jump to the sentence. A monotony detector rings a soft chime and highlights the offending run: `six long sentences in a row — the reader's ears have glazed. Try a short one.` The most literal fusion of the audio waveform and the writer's oldest problem (sentence variety).

### Takes, Comping & Auditions
**Origin:** Logic take folders + swipe comping; the Audition feature (Logic **and** Final Cut).
**New names & behaviors:**
- **Takes** — write a line five ways; they stack in a **take folder** under the beat. *"Sing it again."*
- **Comp** — swipe across takes to build a **master line** from fragments: best verb from take 3, best clause from take 1. The comp is the printed line; the takes stay archived.
- **Auditions** — put any word, title, or line in a **yellow audition spotlight** and cycle alternates *in place* without committing — try five chapter titles, five names for the villain, five last lines, previewing each in context. Pick one and the rest wait in the spotlight forever.

### Loop, Metronome, Quantize, Voice Patches
- **Loop** — set an in/out and the Reader replays a troublesome bar on repeat until you hear the snag.
- **Metronome** — a click track on **stressed syllables**. Turn it on to feel your meter; set a target tempo for punchy prose or verse. Great for openings and last lines.
- **Quantize** ⚠️ WILD CARD — snaps every sentence's rhythm to a beat grid. Produces eerily musical, deeply robotic prose. Ships with a skull icon and the copy: *"Snap prose to the grid. (Here be robots. 5% wet, max.)"* A satire and a scalpel at once.
- **Voice Patches** — full console presets that re-rig the entire Board to a **sound**: *Late Hemingway* (dry, gated, compressed, Anglo-Saxon EQ, close pan), *Baroque* (wet reverb, Latinate mids up, dynamics wide), *Noir* (dark, compressed, clipped), *YA First-Person* (bright top, intimate pan, low exposition). Load one and every fader, band, and threshold snaps to that voice. Save your own patch: **your sound, recallable.**

---

## 6. THE DARKROOM — developing the texture of the prose
*(origin: Photoshop, with a nod to Lightroom)*

### Draft Layers / Passes
**Origin:** layers.
**New name:** **Passes.**
**UX copy:** `☑ Skeleton ☐ Sensory ☑ Dialogue ☐ Subtext ☑ Imagery`
**What it does:** the same passage lives as stacked layers — **Skeleton** (plot bones), **Sensory** (the five senses), **Dialogue**, **Interiority**, **Subtext**, **Imagery**. You draft in *passes*: lay the skeleton, then flip on Sensory and flesh it, then Subtext.
**How it behaves:** toggle a pass to read only the bones (structure audit) or to see how much sensory skin you've actually laid down. Reorder passes to change what dominates. Non-destructive: nothing you turn off is gone.

### Masks (layer masks)
**Origin:** layer masks.
**New name:** **Reveal Masks.**
**What it does:** paint where a pass **shows through** without deleting the rest. Mask the Subtext pass so the second meaning only surfaces in three key scenes; erase the mask, not the words.
**How it behaves:** classic non-destructive masking. A soft brush **feathers** where the subtext bleeds in gradually vs. hits like a slap.

### Blend Modes
**Origin:** blend modes.
**New name:** **Blend Modes.**
**What it does:** how a pass combines with the text below. **Multiply** — the Subtext pass *darkens* every literal line beneath it (irony, dread). **Overlay** — subtext bleeds through the surface. **Screen** — comic relief lightens a grim scene. **Difference** — see only where two pressings disagree.
**How it behaves:** set once, applies live in playback and in the typeset page. The single strangest, most generative panel for literary texture.

### Adjustment Layers
**Origin:** adjustment layers.
**New name:** **Adjustment Layers.**
**UX copy:** `Adjustment: Past → Present (whole book) · previewing, not committed`
**What it does:** a non-destructive lens over everything beneath, changing how it *reads* without changing the words. Audition the **entire book in present tense**, or in **first person**, or one notch **more formal**, or **British spelling**, all as a live preview.
**How it behaves:** stack them, toggle them, reorder them — the book re-renders through the stack on the fly. It only *previews.* When you love it, **Bake** to make it real; until then, one click and you're back. Rewrite the whole manuscript's tense in your head before rewriting a single word on the page.

### Tone Curve, Histogram, Levels
- **Tone Curve** — remap emotional/tonal range like a color curve. Lift the shadows (a shaft of hope into a bleak passage), crush the blacks (darken), boost contrast (heighten the conflict). A gentle S-curve makes a flat scene dramatic.
- **Diction Histogram** — distribution readouts: sentence-length, word-length, part-of-speech, sentiment. See at a glance whether you're **clipping** (all choppy, all short) or **muddy** (all long, all soft).

### Dodge & Burn
**Origin:** dodge and burn.
**New name:** **Dodge & Burn.**
**UX copy:** `Burn: make it land heavier · Dodge: let it recede`
**What it does:** local emphasis brushes. **Burn** a phrase to add weight — the studio tightens it, strips modifiers, gives it its own line, lets it hit. **Dodge** to soften — let necessary exposition recede into the background so it doesn't compete.
**How it behaves:** brush over prose; the emphasis rises or falls under the cursor like exposure. Burn the last line of the chapter until it detonates; dodge the plumbing so no one notices the pipes.

### The Healing Brush
**Origin:** the healing / spot-healing brush.
**New name:** **the Healing Brush.**
**What it does:** paint over an awkward clause and it **heals from the surrounding texture** — sampling your own voice on either side to re-knit the bump so the patch is invisible.
**How it behaves:** unlike a generic rewrite, it matches the local register, rhythm, and diction it heals into. A clunk vanishes into your style, not into "AI voice."

### The Clone Stamp
**Origin:** the clone stamp.
**New name:** **the Clone Stamp.**
**UX copy:** `Alt-click to sample a cadence · stamp to echo it`
**What it does:** alt-click a phrase, image, or **rhythm** to sample it, then stamp a deliberate echo elsewhere — plant a callback, rhyme a cadence, mirror the opening image in the finale.
**How it behaves:** stamps carry a faint link so you can see your echoes on the Readline as a constellation. Craft your motifs on purpose instead of hoping.

### Generative Expand / Content-Aware Fill  ⚠️ (assistive)
**Origin:** content-aware fill; generative expand.
**New name:** **Expand.**
**What it does:** select a gap — `[[they finally argue here]]` — and fill it in your surrounding voice; or drag the **canvas edge outward** and the studio drafts the scene that logically precedes or follows.
**How it behaves:** always framed as **coverage, not canon** — generated material lands on a distinct **Draft** braid, tinted, unmixed, clearly "keep or cut." You never wake up unsure which words are yours.

### Smart Objects (live snippets)
**Origin:** smart objects.
**New name:** **Smart Objects.**
**UX copy:** `Linked: Mara's eyes (grey) — 14 instances · edit source to update all`
**What it does:** a linked, reusable text object — a character's physical description, a recurring refrain, a worldbuilding fact, legal boilerplate. Edit the source once; every instance updates.
**How it behaves:** kills continuity drift dead. Change the eye color, the town's name, the exact wording of the refrain — everywhere, instantly, consistently. Break the link on a single instance when you want a *deliberate* variation (and the studio notes it so it's clearly a choice, not a mistake).

### Smart Select (selections / lasso / magic wand / select subject)
**Origin:** the selection family.
**New name:** **Smart Select.**
**What it does:** select by meaning, not position. *"Select all dialogue." "Select every line Devi speaks." "Select all passive voice." "Select every adverb." "Select everything in past perfect."* **Magic Wand** = select all sentences rhythmically like this one. **Select Subject** = grab every action beat of the scene's protagonist. **Invert** to select the scaffolding (everything that *isn't* dialogue). **Feather** to blend an operation at the edges.
**How it behaves:** once selected, any Board or Darkroom operation applies to the whole selection — burn every one of Devi's lines a notch hotter, gate the filler only inside exposition, EQ just the passive voice into active. Surgical, book-wide.

### Structure Grid (guides / grid / snapping)
**Origin:** guides, rulers, grid, snapping.
**New name:** **the Structure Grid.**
**UX copy:** `Overlay: Three-Act · Save the Cat · Hero's Journey · Freytag`
**What it does:** overlays a chosen structural template as guides on the Readline. Beats snap to structural marks; you see where your midpoint *actually* falls vs. where the model wants it.
**How it behaves:** `your midpoint's drifting to 58% — pull it home?` Snap a beat to the "all is lost" guide and downstream beats ripple to accommodate. Structure as a magnetic overlay, not a straitjacket — toggle it off any time.

---

## 7. STUDIO-WIDE — the rest of the desk

### The Inspector
**Origin:** the inspector panel.
**New name:** **the Inspector.**
**What it does:** context-sensitive readout of whatever you've selected — a word, a beat, a whole side. Shows: **runtime**, rhythm sparkline, sentiment, POV & tense, register, who's on stage, which braids/motifs are present, what's set up here and where it pays off, role balance, Drift risk.
**How it behaves:** it *reshapes* per selection. Click a word: synonyms in-register, its echo count, its first/last appearance. Click a scene: everything above. Click the whole book: the macro dashboard. One panel, infinite altitude.

### The Library / The Morgue (bin / browser)
**Origin:** the project panel / bin / event browser.
**New names:** **the Library** (working material) and **the Morgue** (the archive of cut darlings, research, notes, transcribed voice memos).
**How it behaves:** nothing you cut is destroyed — cut beats go to **Outtakes**, never the trash. Filter by keyword, role, favorite, or rejected, FCP-style. A darling you cut in draft two is one search away in draft nine.

### The History Reel & Snapshots
- **The History Reel** (history states) — a scrubbable jog-wheel of every state; spin back through your own decisions.
- **Snapshots** — photograph the entire manuscript as a named still: *"Agent draft," "Before I cut the mother," "The brave version."* Branch fearlessly; each snapshot is a full recallable pressing.
- **Onion Skin** (comparison / diff) — borrowing the animator's term: **ghost a previous snapshot under the current one** and see exactly what moved between drafts, word by word, like tracing paper. Or use **Difference** blend to show *only* the changes.

### The Booth (record)  ⚠️ WILD CARD
**Origin:** the record button; dictation; punch-in.
**New name:** **the Booth.**
**UX copy:** `● Read it aloud. We'll lay the waveform under the words.`
**What it does:** hit record and **read your chapter aloud.** LONGPLAY transcribes nothing new — it lays the **audio waveform of your own voice under the text**, aligned word to word.
**How it behaves:** every place you stumbled, backed up, or sped through in embarrassment shows as a bump, a gap, or a rush in the waveform beneath the sentence — *the physical body of the prose.* The mouth doesn't lie: if you couldn't say it, the reader can't hear it. **Punch-in Revise** lets you set an in/out and re-record just one paragraph live, overwriting it in a single fresh pass without staring at the corpse of the old one. (Wild card: turns the writer's body into a meter.)

### The Rack (plugins / effects)
**Origin:** the effects rack / plugin chain.
**New name:** **the Rack.**
**What it does:** slot "effects" onto a braid — **Foreshadow** (finds places to plant seeds), **Continuity** (watches Smart Objects and timelines), **Sensory** (flags scenes starving for the five senses), **POV Filter** (enforces what this narrator could actually know). **Bypass** any effect to A/B with and without.
**How it behaves:** a signal chain for prose. Reorder effects; the order matters. Bypass everything for a clean read; flip them on for the diagnostic pass.

### Rooms / Workspaces (screensets / layouts)
**Origin:** Logic screensets; Premiere workspaces.
**New name:** **Rooms** (recalled with `1`–`5`, saved like screensets).
**Behaviors:** **Blank Page** (draft), **Edit Bay** (arrange), **Board** (mix), **Darkroom** (texture), **Reading Room** (playback). Build custom rooms and bind them to keys. The studio remembers a room per phase of the work and can auto-suggest: *"You've been drafting three hours — want the Board?"*

### The Transport
**Origin:** the transport bar.
**What it is:** `⏮ ◀◀ ▶/⏸ ▶▶ ⏭ ↺loop ●rec` plus the **reading-tempo dial**, the **runtime counter** (position in `h:mm` and % of book), and **Return to Top**. **J-K-L Shuttle**: J re-reads backward, K holds, L skims forward; tap L twice to skim at 2× and feel exactly where your own attention wants to bail.

### Mastering / Bounce (render / export)
**Origin:** render / bounce / export; loudness mastering.
**New name:** **Mastering.**
**UX copy:** `Master to: Agent Submission (Shunn) · EPUB 12pt · Paperback 5×8 · Substack · Screenplay · Query Letter`
**What it does:** bounces the book to a target format *and* runs a final **mastering pass** — style-consistency sweep, typographic cleanup, echo check, one last Filler Gate, loudness normalization (so no chapter is wildly hotter than the rest).
**How it behaves:** presets for every destination. A **Loudness Spec** lets a thriller be mastered relentlessly "hot" or a literary novel left with wide dynamics and lots of air. **Stems** export separate strands for a co-writer or editor: a dialogue-only stem, a single character's arc stem, the plot-only skeleton. **Lock/Freeze** a finished chapter so mastering and ripple edits can't touch it until you unfreeze.

---

## 8. The full user journey — one night in the studio

**11:02 p.m.** A novelist opens the session. It loads as a record on a turntable: *Side A — 2h 41m · Side B — 1h 58m.* She presses `1`. **The Blank Page.** Nothing but a cursor and a runtime counter. She's stuck on chapter nine, so she doesn't type — she presses `●` and steps into **the Booth**, reading chapter eight aloud to find her voice again. When she stops, the waveform of her own voice is lying under the text like sediment. She sees it immediately: a three-second gap and a stumble at the paragraph she's always hated. *There it is.* The mouth doesn't lie.

**11:20 p.m.** She hits `2`. **The Edit Bay.** The Readline spreads out, groove-fat where the book is loud, thin where it's quiet. She presses **space**. The **Reader** starts to play chapter nine at 240 wpm, karaoke-lighting each word, and she watches the **Drift** needle. Two minutes in, the needle swings toward *gone*, the text hazes grey, and a flag drops: `reader left the room here.` She doesn't argue with it. She grabs the scene's head handle — grey **pre-roll**, four lines of throat-clearing — and trims to the entrance. Then **Ripple**: everything downstream slides up, and the runtime chip ticks down 40 seconds. She drops a `💎` flag on the one line worth keeping and blades the rest with `B` — the **Caesura** — sending the darling to **Outtakes**, not the trash.

**11:48 p.m.** She notices the **B-plot** braid has gone dark for 41 minutes; the studio already flagged it. She **solos** the B-plot and reads the whole subplot straight through in one sitting — it's thin. She checks a **Chekhov Pin**: a revolver set in chapter two, its wire hanging **slack and grey** across the Readline. *Loaded, never fired.* She drags the payoff onto chapter nine; the wire snaps taut.

**12:15 a.m.** `3`. **The Board.** She loads the **Voice Patch** she saved months ago — her own sound — and the whole console re-rigs. On the **Diction EQ** the midrange is a fat ugly bump: too abstract. She sweeps the mids and the offending words light up in the text; she cuts the mud. The **Filler Gate** floor comes up and 200 "justs" and "reallys" duck out of existence. Then the beautiful part: she opens **Spectral Repair**, and there in the spectrogram, "shimmered" **glows** six times across one side. She lassos the streak and heals it. Last, she draws a **Tension Automation** curve for the chapter — the climb she wants — and the studio shades red exactly where her actual signal went flat against it. She rides the **Presence** fader on the Theme braid while it plays, ducking the exposition, lifting the dread.

**12:52 a.m.** `4`. **The Darkroom.** One sentence still clunks. She takes the **Healing Brush** and paints over it; it re-knits from the voice on either side, invisible. She **Burns** the last line of the chapter — it tightens, gets its own line, lands. She drops a **Past → Present** **Adjustment Layer** over the whole book just to hear it, decides against it, one click, gone. She edits one **Smart Object** — the character's grey eyes become "the colour of wet slate" — and fourteen instances update across the book at once.

**1:30 a.m.** `5`. **The Reading Room.** No tools. She sits on her hands and lets the **Reader** play the finished chapter at 180 wpm, savoring speed. The Drift needle holds at *rapt* the whole way. The Engineer prints one line at the bottom: **"Nice take. Print it."** She takes a **Snapshot** — *"The brave version"* — and finally **Masters** a stem to send her editor. `Mastered. Runtime 4h 33m. Go get a coffee, you earned the runout groove.`

---

## 9. Wild cards (flagged, on purpose)

1. **The Reader-Drift Simulator (§4).** A synthetic bored reader whose eyes skim: when your signal drops, the playhead speeds up on its own and the prose visibly blurs and greys — *"reader left the room here."* The most honest and most brutal tool in the building. Off by default; ships with a warning. **The boldest idea here.**

2. **The Booth (§7).** Record yourself reading aloud and the waveform of your own voice lands under the text, aligned word to word — every stumble, gap, and rushed breath made visible as the physical body of the sentence. Turns the writer's own mouth into a diagnostic meter. Plus **Punch-in Revise** to re-record a single paragraph live.

3. **Quantize (§5).** Snap every sentence's rhythm to a beat grid. Produces prose that is eerily musical and unmistakably robotic. Half scalpel, half satire of over-editing; ships with a skull icon and a hard 5%-wet ceiling. (Runner-up wild card: the **Pace Ramp** — dilate a heartbeat into a page, crush a year into a line.)

---

## 10. The ethic (why any of this is allowed to exist)

Every panel in LONGPLAY obeys one rule: **it shows you your own signal; it never fakes the signal for you.** Meters measure. Scopes reveal. The Reader plays back what's actually there. When the studio generates — Expand, Healing, Segues — the output lands on a tinted **Draft** braid, unmistakably "coverage, not canon," yours to keep or cut. The writer is the producer. The reader is the playhead. The studio is the engineer at the desk who has heard ten thousand books and will tell you, without flattery and without cruelty, exactly what yours sounds like as it plays.

**"I don't judge the words. I show you the levels. You make the calls."**
