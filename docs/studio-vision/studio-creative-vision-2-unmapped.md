# LATENT
### The unmapped instruments — a writing surface for screen.
*You're typing words. It's already a film. LATENT shows you the film you can't see yet — and the audience's mind you're actually composing.*

> Round one mapped writing onto Premiere, Logic, and Photoshop. This is the territory none of those tools can reach, because it isn't in the words — it's in what the words **become** and in **who decodes them.** None of these are renamed timelines, mixers, or layers. They are native to one strange fact:

**A screenplay is the most lossy, most underdetermined document in art.** A hundred words become a hundred million dollars of image, sound, performance, and edit, decoded and re-imagined by thirty different minds who each hallucinate a different movie. The writer controls none of it and can see none of it. Every screenwriting tool ever built helps you *format the words.* Not one helps you see the **latent film** inside them, or the **audience's mind** you are secretly building. That's the unmapped continent. Here is what lives on it.

---

## The two things you're actually authoring (and no tool models)

1. **The latent film** — the distribution of movies your words could turn into. Not one film; a *cloud* of possible films, wide where you're loose and tight where you're precise.
2. **The audience's mind** — a viewer is not a reader. A viewer is a *state*: what they know, what they wrongly believe, what they're dying to find out, what they're afraid of, what they've forgotten. Screenwriting is the art of **composing that state over time.** No writing surface has ever treated the audience as a mind you author moment to moment. LATENT does.

Everything below serves one or both.

---

# I. AUTHORING THE AUDIENCE'S MIND
*The deepest unmapped territory. You are not describing events; you are sculpting what a stranger in the dark knows and wants.*

### 1. The Knowing (the irony engine)
**What it does:** models **information as objects** and tracks, for every character *and for the audience as a first-class "character,"* one of four states per fact: **knows / suspects / believes-falsely / doesn't-know.** As you write, you *declare reveals* ("the audience learns the gun is empty here"). LATENT then continuously computes the three engines of screen tension from the gaps:
- **Suspense** = audience knows, character doesn't (the bomb under the table).
- **Surprise** = nobody knew, including the audience (the reveal).
- **Mystery** = a character knows, audience doesn't (we're chasing them).
- **Dramatic irony** = audience holds a truth two characters each half-hold.

**How it behaves:** a live **Irony Gap** ribbon runs under the scene. When the audience knows something Sarah doesn't, the ribbon glows — and the wider/longer the gap, the hotter the suspense reading. It catches the two errors no draft catches by eye: (a) a character *accidentally learns* something too early — `Marcus can't say this; he found out in scene 12` — and (b) a "twist" that isn't one because **the audience already knew** — `you planted this in the cold open; this isn't a surprise, it's a confirmation.` You can literally *audition an information order*: drag the "audience learns X" marker earlier or later and watch suspense/surprise/mystery trade places across the whole film. **This is the screenwriter's core craft — controlling who knows what, when — and it has never been a tool.**

### 2. The Open-Loop Ledger (the question economy)
**What it does:** tracks every **dramatic question** the film raises — *who is she? what's in the box? will they say it? is he lying?* — as an open loop, and every moment one is **answered, deepened, or abandoned.** Screen tension is not conflict; it's *open questions the audience needs closed.*
**How it behaves:** a stack of glowing loops sits in the margin, each with an **age** (how long it's been open) and a **heat** (how badly the audience wants it closed). It surfaces the two silent killers: **too many hot loops open too long** = `audience is drowning — 6 unanswered questions, oldest 40 min` (confusion reads as boredom), and **all loops closed with none reopening** = `no pull — nothing is being asked for the next 8 minutes` (the "why am I still watching" dead zone). Close a loop and it plays a small satisfying *click.* Abandon one and it turns grey and asks, at the end, `you opened this in reel 1 and never paid it — cut the setup or write the payoff.`

### 3. The Delivery Channels (show / hear / tell — made literal)
**What it does:** every story-fact the audience receives is tagged by **how it arrives**: **SHOWN** (image/behavior), **HEARD** (dialogue/sound), or **TOLD** (voiceover, title card, chyron). LATENT keeps a running **channel mix.**
**How it behaves:** a three-band readout for any scene, act, or the whole film. When 80% of your information is arriving through dialogue, it flags: `this is a radio play — the eyes have nothing to do.` For any individual fact it asks the screenwriter's most important question automatically — `the marriage is failing: currently TOLD (she says "we're falling apart"). Show it instead?` — and it can find every fact that is *only* told and offer to route it to the eyes. It is "show, don't tell" turned from a slogan into an instrument.

### 4. The Withhold (the camera's secret)
**What it does:** lets you author **what the frame deliberately refuses to show** as a positive, tracked object — the killer's face, what's in the trunk, whether she took the pills.
**How it behaves:** mark a Withhold and LATENT guards it across the entire script: if in a later scene your prose accidentally *reveals* the withheld thing (a stray line names the killer, a reflection shows the face), it flags the **leak** — `Withhold breached in sc. 44: you named him.` It also tracks the withhold's **strain** — how long an audience will tolerate not being shown before it feels like a cheat rather than a tease — and pairs with The Knowing so the eventual reveal is timed against what the audience already suspects.

---

# II. THE PAGE→SCREEN GAP
*The words are a lie about their own size and specificity. These see through the lie.*

### 5. The Two Clocks (felt-time vs page-time)
**What it does:** the industry's "one page ≈ one minute" is a fiction. LATENT estimates **felt screen-time from the content itself** — action density, the physics of the described movement, implied pauses, described silences, the weight and cutting-rhythm of a beat — and shows it beside page-time. (This is not "reading time." Nobody reads a film. This is *how long it will play in a theater.*)
**How it behaves:** every scene carries **two numbers**: `Page 1⅛ · Screen ~3:40`. A wordless action page that reads in 15 seconds but plays for four minutes shows a **3× dilation** flag — and asks the only question that matters: `intended breathing room, or a stall?` A rapid-fire two-page argument that plays in 40 seconds gets the inverse. Now when a producer says "this scene feels long," you already knew, and you knew *which kind* of long. The **felt-time** total is the runtime you actually pitch.

### 6. The Variance Field (how many films is this?)
**What it does:** measures the **directorial underdetermination** of your prose — the *spread* of films a given line could become. "He enters the room" is a thousand films; "He enters sideways, filling the doorway, and the room goes quiet" is a dozen. Underdetermination is not a flaw — sometimes you *want* to hand the director an open field; sometimes you must lock a beat to the millimeter.
**How it behaves:** each action beat carries a **fog gauge**. Loose prose reads as fog; precise prose reads as crisp. You *paint intention* onto the fog: mark a beat **"director's playground"** (leave it wide — LATENT then stops nagging you for detail there) or **"locked"** (LATENT flags every ambiguity that could let the beat drift — `"she reacts" could be 40 different performances; is any of them wrong for you?`). It turns the eternal screenwriting tension — *specify vs. trust the room* — into a dial you set on purpose instead of by accident.

### 7. The Unfilmable Detector
**What it does:** scans for every sentence carrying information that **cannot be photographed or heard** — internal thoughts, undramatized backstory, a character's history, un-shown motives: *"He remembers the summer his father left." "She has always feared water." "He knows she's lying."*
**How it behaves:** underlines the unfilmable in a color that means *this will not reach the screen,* and for each one asks: **`how does the audience get this?`** — offering the three doors (show it as behavior, let a character say it, or admit it's just for you and cut it). It's a brutal, clarifying pass that separates the novel hiding inside your screenplay from the film. Run it on a full draft and the ratio of unfilmable-to-filmable becomes a health score: `31% of your story lives in people's heads. The camera can't go there.`

### 8. The Reads (the divergence map)
**What it does:** a script is decoded by dozens of minds who each build a different film. LATENT generates (or ingests from real collaborators) **N independent interpretations** of an ambiguous scene and shows where the reads **cluster** (your writing is doing its job) and where they **scatter** (a communication failure hiding in plain, grammatical prose).
**How it behaves:** ask for the reads on a scene and it returns a **divergence map**: on tone, on who the scene is "about," on what just happened, on whether a line is sincere or sarcastic. Tight clustering = green. A wide scatter on something *that matters to the plot* = red: `9 reads, 5 think she's forgiving him, 4 think she's threatening him. If you don't care, leave it. If you do, the page isn't carrying it.` It externalizes the writer's blind spot — *you always know what you meant,* so you can never see your own ambiguity. This can.

---

# III. SEEING vs HEARING
*Film is two streams. Prose fuses them. These pull them apart as a craft primitive.*

### 9. Eye/Ear Desync (the counterpoint ledger)
**What it does:** lets you author the **seen** and the **heard** as two independently-composed streams, and scores their **relationship** at every moment: **Sync** (they say the same thing), **Counterpoint** (they say different, richer things), or **Redundant** (they say the same thing *and it's wasteful*).
**How it behaves:** write the wedding toast (HEARD) over the bride crying alone in a bathroom (SEEN) and LATENT marks it **Counterpoint** and warms to it — `the ear is celebrating, the eye is grieving; this is where films get their power.` Write "I'm so angry" over a shot of a man punching a wall and it flags **Redundant** — `the eye already said this; let the ear do something else, or go silent.` It also detects where sound should **lead or trail** the image (the sound of the next scene bleeding under this one; a scream that arrives a beat before the cut) and lets you author those seams *in the writing,* where no format has ever allowed it.

### 10. The Frame (simultaneity author)
**What it does:** a sentence can foreground only one thing; a frame shows everything at once. LATENT lets you author the frame's **simultaneity** — foreground, background, and edge-of-frame — as parallel strands the linear sentence can't hold, and keeps every element **alive** for as long as it's in shot.
**How it behaves:** you write the two lovers arguing in the foreground and, on a parallel frame-strand, the child watching silently from the doorway behind them. LATENT keeps the child **present** on the frame-map for the whole scene and pokes you if you forget they exist — `the kid in the doorway hasn't reacted in 90 seconds; are they still in frame?` — killing the single most common screen-writing amnesia: the person in the background who evaporates. You can also mark **who the frame is favoring** so a later shift of emphasis (the camera abandoning the speaker to watch the listener) is authored, not accidental.

### 11. Held Beats (writeable silence)
**What it does:** makes **duration and silence first-class, authored objects.** Not "a beat" as a vague word on the page — an actual measured, dramatically-loaded absence.
**How it behaves:** drop a Held Beat and set it: `HELD — 4 sec — no one speaks — she decides not to tell him.` It occupies felt-time (feeds The Two Clocks), carries a **playable intention** for the actor even though nothing is said, and shows on the page as a weighted bar rather than a throwaway. LATENT tracks your film's **silence budget** and flags the wall-to-wall-talk script that never once lets the audience just *watch* — `no held beat in 12 minutes; the film never breathes.`

---

# IV. THE PERFORMANCE LATENT
*The actor fills the gap between the line and the truth. These author that gap.*

### 12. The Underline (subtext & the on-the-nose meter)
**What it does:** for any line of dialogue you author **two things**: the **text** (what is said) and the **under** (what the character is actually *doing* to the other person — the playable objective: to wound, to seduce, to stall, to forgive). The under is never printed in the shooting script; it is the actor's fuel and the writer's test. (This is not a "layer" you view — it's a hidden objective the surface line must *carry without stating.*)
**How it behaves:** LATENT computes an **on-the-nose score** = how much the surface text redundantly announces the under. If the line is "I want to hurt you" and the under is *to hurt him,* it flares red: `you're saying the quiet part out loud.` If the surface is "There's more coffee if you want it" and the under is *to hurt him,* it glows green: `the line is carrying it.` It also draws each character's **objective line** across a scene — a want that should shift and never flatline — and flags the scene where someone wants the same thing at the same intensity from first line to last: `Dana's objective is a flat line; she has nothing to play.`

### 13. The Playable Verb (actability meter)
**What it does:** film is behavior, not states. This flags every direction that hands an actor an **unplayable abstraction** — *"she realizes the futility of it all," "he is consumed by regret," "they fall in love"* — because you cannot *do* a realization; you can only do the behavior that shows it.
**How it behaves:** underlines the unactable and offers the **playable translation** — `"consumed by regret" → what does he DO? (re-reads the text he can't unsend; puts the second glass back in the cupboard.)` It's the externalizing engine for performance, the twin of the Unfilmable Detector but aimed at the actor's body instead of the camera's eye.

### 14. The Recast Test
**What it does:** dialogue is written for a "character" but performed by a specific voice. This runs your lines through **abstract vocal archetypes** — not real actors — to expose whether the writing only works for the one star you're imagining.
**How it behaves:** flip a scene into *the weary baritone,* then *the manic ingénue,* then *the flat menacing whisper.* If the lines only sing in one register and collapse in the others, you're leaning on charisma **the page doesn't contain** — `these jokes only work if the reader hears a specific comedian; the words aren't funny, the imagined delivery is.` Robust dialogue survives recasting. This tells you, before a single audition, whether you wrote a character or a impersonation.

---

# V. THE SPATIAL & EDIT LATENT
*The words imply a geometry and an edit the writer never sees. These reveal them.*

### 15. The Geography Keeper (the screen-direction sentinel)
**What it does:** infers the **implied 3D space** of a scene from the prose — who is where, who faces whom, what's offscreen, which way people move — and enforces screen-grammar continuity **at the writing stage,** which a word processor cannot do because it requires understanding space from sentences.
**How it behaves:** you write "she looks left, toward the window," then later "he enters on her right, blocking the window." LATENT throws a **geometry contradiction** — `the window can't be both left and right of her; your eyelines will cross.` It quietly maintains the **180° line,** the exits and entrances, the where-is-the-door of a room, and warns when a described move is spatially impossible or would confuse the cut. It also keeps a **standing set memory** so the kitchen has the same layout in scene 3 and scene 60.

### 16. Cut-Ability (the edit latent)
**What it does:** reads a scene and reveals where an editor could naturally **cut** — not to direct, but to expose whether the scene is *edit-friendly* or a director's trap.
**How it behaves:** it highlights the natural edit points implied by dialogue rhythm and action, then flags the danger: a monologue or action block with **no natural cut point** for two minutes gets `uncuttable — one angle, no way out; is that the intent?`; a line that can only be shot one way gets marked an **orphan** — `this boxes the director into a single setup.` A scene with rich cut-ability gets a green **"cuts like butter."** It hands the writer, for the first time, a preview of the *editability* they are baking into the words.

### 17. The Rhyme Radar (visual & aural echoes)
**What it does:** surfaces the film's emerging **visual and sonic grammar** — when two scenes share an image (a spinning wheel / a spinning record), a sound, a shape, a gesture — so you can *cut them together thematically on purpose,* or catch when you've unknowingly repeated a strong image and **diluted its one big moment.**
**How it behaves:** it maps recurring images as constellations across the script. `the color red appears meaningfully 3× (blood, dress, brake light) — a motif forming; want to seed a 4th?` vs. `the "hands trembling" beat has now happened 6 times; it's lost its charge — spend it once.` It's how a film's visual rhymes get authored in the writing instead of discovered in the edit.

---

# VI. WILD CARDS ⚠️

### W1. The House (the audience simulator with contagion)
**What it does:** not a lone reader — a simulated **theater full of people.** It models where a *room* laughs, gasps, leans in, cries, or checks a phone, including the **contagion physics** a solo model misses: a laugh that needs the room primed by an earlier laugh; a scare that only lands if the crowd was lulled first; the collective "oh no" that spreads.
**How it behaves:** run The House on a comedy and it shows the **laugh map** — and the dead patch where three jokes fired with no setup so the room never warmed up: `first laugh arrives at 9:00 — too late; the room hasn't agreed to laugh yet.` For horror it shows the **tension floor** and where a jump scare is wasted because the crowd wasn't lulled. It even models **the phone-check** — the collective micro-boredom where a theater's attention fractures — as a contagion, not a solo drift. **Bold, strange, and the truest test of screen writing: it plays to a crowd, not a page.**

### W2. Production Entropy (the survivability model)
**What it does:** a screenplay is never filmed as written — the location falls through, the day gets cut, the child actor can only work four hours, the scene dies in the edit for time. This **stress-tests the story against real production disaster** while it's still just words.
**How it behaves:** feed it the entropy — `cut the rooftop location` / `lose 8 pages for budget` / `the ending gets trimmed for the test screening` — and it shows the **blast radius**: `if the rooftop goes, three payoffs die and the Chekhov phone never rings.` It scores each thread's **survivability** — robust threads that survive mutilation vs. fragile ones that shatter if a single scene moves — so you can build a script that *bends instead of breaks* when it meets the real world. Screenwriters have never been able to see, in advance, which parts of their story are load-bearing under production.

### W3. The Blueprint Mirror (write from the film, back to the words)
**What it does:** inverts the entire act of screenwriting. Instead of only writing words that *become* a film, you can nudge the **latent film** — say "this beat should feel like a slow push-in that lands on her eyes; the room should go quiet a half-second before she speaks" — and LATENT **back-translates** that intended screen-experience into the *prose choices* that would produce it (a shorter action line, a Held Beat, a J-cut of sound, a Withhold), then lets you accept them into the words.
**How it behaves:** you describe the *experience you want the audience to have,* not the words, and it proposes the writing that conjures it — closing the loop between the felt film in your head and the impoverished lines on the page. It treats the screenplay not as the thing you write but as the **compiler target** of the film you already feel. (Wildest of all: the writer stops writing words and starts *specifying an experience,* and the words fall out of that.)

---

## The single most unexplored territory

**Authoring the audience's mind as a first-class, modeled object.**

Every writing tool in existence — including round one's LONGPLAY, which modeled the reader's *attention* — treats the reader/viewer as a passive recipient to be measured. None treats the audience as a **mind with a state you compose moment to moment**: what they know, what they falsely believe, what they've forgotten, what they're desperate to find out, what the camera is withholding from them. Yet *that composition — controlling what a stranger in the dark knows and wants, and when — is the entire secret craft of screenwriting.* Suspense, surprise, mystery, irony, the twist, the setup and payoff, the reveal: all of them are just **operations on the audience's information state.** The Knowing, the Open-Loop Ledger, the Delivery Channels, and the Withhold are the first four instruments for it, but the territory is vast and effectively untouched. Build the surface where a writer *sculpts the viewer's mind directly,* and you have built the first true instrument for screen storytelling. Everything else — format, timeline, even the latent film — is downstream of it.

---

## Why none of this is analogy

No timeline, no mixer, no EQ, no layer stack. These instruments exist only because a screenplay is **words that must become image + sound + performance + edit, decoded by many minds, watched by a crowd, and mangled by production.** They measure underdetermination, model the viewer's knowledge, pull the eye apart from the ear, translate the unfilmable, and stress-test the blueprint against reality. They are not borrowed from other crafts. They are what a writing studio becomes when it finally admits what the writing is *for.*

**"Stop writing the page. Write the film that's already latent in it — and the mind of the person who'll watch it."**
