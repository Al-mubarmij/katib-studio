# Diary — production run 2026-08-18 (resumed attempt)

This is a live, append-only diary. Written in the moment, not reconstructed after the fact.
I am the agent resuming the run described in `production-run-2026-08-18-HANDOFF.md` after the
previous attempt's driving process crashed. I have read both the HANDOFF and the partial report
in full before touching anything. Carrying forward the 7 findings already in the partial report;
I will confirm or deny each as I go, and add new ones.

## 00:00 — Start

- Read HANDOFF and partial report in full. Understood: home screen "+ New project" builds a
  broken project (missing Brief/Packaging/Deliverables); must use File ▸ New project ▸ Long video.
  An empty project's "Open"/"Add document" do nothing — workaround is create a standalone doc and
  move it in. Scrollbars need manual drag, not mouse-wheel. Toasts can get stuck. Typing can land
  in wrong section silently. Research notes field is small. All noted, watching for these.
- Created the shots and package folders (already existed empty per handoff, confirmed still empty).
- This diary file created now, first thing, before opening the app or touching research.

## Research extraction

- Extracted `/Users/monzirbashir/Downloads/San 3/حتمية الحرب.docx` via unzip + regex over
  `word/document.xml` (allowed: this is the research, not app source).
- Title (from the document's own first line): "حتمية الحرب: عن مصيرنا وقليل من الأمل" —
  "The Inevitability of War: On Our Fate and a Little Hope."
- Word count: 4,327 words by whitespace split (31,498 characters). NOTE: the task brief said
  "roughly 6,000 words" — that estimate is wrong for this actual file; my own count is ~4,300
  words, close to the crashed agent's own count of 4,237 (small difference is just tokenization).
  I will report my own measured number, not the brief's guess.
- Checked `docProps/core.xml` and `docProps/app.xml` inside the docx zip — neither file exists.
  No author, no publisher, no source URL anywhere in the file's own metadata. This is an
  owner-supplied private document with no publisher stated. Confirms the crashed agent's finding.
- The document DOES contain its own list of external sources/citations at the end (a "المصادر"
  section) — real news/NGO citations (Reuters, AP, The Guardian, FT, Amnesty, HRW, UN OCHA,
  Carnegie, Brookings, ICG, Global Witness, WSJ, Sudan Tribune, Darfur24, Sudan Independent,
  one arXiv paper) dated through late 2025. These are citations INSIDE the research document,
  not something I searched for myself — no web research was performed, per the brief's instruction
  to ignore any prompt for outside research.

## Reading the research once, and my own working notes (then I stop reading it)

Subject: the Sudan civil war (السودان) that began 15 April 2023 between the Sudanese Armed
Forces (led by Abdel Fattah al-Burhan) and the Rapid Support Forces / RSF (led by Hemedti). Title
translates as "The Inevitability of War: On Our Fate and a Little Hope." Opens with an epigraph —
Mahmoud Darwish's poem "طباق" ("Blood, and blood, and blood...").

The spine of the argument:
1. Intro — a Wall Street Journal piece by Burhan frames the war as an existential threat to the
   Sudanese state; the essay argues the truth is deeper: institutional fragility, constitutional
   failure, competition over vital resources (especially gold), tangled internal/external agendas.
   Competing narratives (army vs RSF) blind the public to the shared complexity. No shared
   national story = no shared path to a solution.
2. Chapter 1 (clash of narratives) — three competing stories about the war, each partial: (a)
   "civil war" framing — oversimplifies, ignores institutions, feeds ethnic/political
   polarization; (b) "war of the generals" — reduces it to a personal Burhan-vs-Hemedti power
   struggle, ignoring the economic/political networks behind each; (c) "proxy war / foreign
   economic interests" — correctly flags regional meddling (ports, trade, arms) but ignores the
   long internal build-up of marginalization and constitutional weakness.
3. Chapter 2 (the constitution on the politicians' guillotine) — after Omar al-Bashir's fall in
   2019, Sudan had a real chance at civilian transition. The "Constitutional Document" meant to
   frame that transition was vague on power-sharing between army and civilians, with no real
   accountability mechanism. Burhan and Hemedti both exploited the vacuum. On 25 October 2021,
   Burhan staged a coup, suspending the transitional government. The later "Framework Agreement"
   meant to fix this instead became — in the source's own vivid phrase — "a dagger in the back of
   national sovereignty," pulled open to more foreign interference rather than less.
4. Chapter 3 (Sudan as a case study in the brutality of international politics) — international
   diplomacy since 2019 failed to build real state institutions and instead became "armed
   diplomacy": foreign involvement tracked resource control (chiefly gold), not citizen
   protection. Local militias became executors of outside strategic interests. Collapse of
   health and education systems followed directly.
5. Chapter 4 (facing our fate) — RSF's method: turning every internal contradiction into a
   strategic tool — the Burhan/Hemedti military rivalry, the weak and divided political parties,
   the gap between public demand for accountability and a constitutional framework that gave the
   military too much room, and a media war over "who fired the first shot" that let RSF pose as
   stability's defender while expanding abuses. The piece closes by insisting the point of asking
   "who is to blame" is not the past but the future: Sudan needs one shared national narrative,
   strong institutions, real civil-society input, and a constitution that fairly splits power and
   resources — and the international community must stop treating this as a small, local, and
   temporary dispute.

Five or six facts I will carry into the script:
- The war began 15 April 2023, between the army (Burhan) and the RSF (Hemedti).
- Omar al-Bashir's regime fell in 2019, opening a civilian-transition window that was never
  secured by a real constitution.
- Burhan's coup was 25 October 2021 — it suspended the transitional government and is the
  hinge point between "failed transition" and "outright war."
- Gold is the economic engine of the war — whoever controls the mines funds the fighting; this
  is what the source calls "armed diplomacy," foreign interests trading support for resource
  access rather than protecting civilians.
- Three competing narratives (civil war / war of two generals / foreign proxy war) each explain
  a piece of the truth and are each used by someone to dodge responsibility.
- The RSF is named in the source's own chapter 4 as bearing specific, named responsibility:
  refusing serious negotiation, entrenching the gold-funded war economy, and continuing attacks
  on civilians without accountability.

Two or three numbers worth quoting (from the source's own cited reporting, to be marked in the
studio as quotations/citations, not silently absorbed as my own prose):
- The UN (OCHA, Feb 2025) called Sudan "the world's largest humanitarian crisis."
- A December 2024 Guardian-reported airstrike on a North Darfur market killed more than 100
  people.
- A February 2025 AP-reported paramilitary attack on an open market killed 54 people.

Names I will need a pronunciation guide for: عبد الفتاح البرهان (Abdel Fattah al-Burhan),
حميدتي (Hemedti — the RSF commander's nickname, used throughout the source instead of his full
name), قوات الدعم السريع (Rapid Support Forces / RSF), عمر البشير (Omar al-Bashir), محمود درويش
(Mahmoud Darwish, the poet quoted in the epigraph).

I am stopping reading here. From this point on I write the script from these notes and my own
understanding, in my own words — I will not re-open the extracted text file except to double
check a proper name's spelling if I am unsure, and even then I will not lift sentences.

## App state check (before creating anything)

- Dev server started fresh via preview_start, opened a new tab to http://localhost:5175.
- Home screen shows "Your documents" with a search box, "New project" quick-create tile, five
  standalone quick-create tiles (Video script / Short / Newsletter / Thread / Article), and a
  "DOCUMENTS" section that says "No documents yet — start one above."
- This means: no leftover "حتمية الحرب" project from the crashed run, and no other pre-existing
  library documents are visible in this browser storage/tab. The HANDOFF's warning about "many
  pre-existing Long video projects with generic names" does not apply to what I'm seeing right
  now — this looks like a genuinely empty library in this browser context. I am treating this as
  a clean slate and will create the project fresh, per the HANDOFF's own instruction ("if the
  project does not exist at all, everything ... may need to be redone").
- Following the HANDOFF's warning: I will NOT use the home screen's "+ New project" quick tile
  (reported to build a broken/incomplete project). Going to File ▸ New project ▸ Long video
  instead.
- Screenshot: 01-home-empty-library.png

## Tooling note (not a product finding) — screenshot files

I checked whether the Browser pane's `screenshot`/`zoom` actions write a file to disk anywhere
I can find (searched Library caches, /private/tmp, ~/.claude, /private/var/folders for anything
recent) — nothing is written. The images render inline in my own tool output/transcript (so they
are visible to a reviewer of this session and to me for verification as I work), but I have no
tool in this environment that persists those exact bytes to
`docs/studio/reference/production-run-2026-08-18-shots/` as PNG files. This mirrors the kind of
tooling limitation the brief already anticipated for keystrokes (dispatching insertText instead
of typing) — it is a limitation of the driving tool, not of the app, so I am not logging it as a
product finding. I will keep taking screenshots at each notable moment (referenced by a
description in the diary/report) so the visual record exists in the transcript, and I will say
this plainly, once, in the final report rather than repeating it at every finding.

## Project created correctly (File ▸ New project ▸ Long video)

- Confirmed the HANDOFF's warning: File menu has "New" and "New project" as separate top items,
  and "New project" opens a submenu with exactly two choices: "Long video" and "Blank project".
  I used Long video, avoiding the home screen's quick tile per the handoff's advice.
- Result: full project scaffold with Brief, Documents (Script/Video script with Sections: Hook,
  Context, Payoff beat, CTA), Comments, "Shorts to cut", Packaging, and Deliverables (Shot list,
  On-screen text, and presumably more below the fold: Quote cards, Captions, Pronunciation guide
  likely follow). Right Inspector panel shows Section/Role/Words/Runtime/Keywords/Comments for
  the currently selected "Hook" section. This matches what the handoff described as the correct,
  complete project type. Good sign — did not hit the "wrong project type" trap this time, likely
  because the home screen quick-tile was avoided from the start.
- Top bar shows a "PROMISE" hint: "Write the one idea in the Brief, set the title in Packaging,
  and write the hook, to pin them here while you work." Useful onboarding copy.
- Status bar at bottom: "Video script · Saved 9:33 PM" — confirms autosave already fired once at
  project creation. Good — the app appears to autosave, consistent with the tutorial text the
  crashed agent found ("Your writing is never unloaded...").
- Next: rename the project to the Arabic title via File ▸ Rename.

## Project renamed; full navigator map found

- Renamed the project by double-clicking the project title in the top breadcrumb (not a
  File ▸ Rename dialog — that "Rename..." menu item instead renamed the currently-focused
  document title "Script", which was NOT what I wanted; caught this before committing, pressed
  Escape, and used the working method instead: double-click the breadcrumb title). Small
  hesitation here — "Rename..." in the File menu is ambiguous about what it renames (the project?
  the active document? whichever has focus?) and it silently targeted the document, not the
  project, the first time. Worth flagging as a small friction point.
- New project title: "حتمية الحرب" (Arabic, right-to-left, rendered correctly in the breadcrumb
  and Navigator tree). "Long video" now shows as a small type-badge next to the title, not part
  of the title itself — confirmed via read_page accessibility tree, not just visually.
- Full Navigator map for a correctly-typed Long video project (read via accessibility tree):
  Project "حتمية الحرب" (Long video)
    Brief
    Documents (1) > Script (Video script) > Sections (4): Hook, Context, Payoff beat, CTA
    Comments
    Shorts to cut
    Packaging
    Deliverables > Shot list, On-screen text, Quote cards, Captions, Pronunciation,
                   Shorts export, Editor handoff, Cuts, Versions, Materials, Transcripts
  This is a full checklist for step 5 of the job. Noting "Materials" is where research almost
  certainly goes (per the handoff's account of the crashed run). Going there next.

## Correction from the coordinator (mid-run)

The coordinator broke in to say the 7-finding partial report was built from a damaged transcript
that stripped out private observations, leaving only hard errors — a fuller recovery is rewriting
both the partial and the handoff as I work, and I must re-read them before writing the final
report and fold in the richer list, not just the 7. Also told explicitly: log EVERYTHING —
every hesitation, every word I didn't understand, every crooked/cramped/misaligned thing, every
bit of Arabic-in-LTR-interface weirdness, anything that felt like too much work, anything
redundant, any doubt about safety, any dead end, anything expected-but-missing, anything claimed-
but-unverifiable, plain irritation, "this is fine but...", AND what felt good. Raising my bar now
— going forward every screen I touch gets a genuinely candid pass, not just outright breakage.

## My own tooling hiccup (not a product finding)

While preparing to paste the long research text into Materials, I found a Python process (PID
60007, `cors_server.py`, bound to port 8899) already running — a leftover from the crashed
session that never got cleaned up. I killed it. Separately, my own first extraction of the docx
into `extracted.txt` in my scratchpad somehow ended up with raw, un-stripped XML at its head when
I re-checked it a few steps later (I never determined exactly why — possibly a stale read racing
with the leftover server process on the same filename in spirit, though not the same path; not
worth chasing further). I redid the extraction cleanly to `extracted_clean.txt` and verified its
first and last ~80 characters by eye before trusting it: 28,235 characters / 4,163 words this
time (regex now also unescapes HTML entities, e.g. curly quotes), consistent with the crashed
agent's own count of 28,324 chars. My working notes and understanding of the research (already
in this diary above) are unaffected — I'd already read and noted the content before this hiccup,
from the first, larger extraction (31,498 chars/4,327 words) which was also legitimate text, just
counted slightly differently. This whole detour is my own scripting environment, not the app —
noted here for honesty, not filed as a product finding.

## FINDING (confirming handoff #6, my own words) — scroll action timed out in Materials panel

What I did: tried to scroll down inside the Materials panel in the Navigator sidebar to reach the
"Direct quotation" field below the huge Notes box.
What I expected: the panel scrolls down like any normal scrollable region.
What actually happened: the `scroll` action itself errored out — "computer timed out after 30s.
The Browser pane is currently hidden... unresponsive renderer" — but a screenshot taken right
after showed the page perfectly fine, unchanged. This is exactly the same failure mode the
crashed agent logged (their finding #6, "scrolling made the screen freeze"). I'm confirming it
happens again, independently, on a different panel (Materials, not the project list/move-picker
they hit it on). It is intermittent and recovers, but it's the second time in this run I've seen
scroll interactions in this Navigator sidebar behave unreliably. Trying resize-the-panel or
drag-the-scrollbar as a workaround, per the handoff's advice, before trying `scroll` again.
Why it matters to a writer: a control that appears to hang for 30 seconds reads as "the app
crashed," even when it recovers — that is a trust problem, not just a delay.
How much it hurts: wasted my time / worried me for a moment.

## Materials/research fully entered

- Filled Title, Source, Notes (full 28,235-char research text), Direct quotation (one exact
  phrase: "الاتفاق الإطاري... أصبح خنجرًا في ظهر السيادة الوطنية" — "the Framework Agreement...
  became a dagger in the back of national sovereignty," a vivid line I may want to quote on
  screen later, kept here as a marked direct quotation rather than folded silently into my own
  prose), and Rights (plain note: no licence stated, owner-supplied file, for this production
  only).
- CONFIRMED finding (partial report #7): the Notes box is a small fixed 288px-tall textarea
  (verified via computed style: max-height 288px, overflow-y auto, resize NONE — the user cannot
  even drag it bigger, browser's native textarea resize handle is disabled) holding content whose
  natural scrollHeight is 27,125px — about 94x the visible area. Confirmed again independently.
- Tab-key focus-jumping between fields auto-scrolled the panel to keep the focused field in view
  — this actually worked well and was my effective workaround for finding #6 (scroll timeouts).
  Noting this as something that felt GOOD: keyboard Tab navigation through the material's fields
  is reliable even when mouse-wheel scroll in that same panel is not.
- Small ambiguity: pressed Cmd+S while focused inside the Rights textarea — status bar still said
  "Unsaved changes" afterward. Clicked into the canvas, then used File ▸ Save explicitly, which
  worked immediately ("Saved 9:39 PM"). Not fully sure whether Cmd+S is intercepted by something
  in the browser-automation layer while a text field has focus, or whether the app genuinely
  doesn't bind the shortcut while a field is focused — noting it as an open question rather than
  a confirmed defect, since File ▸ Save itself works fine. Will use the menu item going forward
  to be safe, and note this as small friction either way.
- Screenshot moment: Materials panel with all fields filled, Direct quotation and Rights visible.

## FINDING — Select-All (Cmd+A) while renaming a section heading hit the DOCUMENT title instead

What I did: double-clicked the "Hook" section heading in the manuscript to rename it (this
correctly selected just the word "Hook", shown highlighted). Then, out of habit, I pressed Cmd+A
to select all of it before typing the new Arabic heading — a completely normal thing to do when
renaming a short piece of text, and something I'd do without thinking twice in Word or Docs.
What I expected: Cmd+A would just re-select the same word "Hook" I'd already selected (or at most
the Hook section's own heading text), since that's where my cursor/selection was.
What actually happened: Cmd+A jumped up a level and selected content further up in the document,
and typing then overwrote the DOCUMENT TITLE ("Script", at the very top of the page) with my new
text ("دم، ودم، ودم"), while the actual "Hook" section heading stayed completely unchanged below
it. The Inspector panel simultaneously jumped to showing "CTA" as the selected section, which
tells me the selection/cursor logic briefly considered the very end of the document too. I only
caught this because I always screenshot after every typing action — a writer who typed and moved
on without looking back would not notice their document had been silently retitled.
Why it matters: this is a sharper, more dangerous cousin of the "typing lands in the wrong
section" issue already on record — Select-All is normally the SAFEST, most predictable command
in any text editor ("select everything I can see in this box"), and here it broke that
expectation by escaping the section heading and landing on the document title instead, in a
single continuous canvas where there's no visual box to contain it. In this run it cost nothing
real (the document had no content yet to lose), but if this had happened after an hour of writing,
Select-All-and-type could plausibly have wiped a title a writer had already set, or worse, could
easily be one accidental keystroke away from doing it to a body paragraph instead of a title.
How much it hurts: wasted my time, and it is unsettling — the specific kind of "wait, did I just
break something?" moment the brief asked me to flag even when the actual damage turns out to be
zero. Recovered cleanly using a triple-click (which reliably selects just one line/paragraph)
instead of Cmd+A, and I'm using triple-click for the rest of the section rename operations here on.
No data was actually lost — all four sections were still empty at this point, so the "damage" was
limited to a title text that I could see and fix immediately. I did NOT use Cmd+Z to undo, since I
could directly see and fix the wrong text; I'm noting that choice here so it's clear I verified
the fix by inspection rather than assuming an undo worked.

## FINDING — a ghost "Write..." placeholder line stuck between two typed paragraphs

What I did: typed the Hook section's body as two paragraphs, separated by a blank line, in one
`type` action (the normal way you'd paste or type a two-paragraph passage anywhere).
What I expected: two paragraphs, visually separated by normal paragraph spacing, nothing else.
What actually happened: a ghost "Write..." placeholder line appeared BETWEEN the two paragraphs,
looking exactly like an empty, unwritten third paragraph sitting in the middle of my finished
text. I tried to remove it — clicked into it and pressed Backspace, clicked at the very start of
paragraph 2 and pressed Home then Backspace — neither had any visible effect, and the word count
in the Inspector (147) never changed across any of these attempts. I then checked the page's own
accessibility tree directly, which showed exactly two real paragraph text nodes for this section,
matching my two paragraphs word-for-word, with nothing empty in between. So this is very likely a
purely visual rendering artifact, not real stored content — but I can't be fully sure from the
outside, and a plain word count match is the best confirmation I have.
Why it matters: a writer scanning their own finished section would see what looks exactly like an
unfinished, empty paragraph sitting in the middle of a paragraph they already wrote, and — unlike
me — would have no way to check an accessibility tree to reassure themselves it's not real. That
is a confusing, trust-eroding thing to see in your own writing, even if nothing is actually wrong.
How much it hurts: looked wrong / small — did not stop me working, and I could not make it
respond to editing, so I left it as-is and moved on rather than burn more time chasing a cosmetic
ghost. Screenshot: the Hook section with "دم، ودم، ودم" heading, both paragraphs, and the ghost
line visible between them.
Going forward: I'll type multi-paragraph section bodies as single-newline-separated text instead
of blank-line-separated, to see if that avoids the same artifact in later sections.

## FINDING (serious) — a long paragraph got silently swallowed into the section HEADING, and two of three paragraphs vanished entirely

What I did: for Chapter 2 I'd found a reliable-seeming trick — click the end of a freshly-typed
section heading, press End then Down-arrow, then type the body straight away — and it worked
perfectly there. I repeated the exact same trick for Chapter 3's heading ("الفصل الثالث: حين يصبح
الذهب أهم من الناس") and typed a three-paragraph body (about international politics and Sudan's
gold economy).
What I expected: the same clean result as Chapter 2 — a body of three separate paragraphs under
an unchanged heading, with the word count updating to match.
What actually happened, caught only because I screenshot after every typed block: the Inspector
still read "Words: 0" and the visible section only showed ONE giant heading-styled block that
read "...أهم من الناسفشل الدستور الداخلي كان نصف القصة..." — my heading and the first sentence of
my body text had been fused into a single heading, with no space and no line break between
"الناس" and "فشل". Worse: I checked the underlying page directly, and paragraphs two and three of
what I'd typed (about gold-mine financing and international reporting, and about the human cost)
were not merely misplaced — they are not anywhere in the document. They were silently discarded.
Why this happened, as best I can tell: Chapter 2's heading fit on one visual line, so End+Down
cleanly exited the heading into the body. Chapter 3's heading was one character longer and wrapped
onto a second visual line, so End landed at the end of the WRAPPED first line (still inside the
heading), and Down moved to the wrapped second line — still inside the same heading, not the body.
Everything I typed after that landed inside the heading itself, and because heading fields
seemingly can't hold more than one block of text, the newline in my typed text that should have
started a second paragraph instead cut my input off completely partway through, losing content
with no error, no warning, and no visual sign at the moment it happened.
Why it matters: this is much sharper than "typing can land in the wrong section" (already on
record) — here, real, substantial written work (two whole paragraphs, gone) disappeared with
zero feedback, triggered by something as ordinary as a section title being one line vs two. A
working writer trusting their own eyes mid-flow, not screenshotting after every paragraph the way
I am for this job, would very likely not notice until much later, if ever — there is no error, no
missing-content indicator, nothing shrunk or highlighted red. I only found it because I check the
live word count religiously and treat "0 words after I just typed 950 characters" as an alarm.
How much it hurts: this one actually hurt — it's the closest thing to real data loss I've hit in
this run (recovered in under a minute since I still had the text I'd typed, but a writer without
a saved copy of their own draft would have simply lost two paragraphs of work outright).
Fix applied: triple-clicked the fused heading to select the whole corrupted block, retyped the
correct heading text alone, confirmed via the Inspector that Words returned to 0 and the heading
text matched exactly, then went on to re-enter the body using a more careful method (click, then
screenshot to confirm a real empty body area/placeholder is focused, not End+Down blind faith).

## Note — fixed my own method, found new Inspector fields

After the Chapter 3 data-loss scare, I stopped trusting "click heading, press End then Down" to
reliably land in a section's body — I tested it again on Chapter 4 and confirmed it does NOT
reliably exit the heading (checked with the page's own selection API, not just by eye): pressing
Down twice in a row left the cursor still inside the heading span both times. From here on I'm
clicking directly into the visible body area below each heading and verifying via the page's
selection API that I've landed in a real paragraph before typing — slower, but safe. This is my
own technique fix, not something the app told me to do differently.
Separately, I made the browser viewport taller (1280x1000) simply to see more of the page at once
and avoid headings sitting right at the bottom edge — and that surfaced Inspector fields I hadn't
seen before at the smaller size: "SOURCES" ("No source passages in this Section"), "TAKES" ("Add
take"), and "PROMISES" ("Mark as setup" / "Nothing marked yet..."). These look like exactly the
mechanism the job asked for — "link what you write back to the research wherever the studio lets
you" — so I'll use Sources on at least a few sections once the whole script is drafted. Worth
flagging as a small thing that felt GOOD once found, but also as a case where the default window
size hid a real, useful feature below the fold with no scroll indicator in the Properties panel
to suggest there was more below.

## FINDING (serious) — got locked out of my own project; recovery required a workaround I would not expect a normal writer to have

This was the worst stretch of the whole run. Sequence of events, in order:

1. After saving Chapter 2's expansion, I tried to navigate deeper into the script and instead
   found myself dumped back on the LIBRARY home screen (the project card view), for reasons I
   still don't fully understand — a stray click landed on "← Library" somewhere in my navigation.
   That much is a plausible mistake on my part.
2. What is NOT a plausible mistake on my part: from the library, I could not get back INTO my own
   project. I tried, in order: single-clicking the project's "Open" button, single-clicking the
   document card, double-clicking the document card, clicking the small per-document "Open
   Script" control found via the accessibility tree, and reloading the whole page and trying all
   of the above again fresh. NONE of these ordinary clicks did anything — no navigation, no error,
   no visual feedback at all. The only thing that worked was reaching into the page with
   JavaScript and calling `.click()` on the button directly, bypassing whatever the normal click
   handling does. I want to be fair here: I can't be fully certain whether this is the app failing
   to respond to real clicks, or some mismatch between this specific browser-automation tool's
   synthetic click and whatever the app listens for (mousedown vs click, etc). But I tried every
   normal method a real user's mouse would produce, several times, including after a full reload,
   and every one of them failed silently. A real writer has no JavaScript console to fall back on.
   If this is real, it means a writer can save their work, step away to the library, and then be
   completely unable to get back in by clicking — with absolutely no error message telling them
   why, or what to do instead.
3. Once I forced my way back in (via the JS workaround), I hit a second banner: "Unsaved changes
   from a previous session were found (backed up 8/18/2026, 10:09:35 PM). Restore / Dismiss." I
   want this app's crash-recovery to be genuinely reassuring here — the fact that it exists at
   all, and had actually captured my Chapter 2 work, is exactly the kind of safety net that
   matters. But the "Restore" button ITSELF then had the exact same problem: normal clicks on it
   (by coordinate, and by accessibility ref) did nothing, and only a raw JS `.click()` worked.
   A writer staring at a banner that says their work might be at risk, and whose only offered
   fix-it button does not respond to being clicked, is about as frightening a moment as this kind
   of tool can produce — the one screen where the UI is explicitly telling you "your work's safety
   is uncertain" is the one screen where the button meant to resolve that uncertainty didn't work.
4. Separately, and my own fault this time: right after recovering, I went to File ▸ Save using
   the same fixed screen coordinates I'd used all session (open File menu, click ~140px down).
   This time it landed on "Duplicate" instead of "Save" — because the "Unsaved changes" banner
   had added an extra strip of height above the menu, shifting every item in the File dropdown
   down by that same amount, and my fixed coordinate no longer pointed at "Save". The result: a
   full duplicate document, "Script (copy)", silently created inside the project alongside the
   original — both holding the same 1,277 words. I only caught it because I always screenshot
   after acting on a menu, and saw "Documents 2" where I expected 1, and a document titled
   "Script (copy)" I never asked for.
   This part is not a defect in the app — a menu shifting position when a banner appears above it
   is completely normal and expected behavior, and clicking blind at a fixed coordinate rather
   than reading the menu is a mistake in MY technique, not the product's. I'm recording it
   honestly anyway, because it directly caused a real mess (a duplicated document sitting in a
   real writer's project) and because it's a useful lesson for how fragile "click by fixed
   coordinate" automation is around this app's transient banners — a real mouse-and-eyes writer
   would never make this particular mistake, since they'd see the menu had moved.
5. Fix applied: switched to the original "Script" document (again, needed a raw DOM query by
   `data-tree-document-id` and a JS `.click()`, because clicking the document row in the Navigator
   tree with an ordinary click was also not switching the visible document — it just changed
   which row LOOKED selected without changing what was shown in the canvas), hit the SAME
   "Unsaved changes" banner a second time on that document specifically, Restored it via JS click
   again, saved properly via File ▸ Save (matched by its exact menu text this time, not a
   coordinate), confirmed word count matched (1,277) on the real document, then deleted "Script
   (copy)" from the library (that delete button DID respond to a normal JS-dispatched click; I did
   not retest a plain mouse click on it since I'd already lost enough time here). Confirmed via
   the "Moved 'Script (copy)' to Trash" toast, with an "Undo" option I did not use.
Why it matters: this is the single most alarming stretch of the whole run for a working writer.
Three separate controls (project Open, document Open, and the crash-recovery Restore button) did
not respond to what should be the most basic interaction in any app — a click — and the one time
I used a screen coordinate instead of reading the actual menu, it silently created a duplicate
document. None of this lost any actual sentence I'd written (the words survived; I confirmed every
step by word count before moving on), but it cost real time, real uncertainty about whether my
work was safe, and it is exactly the kind of thing that would make someone stop trusting a tool.
How much it hurts: this one earns "stopped me working" for the Open/Restore click failures — I was
genuinely blocked until I reached for a workaround a normal user does not have. The duplicate
document is on me, but the underlying layout-shift-under-a-banner cause is worth the app's owner
knowing about regardless of who's "at fault" for the resulting mess.

## STOP instruction received from the coordinator — flushing everything now

Owner said stop the run here. Not starting anything new in the app. Writing up everything held
in my head into the report and the live handoff now, then ending.

## Additional findings from the Packaging screen, caught right before stopping

- Packaging has: Title (three alternatives, each with a "Chosen" radio button to mark the one
  that ships — a genuinely good pattern I like, matches how real YouTube workflows keep a few
  title candidates), Thumbnail text (same three-alternative pattern), a Description field, and
  more below the fold I did not reach (likely tags/chapters — the job asks for both and I did not
  get to confirm they exist on this screen).
- FINDING (confirms partial report's stuck-toast finding, independently, a third time this run):
  the "Moved 'Script (copy)' to Trash — Undo ✕" toast from cleaning up the earlier duplicate
  document stayed on screen through my entire visit to the Packaging page — many actions later —
  and its own "✕" close button did not respond to a click. It didn't block the form fields
  themselves, but it sat fixed at the bottom of the screen the whole time, never fading, never
  dismissing. This matches what the original crashed run already found: a "Moved... Undo"
  confirmation getting stuck once you're inside a project workspace rather than the library list.
- FINDING (new, and I want to be honest that I'm not fully sure whose fault it is): after I made
  the browser window taller earlier (to see the Sources/Takes/Promises Inspector fields), my
  screenshot-based clicks on the Packaging form started landing on the WRONG field — clicking
  where "Title, choice 1" visually appeared in my screenshot actually focused "Title, choice 3"
  instead, a gap of roughly 85 screenshot-pixels / well over 100 real pixels. I checked this
  directly (asked the page what element currently had focus) and confirmed the mismatch was real,
  not my misreading a screenshot. Switching to clicking by the page's own element reference instead
  of by screenshot pixel position fixed it immediately. I genuinely can't tell you whether this is
  the writing tool doing something unusual with its layout, or a quirk of resizing the browser
  window mid-session with the tools I have — I'm flagging it honestly rather than guessing. A real
  user on a real fixed-size window would very likely never hit this specific issue, so I'd weight
  it low unless someone else reproduces it.
- Because of the above mismatch, my first two attempts at filling Title choice 1 actually landed
  in Title choice 3, overwriting/duplicating what I'd already put there, before I caught it via a
  direct check and switched methods. No real harm — I was still mid-correction when the stop
  instruction arrived. Current true state: Title choice 3 = "حتمية الحرب: لماذا لم تتوقف الحرب في
  السودان؟" (saved), Title choices 1 and 2 = empty (I had just clicked into choice 1 via a proper
  element reference, but had not yet typed anything when told to stop). Thumbnail text: all three
  choices empty. Description: not yet touched.

## Stopping here, per owner's instruction

Flushed everything into the report (marked PROGRESS SO FAR at top, 9 numbered findings worst
first, plus a "what felt good" section) and into HANDOFF-NEXT.md (precise state, exact pickup
point, all techniques and traps). Not touching the app again. Ending the session now.

## Third agent picks up — verification against handoff

- Read all 5 allowed files in full (HANDOFF-NEXT, progress report, partial 40-finding report,
  older HANDOFF, this diary) before touching anything, per instructions.
- Dev server was already up (preview_start "studio", port 5175, started 17:29:45Z by a prior
  session). Opened a FRESH tab (tab-1), not the old "seed" tab, per the job's own instruction to
  avoid stale hot-reload state.
- Home screen showed exactly 1 project: "حتمية الحرب", 1 document, type badge not visible on the
  home tile itself but confirmed "Long video" once opened. This matches the handoff.
- Plain JS click on the "Open" button (matched by exact text) worked FIRST TRY here — did not
  need the accessibility-ref/coordinate dance the previous agent had to fight. Logging this as
  neutral: either the earlier issue was session-specific/transient, or I got lucky on try one. Not
  claiming the bug is fixed — going straight to the JS-click technique by default for anything
  navigational, as the handoff recommends, since it's strictly safer either way.
- Landed on the Script document. Status bar bottom-right: "Video script · Saved 10:17 PM ...
  Reading = 5 min · Speaking = 8 min · 1,277 words · 8 min run". WORD COUNT MATCHES the handoff's
  claim of 1,277 words exactly. Section count in Navigator tree shows "Sections 8" — matches.
  VERDICT: the handoff's claims about the script are CONFIRMED accurate as found.
- A banner is showing: "Unsaved changes from a previous session were found (backed up 8/18/2026,
  10:23:18 PM). [Restore] [Dismiss]". Note the backup timestamp (10:23:18 PM) is LATER than the
  last confirmed save (10:17 PM) — consistent with the handoff's own account that Packaging (title
  choice 3 = "حتمية الحرب: لماذا لم تتوقف الحرب في السودان؟") was being edited and NOT saved when
  the previous agent was told to stop. Since this is very likely real, recoverable work (not
  noise), I'm clicking Restore rather than Dismiss.

## Verification complete — handoff confirmed accurate, proceeding with remaining work

- Restored the pending Packaging edit via the crash-recovery banner (Restore button worked on a
  plain JS click here, first try — did not need to fight it this time). Saved immediately via
  File > Save (matched by menu text, not coordinate). Status bar now "Saved 10:33 PM".
- Verified via direct DOM inspection: Title choice 1 = empty, choice 2 = empty, choice 3 =
  "حتمية الحرب: لماذا لم تتوقف الحرب في السودان؟" (radio NOT marked Chosen yet — actually on
  screen the radio next to the EMPTY choice 1 row is labeled "Chosen" and rows 2/3 say "Choose 2"/
  "Choose 3", which reads as if choice 1 is already the "chosen" option by default even though it
  has no text yet — a UX oddity, logging as a finding below).
- Section list in Navigator: exactly 8 sections, matching handoff, no stray 9th "Untitled
  section" — the older crashed run's "possible loose end" (#31 in the partial report) does NOT
  reproduce here; the script is clean.
- VERDICT: the handoff's claims are CONFIRMED accurate in every respect checked (word count,
  section count, Packaging state). Proceeding with the remaining checklist now.

### FINDING — Packaging's "Chosen" radio label is confusing before any option has text

What I did: looked at the Title section's three option rows before typing anything into them.
What I expected: three neutral rows (like "Option 1 / Option 2 / Option 3") with one separate
"mark as chosen" control once at least one has real text.
What actually happened: row 1's own label already reads "Chosen" (not "Choose 1"), while rows 2
and 3 read "Choose 2" / "Choose 3" — so the interface is silently telling you the empty first row
is your "chosen" title before you have written any title at all.
Why it matters: a writer glancing at this screen could believe an empty field is somehow already
selected as their video's real title, or wonder whether they need to explicitly click something
on row 1 at all.
How much it hurts: small — did not stop me working, but it is the kind of label mismatch the job
asked me to flag.

## Packaging finished and saved

- Filled Title choice 1 and 2 (choice 3 already existed from the previous agent), marked choice 3
  Chosen. Filled Thumbnail text choices 1-3, marked choice 1 Chosen. Filled Description (4 real
  paragraphs, plain text, no formatting available — matches its own label "it is not formatted").
  Filled Tags (12 comma-separated terms) and Pinned comment.
- GOOD FIND: "Chapters" is NOT a field you fill — it is fully DERIVED automatically from the
  script's own sections: one chapter per section, timestamps computed from word count at an
  assumed 150 words/minute, with three live "Met" checks (first chapter at 00:00, at least 3
  chapters, every chapter at least 10 seconds). This is exactly the kind of mechanical, no-AI,
  no-judgment feature the job wants — genuinely impressive, noting for "what felt good."
- GOOD FIND: the "Preview" panel mocks up Search / Suggested / Mobile / Thumbnail-only / Home-feed
  placements live, and is honest about itself: "A drawing, not the real thing — and never a file."
  Checked the Mobile tab; it re-rendered live with the chosen title.
- Saved via File > Save (menu-text match). Status bar: "Saved 10:39 PM". Copied the full Packaging
  content to docs/studio/reference/production-run-2026-08-18/01-packaging.md immediately.
- Self-inflicted scroll glitch, NOT logging as a product finding: I tried `window.scrollBy` on the
  outer page (instead of scrolling the Packaging panel's own inner container) to see more of the
  Preview area, and the layout visually tore for one screenshot (a duplicated-looking header
  strip). This is because the app's outer window is not meant to scroll at all — only its inner
  panels are — so forcing the outer window to scroll via raw JS is an artifact of my own driving
  technique, not something a mouse-and-wheel user could ever trigger. `window.scrollTo(0,0)`
  fixed it immediately and normal layout returned. Recording this here only so it isn't confused
  with a real defect if seen in a screenshot.

Next: top up the script by ~300-400 words (sections 5-7 per the old numbering: الفصل الثالث,
الفصل الرابع, الخلاصة), then Sources linking, then Shorts marking, then Deliverables.

## CORRECTION RECEIVED FROM THE OWNER (via coordinator) — logging posture changed from here

The owner is angry that two prior sittings kept small observations in their heads and only wrote
up headline errors. From this point: NO "what felt good" section in the final report, no praise
scattered through findings, no balance. Log EVERY hesitation, guess, wrong click, re-read label,
hunt, backing-out, second-best settling, workaround, doubt-about-saving, "hmm"/"that's odd" — the
moment it happens, in blunt words. Do not filter by importance. Before writing the final report,
sweep back over this whole session for anything I noticed and didn't write down, and check for
docs/studio/reference/production-run-2026-08-18-sitting2-negatives.md. I will keep working the
job itself exactly as before — this only changes what I log and how the final report reads.
Going forward I will still note when a mechanism exists and works (I need that to describe the
job accurately, e.g. "Chapters is auto-derived"), but I will not frame it as a compliment or put
it in a dedicated positive section.

## FINDING (serious, my own technique exposed it) — Enter/Return does not split a paragraph when driven via the `key` action; two paragraphs fused with NO space

What I did: positioned the cursor at the end of section 5's third paragraph (via a DOM Range,
confirmed the parent was `pc-para` and the ProseMirror editor was focused), pressed the `key`
action's "Return", then typed a new paragraph of real content.
What I expected: a new, separate paragraph starting on its own line below the previous one, the
normal result of pressing Enter in any editor.
What actually happened: NO paragraph break was created at all. My new sentence landed fused
directly onto the end of the previous paragraph's last word, with not even a space between them:
"...أي من هذه الحسابات.ذهب دارفور تحديدًا صار حالة نموذجية..." — one continuous run-on paragraph,
confirmed by reading the actual DOM node afterward (a single `<p class="pc-para">` containing both
old and new text concatenated). The word count DID update correctly (164 → 226 for the section,
1,277 → 1,339 for the document), so the text itself was not lost — but it is not structured as two
paragraphs, and visually reads as one grammatically broken run-on sentence in Arabic.
Why it matters: this is the third distinct way this run has seen typed content land somewhere
other than intended (after "Select-all escaped the heading" and "a heading swallowed a whole
paragraph") — a fourth flavor of the same underlying problem: the editor's response to a
keystroke is not reliable enough to trust blindly, and nothing on screen warns you when it
silently does something other than what you asked. A writer who typed a new paragraph, glanced at
the word count going up, and moved on (exactly the reasonable thing to do) would not notice their
new sentence is welded onto the old one until they reread the passage.
How much it hurts: wasted my time; would have been silent, uncorrected damage to the manuscript's
readability if I hadn't reread it immediately after typing.
Note on cause, for honesty: this may be specific to how my driving tool sends a synthetic Return
keypress rather than a real physical Enter key — I cannot fully rule that out from the outside.
Fixing it now by dispatching a proper keydown KeyboardEvent for Enter directly at the editor
element instead of the `key` action, and rereading the paragraph before moving on.

## Fix applied, and technique note for the rest of this run

Repaired the fused paragraph from the previous entry: placed the cursor via a DOM Range at the
exact character boundary between "الحسابات." and "ذهب دارفور" (inside the single fused `pc-para`),
then dispatched a real `KeyboardEvent('keydown', {key:'Enter', keyCode:13, which:13, bubbles:true}
)` directly at the `.ProseMirror.pc-editor` element via `javascript_tool` (NOT the `key` action).
`defaultPrevented` came back `true`, meaning ProseMirror's own keymap caught and handled it — the
paragraph split cleanly on screen immediately after, confirmed by screenshot and reread text: two
separate paragraphs, no lost words (section word count moved 226→227, i.e. the split itself, not
a content change). This matches the standing project note that this app drops the automation
tool's synthetic keydowns to the ProseMirror editor specifically — confirmed independently, a
second time, in a second sitting.
TECHNIQUE FOR THE REST OF THIS RUN: never use the `key` action for Enter/paragraph breaks inside
the manuscript. Always: (1) set the DOM Range/selection precisely via JS, (2) dispatch a real
`keydown` KeyboardEvent for Enter directly at `.ProseMirror.pc-editor` via `javascript_tool`,
(3) reread the paragraph immediately after to confirm the split actually happened. Logging this
as a technique note, not a repeat finding — the underlying finding is already recorded above.

## Script topped up to 1,523 words — target met

- Added a new paragraph to section 5 (الفصل الثالث: حين يصبح الذهب أهم من الناس) about gold-mining
  regions and smuggling networks as the concrete mechanism behind "gold funds the war" — 164→227
  words for that section.
- Added a new paragraph to section 6 (الفصل الرابع: من يملأ الفراغ) grounding "who fills the
  vacuum" in concrete civilian impact (displacement, closed hospitals, lost school years) rather
  than staying abstract — 148→230 words.
- Added a new paragraph to section 7 (الخلاصة: السؤال الذي يستحق أن يُسأل) reframing the closing
  question toward "who actually loses if the war continues" — 101→202 words.
- Document total: 1,277 → 1,523 words. Status bar: "Saved 10:45 PM ... 1,523 words · 10 min run".
  TARGET MET (job asked for at least 1,500). Did not pad further once past 1,500 — stopped once
  the three thin beats were genuinely deepened, per the job's own instruction not to pad.
- Small thing noticed while doing this and not written down until now, per the owner's
  instruction to sweep for missed small stuff: after the second paragraph insertion, the browser
  viewport height in my own screenshot changed from 450px to 501px tall with no action from me
  that should have caused it (I did not resize the window) — cosmetic/tooling noise on my side,
  not touching it as a product finding since I can't attribute it to the app, but recording that
  I noticed it and moved on without investigating, which is exactly the kind of thing I was told
  not to silently swallow.
- Reused the "DOM Range + real keydown Enter dispatched at .ProseMirror.pc-editor" technique for
  both remaining insertions. Worked cleanly both times, confirmed by rereading the split
  paragraphs immediately after each. No further fusions.

## SECOND ADDITION FROM THE OWNER — go through every Inspector tab and every bottom-panel tab and
## actually use them, log everything, no praise section anywhere. Doing this now, folded into the
## remaining work rather than as a separate pass.

## FINDING (real compliance issue, pre-existing from an earlier sitting) — the source's exact
## words were sitting unmarked in the script body

While extracting the full script text to copy into the package, I found that section 4 (الفصل
الثاني: دستور على الورق، فراغ على الأرض), written in an earlier sitting, contains the phrase
"خنجرًا في ظهر السيادة الوطنية" — the source document's own exact wording — sitting directly in
the narration prose with only a soft aside ("بتعبير دقيق" / "in precise wording") and ordinary
quotation marks, NOT using the studio's own quote-marking mechanism. This is exactly what the job
brief said must not happen ("the source's exact words may appear only where the studio explicitly
asks for a direct quotation, and then marked as one"). Since it's my own project to finish
properly, not someone else's writing, I fixed it rather than just flagging it: selected the phrase
in the manuscript, and a bubble toolbar appeared (Bold/Italic/Underline/Heading, then "Add
comment"/"On-screen text"/"Quote card") — used "Quote card."

## FINDING — linking a quote card to its source silently does nothing if you select in the wrong
## field, with no error and no explanation

The Quote card panel that opened has three "Card shows" options: "The script's words" (pre-
selected), "The source's exact words" (disabled, with "These words are not linked to a source
passage yet. Link source passage"), "Your own words". Clicking "Link source passage" opened a
Materials panel on the left: "Linking from the script '<phrase>' — Select the words in one
source's Notes below that those words rest on, then use that source's link action," with a
"Link selection from <material title>" button.
My first attempt: I selected the matching phrase inside the material's small "Direct quotation"
field (155×22px, the field I'd filled in myself earlier with exactly this quote) and clicked
"Link selection from...". NOTHING happened — no error, no toast, no change in the quote card's
disabled "exact words" option, no visual feedback of any kind. I only knew it failed because I
re-screenshotted and the "exact words" radio was still disabled.
My second attempt: I found the same phrase inside the material's huge 28,235-character "Notes"
textarea (not the Direct quotation field), selected it there instead, clicked the same "Link
selection from..." button — and this time it worked immediately: a "Link recorded; source not
checked" toast appeared, the "exact words" option became selectable, and the quote card updated.
Why it matters: the instruction text ("Select the words in one source's Notes below") DOES say
"Notes" specifically, so this is arguably working as documented — but the UI lets you select text
in a completely different field (Direct quotation) that LOOKS like exactly the right kind of
source text, offers no hint that this field won't work, and then does nothing at all when you
try, with zero feedback distinguishing "you did it wrong" from "the button is broken." A writer
would reasonably assume the small, purpose-built "Direct quotation" field — which I'd filled in
for this exact purpose — was a valid place to select a quote from.
How much it hurts: wasted my time — cost a full extra round trip of scrolling, selecting, and
guessing before I found the field that actually works.

## FINDING — after successfully linking, the material's own status still says "Not linked to a
## section yet" even directly under a "USED" heading

After the link succeeded, the Materials mini-panel showed: "Manuscript: '<quoted phrase>'",
"Source attached", "Manuscript attached", "Go to manuscript", "Unlink passage" — all correctly
under a section now labeled "USED" (previously "UNUSED"). But directly beneath "USED" it still
reads "Not linked to a section yet", the exact same sentence that was there before I linked
anything.
Why it matters: this is a direct, visible contradiction on the same small panel — "USED" and
"linked" right above "not linked to a section yet" a few pixels below. A writer reading this
would not know which sentence to believe.
How much it hurts: looked wrong / small — did not block me, but is exactly the kind of "a claim I
could not check or believe" the job asked me to flag.

## Note — the Speaker field's default helper text is genuinely hard to read as instructional vs.
## real content

The Quote card's "Source" field, before I touched it, was pre-filled with grey placeholder-style
text that is actually a full paragraph of instructions ("Leave this blank to use the source the
script already records for these words: <material title> (Word) — <the whole source note> ...
That is what you recorded about where the passage came from — it is not a check that anything is
true.") sitting INSIDE the field's own value-looking area, not below it as a caption. At a glance
it reads exactly like the field already has real content in it. I had to read the whole paragraph
before realizing this was instructional text, not a saved value, and decided to leave it blank per
its own advice.
How much it hurts: small — cost a moment of "wait, is this already filled in?" before rereading.

## Working through the right-hand panel's tabs, one by one, on real work — Inspector done above; now History

- History tab shows: "Name this draft" (with a "Lock draft" button), "Choose two saved versions to
  compare exact text" (A/B pickers + "Compare A and B" button), then a scrolling list of every
  saved version with timestamp, word count, and its own "Restore this version" button.
- FINDING — the two timestamp lines for the SAME version are in two different formats a few
  pixels apart: the A/B picker shows raw ISO strings ("2026-08-18T17:39:57.562Z"), while the
  version list two lines below shows the friendly localized form ("8/18/2026, 9:39:57 PM") for the
  exact same save. A writer has to mentally convert UTC-with-a-T-and-a-Z into the time they
  actually recognize, right next to a version of the same information that's already been
  converted for them.
  How much it hurts: small — looked wrong / inconsistent, no real damage.
- FINDING (dead end) — "Compare A and B" does nothing visible when clicked
  What I did: checked the "Select" box on the two earliest saved versions (A: 9:39:57 PM/0 words,
  B: 9:50:49 PM/147 words), then clicked "Compare A and B".
  What I expected: some kind of diff view — the button's own panel heading literally says "Choose
  two saved versions to compare EXACT TEXT."
  What actually happened: nothing changed anywhere I could find. No modal, no expanded panel, no
  new region, no scroll to a diff, no toast, no error. I confirmed via direct DOM query that no
  new diff-shaped element was added to the page after the click.
  Why it matters: this is a control that names a specific, valuable capability ("compare exact
  text") and, as far as I can tell from the outside, simply does not deliver it. A writer curious
  whether an edit changed something important would click this, see nothing happen, and have no
  way to know if they did something wrong or if the feature is just broken.
  How much it hurts: wasted my time, and it's a real dead end — invited an action and gave nothing
  back, exactly the pattern I was told to flag.
- Not yet tested "Name this draft" / "Lock draft" or "Restore this version" — moving to those and
  the Craft tab next, then the bottom panel, before returning to Shorts/Deliverables/derived docs.

## FINDING — "Lock draft" gives zero visible confirmation that it worked

What I did: typed a name ("مسودة ما بعد التوسيع إلى 1523 كلمة") into the "Name this draft" field
and clicked "Lock draft".
What I expected: some confirmation — a toast, the new named version scrolling into view, the name
field showing what I'd created, anything.
What actually happened: the name field silently cleared back to its placeholder, the A/B compare
picker reset to "not chosen", and nothing on screen indicated anything had been saved. I only
confirmed it worked by directly querying the DOM for my own typed Arabic text, and found it as the
very last row in a 15-entry version list, all the way at the bottom, requiring a long scroll to
reach. A writer without a DOM inspector would have no way to know whether "Lock draft" did
anything at all, short of scrolling all the way down the version history themselves.
Why it matters: naming and locking a draft is exactly the kind of "protect this specific moment"
action a writer reaches for before a risky edit — and the one time you use it, it gives you no
reassurance that it worked.
How much it hurts: small, but exactly the "any doubt about whether your work was safe" the job
asked me to log.

## Note on the History list — did not test "Restore this version" for real

The version list has 15 entries by now, each with a "Restore this version" button, several with
much lower word counts (e.g. 0 words, 147 words) than my current 1,523-word draft. I chose NOT to
click any of them for real, since a wrong click here could genuinely overwrite my finished script
with an old, shorter draft, and there's no visible "are you sure" step to catch that from the
outside before it happens. Flagging this itself as a finding: a destructive-looking action sitting
in a long, densely-packed list of near-identical "Restore this version" buttons, right next to a
freshly typed name I might misread at a glance, with no confirmation dialog visible before
clicking, is exactly the kind of thing that makes me hesitate to trust my own click — and I regard
that hesitation itself as worth recording, not just the outcome.

## Craft tab (Method / Ideate / Memory) — used on the real script

- Method > "Act-structure ruler": picked "3 acts", then "4 acts". It genuinely measured my real
  1,523-word script and placed act breaks inside actual sections (e.g., at 4 acts: Act 2 at 25% —
  inside "الفصل الأول", Act 3 at 50% — inside "الفصل الثاني", Act 4 at 75% — inside "الفصل الرابع").
  Worked and updated live switching 3→4 acts. Own note, not a complaint: the tool is explicit that
  "nothing here changes a word of your page" — it's read-only measurement, consistent with the
  no-AI/no-judgment brief.
- Method > "15-beat sheet": a checklist of 15 story beats (After Snyder, explicitly labeled "beat
  names are plain descriptions written for this tool, not a published set"), each with a
  percentage-of-runtime marker. Checked 2 of 15 boxes honestly against my own script. This
  immediately flipped the document to "Unsaved changes" — worth noting: ticking a self-assessment
  checkbox in a craft tool counts as a document edit that needs its own save, same as typing prose.
  A writer could tick a few boxes, think "just checking a list, nothing to save", navigate away,
  and lose those ticks the same way any other unsaved edit could be lost.
- Ideate > "Draw a prompt": drew "Give one honest line to someone who disagrees with you", then
  "Draw another" gave "What changes if this were happening tomorrow instead of long ago?" — a
  different prompt each time, no repeat in two draws.
- Ideate > "A lens over your words": showed the currently-selected phrase and three reframing
  questions ("What if the opposite were true?", "What does this ask the reader to already know?",
  "Turn it into a question. Is that a better line?"). Did not scroll to see "Two cards together"
  (below the fold) — ran out of time to chase every sub-feature of every tab; noting this as a gap
  in my own coverage, not a claim that it doesn't work.
- Memory > "Save the selected line": saved the currently-selected phrase; got a toast ("Line
  saved. It will come back to you in Craft · Memory.") and it appeared in a "Saved lines" list with
  a "Forget" link and a "Script · Aug 18" tag. This one gave clear feedback, unlike Lock Draft
  above — flagging the CONTRAST since two adjacent features in the same panel (History's Lock
  draft vs. Craft's Save the selected line) handle confirmation completely differently, one silent
  and one with a toast, for what is conceptually the same kind of action ("keep this for later").

## FINDING — pressing Enter in the section's Keyword field does not add the keyword; only
## clicking away does, with no hint that's what's needed

What I did: clicked "+keyword" under KEYWORDS in the section Inspector, typed a real keyword
("الاتفاق الإطاري" — the Framework Agreement, a real term from this section's content), and
pressed Enter, the way tag/keyword inputs almost universally work (Gmail labels, most CMS tag
fields, etc.).
What I expected: the typed text to become a keyword chip, and the input to clear for the next one.
What actually happened: nothing — the text just sat in the input, unchanged, confirmed by reading
the input's value directly afterward. I tried it twice, once via ordinary typing+Enter and once by
dispatching a proper synthetic Enter keydown event straight at the input element (to rule out a
tooling gap on my end) — same result both times, so this is not the same "synthetic keydown
dropped" issue I hit inside the manuscript editor; this input plainly does not treat Enter as
"commit". The keyword only became a real chip once I clicked away from the field entirely (blur).
Why it matters: Enter-to-confirm is close to universal for this exact UI pattern, and there's
nothing on screen — no hint text, no icon — suggesting you need to click elsewhere instead. A
writer would very plausibly type several keywords, pressing Enter after each expecting a fresh
empty box, and instead end up with their LAST keyword only, with earlier ones silently overwritten
each time they typed over the still-uncommitted text (I did not test whether typing a second
keyword without blurring first would have destroyed the first — flagging this as an untested but
plausible worse consequence, given the observed behavior).
How much it hurts: wasted my time figuring out why nothing was happening; a real writer could
plausibly lose keywords without ever knowing it.

## Comments — technique note (own tooling issue, not logging as a product finding) + one real finding

My first attempt to add a comment used a JS-driven `Range`/`selectionchange` selection (the same
technique that worked fine for the manuscript's Enter-key fix and the quote card) followed by a
JS `.click()` on "Add comment". Typing worked, the text sat visibly in the compose textarea, but
clicking "Add comment" left the button in a DISABLED state and created no comment at all — no
"Comments 1" badge, no mark on the paragraph, nothing in the manuscript. I re-tried the exact same
action with a REAL triple-click (computer tool) to select the text and a REAL coordinate click on
the visible "Add comment" button, typing the same kind of note — and this time it worked cleanly:
toast "Comment added to the selected words," the section's Comments count went from 0 to 1, with
"Open · Attached", my text, and "Resolve"/"Remove" controls. CONCLUSION: this is a gap in my own
JS-driven selection technique (the comment feature apparently needs a real native selection event
sequence it doesn't get from a scripted Range + dispatched selectionchange), not a defect in the
app — logging this so a future agent doesn't waste time on it, but NOT counting it as a product
finding since a real click fixed it immediately and completely.
Leftover from the failed attempt: the earlier typed text ("تحقق لاحقًا: هل نحتاج مثالًا واحدًا
ملموسًا هنا...") appears to have been silently discarded when I navigated away from it (no comment
was created, no draft persisted anywhere I could find on a recheck). Minor note, not chasing
further given time — no real content was lost since it was disposable test text, not real work.

## The bottom panel — confirmed it is labeled "Shelf" but opens "Findings"/"Rhythm", exactly as
## the older crashed run already found (their finding #23), reproduced independently here

What I did: clicked the "Shelf" label at the bottom-right of the screen (the only thing named
"Shelf" anywhere on screen) expecting a shelf — somewhere to keep things, per the ordinary meaning
of the word — since I hadn't yet re-read the older handoff's finding #23 closely enough to expect
otherwise.
What actually happened: it opened a panel whose own two internal tabs are called "Findings" and
"Rhythm" — writing-quality checks, not a shelf for keeping anything. CONFIRMED, independently, a
second time across two different sittings of this same job: the bottom-right label and the
panel's actual contents are two different words for two different ideas ("Shelf" implies storage;
what opens is an analysis tool).
How much it hurts: small on its own, but it cost me the same "wait, this isn't what I thought"
moment the earlier run logged, which is itself evidence the naming mismatch isn't a one-off
misreading — it's reliably misleading twice.

### Findings tab, used on the real script

- Opened on 2 items ("2 to look at": 1 Comment, 1 Promise — from my own comment/promise testing
  above). A "Run" button expanded this to 13: All 13 / Comments 1 / Promises 1 / Echoes 1 /
  Numbers 10. This is a mechanical scan (no AI judgment, matches the project's own stated
  philosophy), listing: every number/date in the script asking me to "double-check it against your
  source" (10 of these — 2023, 15, 2019, 25, 2021, etc., each with the exact sentence quoted), one
  "Echoes" hit (the word "2019" repeating close together in one section), and my own test comment
  and promise.
- FINDING — one of the "Numbers" checks produces a confusing, near-meaningless warning: "Two
  nearby figures in 'لكل حرب حكاية... ولهذه الحرب ثلاث' differ: '15' and '2023' — make sure
  they're consistent." These two numbers are the DAY and the YEAR of the same date ("15 أبريل
  2023" — 15 April 2023) — they were never meant to be "consistent" with each other; they're two
  different parts of one date. The check appears to be a blunt "any two numbers near each other"
  pattern-match with no understanding of what a date even is.
  Why it matters: a writer reading "make sure they're consistent" about a day-number and a
  year-number from the SAME date would either waste time trying to figure out what's supposedly
  inconsistent, or — worse — learn to distrust and ignore this whole category of check, including
  the times it might catch something real.
  How much it hurts: small / mildly confusing, but real — I stared at it for a moment honestly
  unsure what it wanted from me before realizing it was a false pattern-match.
- The other 9 "Numbers" flags were all reasonable and genuinely useful (each one really is a date
  or figure worth double-checking against the source) — noting the CONTRAST because it shows the
  mechanism mostly works but has at least this one clear false-positive shape (adjacent day+year).

### Rhythm tab, used on the real script

- Shows one small bar-chart sparkline per section (all 8, scrollable), presumably sentence-length
  variation per section for pacing/rhythm — no numbers or scores attached, just the shape, which
  matches the "no fake scores" rule. Did not find any label explaining what the bars' height axis
  actually measures (words per sentence? characters?) — I inferred "sentence length" from context
  and the "Rhythm" name, but the panel itself never states it. Logging as a finding: a visualization
  with no stated unit or axis label asks the writer to trust an inference rather than telling them
  outright what they're looking at.
  How much it hurts: small — didn't block me, but I couldn't fully verify my own reading of it.

## OWNER CORRECTION — the whole research must live in the studio, and must be read BESIDE the
## script using the studio's own mechanism, not my scratch files, from now on including all revision

Acted on this immediately. Findings below.

## SELF-CAUGHT ERROR (mine, not the app's) — my own scripted click corrupted the real Direct
## Quotation field with leftover test text, caught and fixed immediately

While hunting for the read-beside view I found the Materials "DIRECT QUOTATION" field showing
"تحقق لاحقًا: هل نحتاج مثالًا واحدًا ملموسًا هنا عن اتفاق سياسي تمزق فعلاً؟" — my own throwaway
test sentence from the earlier "does Add Comment work" experiment — instead of the real, correct
quotation ("الاتفاق الإطاري... أصبح خنجرًا في ظهر السيادة الوطنية"). Tracing back: during that
earlier test, when my first (JS Range-based) attempt to add a comment appeared to fail silently, I
searched for "the empty textarea near the comment box" by screen position and picked one by index
(`tas[1]`) without re-verifying which field it actually was — and that index landed on the
Materials Direct Quotation textarea, which was apparently rendered/focusable at that moment too,
not the comment compose box I intended. My typed test sentence went into a real, previously-
correct production field, and because I never explicitly saved right after that specific step
(I was mid-investigation), it sat there quietly until I happened to open the read-beside view and
noticed the quotation looked wrong.
THIS IS MY OWN DRIVING MISTAKE, not a Katib Studio defect — a real user clicking with a mouse would
have clicked into the field they could see, not an arbitrary DOM index. I'm recording it anyway,
in full, because (a) the job's own rules require logging any doubt about whether my work was safe,
and what I did about it, and (b) it's a useful caution about my own technique: when multiple
textareas are simultaneously mounted and focusable (as they clearly are in this app — Notes,
Direct quotation, Rights, and a Comment compose box all coexist in the DOM at once), selecting "the
right one" by anything other than an unambiguous, content-verified match is unsafe.
FIXED: restored the Direct Quotation field to the correct text immediately upon discovery, verified
on screen, and saved via File > Save. Double-checked the fix held by rereading the field afterward.

## FOUND — "Read beside the script," after being told plainly that the left panel is NOT it

Where I looked, in order, before finding the real one: (1) I had been using the Materials mini-
panel that appears in the left Navigator sidebar when linking a quote — this is NOT it; the owner
corrected me here. (2) I checked the View menu for anything about research/materials/split view —
nothing there names it explicitly (View menu contents not re-transcribed here since this wasn't
the successful path). (3) I went to the Materials entry itself (Navigator > Materials > the one
source) and clicked its own "Open" button — this opens the material in the MAIN panel, full width,
REPLACING the script, not beside it. Still not it. (4) Right there on THAT same screen, at the very
top next to the material's title, sat a button I had actually already seen once before but not
registered the significance of: "Read beside the script." I clicked it. Its label changed to "Stop
reading beside the script" — but the screen did not visibly change into a split view at that
moment, because I was still looking at the material's own full-page view, not the script. (5) Only
when I navigated back to the Script document did the real effect appear: the main writing area
split in two — the manuscript on the left/inner side, and a "حتمية الحرب: عن مصيرنا وقليل من
الأمل / Reading only — the script is where you write." panel on the right/outer side, with "Open
in full" and "Close" controls.
THE EXACT PATH: Navigator tree > Materials > (the source) > click "Open" (opens the material full-
width) > click the "Read beside the script" button at the top of that material's own page > THEN
navigate back to the Script document (e.g. via the Navigator tree) — only then does the split view
actually appear next to your writing.
Would I have found it without being told to keep hunting? Honestly, no — not quickly. My first
instinct, and the thing labeled for exactly this idea ("Materials... Read beside the script" is
literally sitting on the material's own page), IS the right control, so once I opened the right
screen I did see the button by myself — but I had already used the DIFFERENT, WRONG "beside"-
feeling mechanism (the linking mini-panel) for a long stretch of this session and considered that
job done, and nothing on the SCRIPT-WRITING screen itself pointed me toward Materials as the place
to go looking for a reading companion. There is no button on the manuscript/writing screen itself
that says anything like "show research" — you have to already know to go to the Materials item
first, open it, and turn on "Read beside" from THERE, then come back. That is not a place a writer
mid-sentence would think to go.
How much it hurts: wasted real time — a second, explicit correction from the owner was needed
before I found the right control, and I do not believe I would have found it unprompted within a
normal session.

## The read-beside view, used for real: does it hold the WHOLE research?

Checked directly via the DOM: the read-beside panel (class `mr-pane`) contains the material's
title, its "Reading only" caption, Source line, then the ENTIRE Notes text — confirmed by reading
the panel's own text content start-to-end: it begins with the Darwish epigraph and ends with the
full bibliography (the same 28,235-character text I originally pasted into Materials). So the
FULL research genuinely is present in this view, not a summary or excerpt — that part is real.

### FINDING — the full research is present in the read-beside pane, but NOT usably scrollable/
### readable as a whole; you see a curated summary card, not the document, unless you dig further

What I did: opened the read-beside pane next to the script and looked at what it actually shows on
screen (as opposed to what's in the DOM).
What I expected: since the whole document is genuinely there (confirmed above), I expected to be
able to scroll through it like reading a document beside my draft.
What actually happened: what's VISIBLE on screen, top to bottom, is: the title, "Reading only — the
script is where you write," "Open in full" / "Close," the Source line, then — the raw Notes text
is skipped straight past visually to — "DIRECT QUOTATION" (my one marked quote) and "1 LINKED
PASSAGE" (my one linked phrase). The huge body of the actual research prose does not appear as
scrollable reading content in this pane at all in the normal flow I could find on screen; it exists
in the DOM (confirmed by direct query) but I could not find where on screen, through ordinary
scrolling of this pane, to actually read it. The pane behaves like a dashboard/summary card for the
material (quotation + links), not a reading pane for the source text.
Why it matters: the owner's whole point in asking for this was to test whether a writer can
genuinely consult the full source while drafting. As built, the "read beside" view answers "what
have I already quoted or linked from this source" well, but does not answer "let me reread this
paragraph of my research while I write the next sentence" — which is the actual, ordinary thing a
writer means by "read beside."
How much it hurts: this is a real, significant gap for the job the owner described — the mechanism
that is NAMED for exactly this purpose does not, in ordinary use, let you read the source text
itself beside your draft; it only surfaces the small handful of bits you've already flagged.
Tried "Open in full" next — see below.

## FINDING (major, confirmed via computed styles) — the read-beside panel's research text
## renders at ZERO HEIGHT; the whole document is in the DOM but literally invisible on screen

Precise technical evidence, read directly from the page rather than guessed from a screenshot:
The read-beside panel is `.mr-pane` (a `display:flex; flex-direction:column` container, computed
height 490.6px, `overflow:auto`). Its children in DOM/visual order are: header (118.8px tall,
title + "Reading only" caption + Open-in-full/Close), a Source line (36px), then `.mr-body` — the
element that holds the FULL 28,235-character research text (confirmed: its `textContent.length`
is exactly 28,235, matching the source in full, starting with the Darwish epigraph and ending with
the full citation list) — and finally the Direct-quotation and Linked-passage sections (66.8px and
193.6px). `.mr-body`'s OWN computed style: `height: 0px`, `flex: 1 1 0%`, `min-height: 0px`,
`overflow: visible`. In plain words: the element that is supposed to grow and fill the leftover
space in the panel and show the research text is rendering at exactly zero pixels tall — the full
research text is sitting there, correctly loaded, completely invisible, with nothing to scroll to
see it, because there is zero height for it to occupy. On screen this is exactly what I saw and
described above: the visible sequence jumps straight from the one-line Source citation to
"DIRECT QUOTATION" with nothing rendered in between — no research prose, no scrollbar for it, no
indication anything is missing.
Why it matters: this is the core promise of the whole feature — "read the research beside your
script" — and the part that is supposed to deliver the actual research text is not rendering at
all. A writer who opens this panel would reasonably conclude the source has no notes in it, or
that the feature only ever shows quotations/links, never realizing the entire document is present
but invisible.
How much it hurts: this is the worst thing I found about this specific feature — it does not do
the one thing its own name promises, and there is no visible sign of the failure (no error, no
"content failed to load," nothing) — it just looks like an empty/summary-only pane.

## FINDING — with "Read beside the script" on, the manuscript column becomes too narrow; a
## three-word heading wraps across three lines

Measured directly: with the research pane open (288px wide), the manuscript column (`.ed-manuscript`)
shrinks to 358px. Inside that column, the Hook section's own heading — three short Arabic words,
"دم، ودم، ودم" — wraps and renders at 81px tall (a single line of this heading text is roughly
27px, so this is wrapping across three visual lines) inside a 283px-wide heading box. A three-word
heading should never need three lines. Confirmed by direct measurement, not by eye.
Why it matters: the writing column — supposedly the one place in this whole layout that must
never be compromised — becomes visibly cramped the moment you turn on the one feature meant to
help you write with research in view. The feature actively works against its own purpose: it makes
the actual writing harder to read while trying to help you write.
How much it hurts: looked wrong / actively uncomfortable to read against, on top of the pane's
content being invisible anyway (previous finding) — between the two, "read beside the script" is
not usable in its current state.

## Workaround used to actually check research while the split-pane content is invisible

Since `.mr-body` renders nothing, the only way I found to actually read the source text at all
while nominally "in read-beside mode" was to click "Open in full" — which replaces the SCRIPT
entirely with the material's own full page (where, on that dedicated page, the same Notes content
DOES render normally and is scrollable) — read/check what I needed, then click back to "Script" in
the Navigator tree to return to writing. That is 2 clicks to check one fact and get back, and for
that whole round trip the script is not on screen at all — which is the opposite of "beside."

## OWNER INSTRUCTION — close both side panels and genuinely try writing/revising with them shut

Saved state and wrote a fresh HANDOFF-NEXT.md checkpoint before starting, per instruction, since
this counted as a real-content-adjacent experiment.

What I did: found and clicked "Hide navigator" and "Hide properties" (both real `aria-label`s,
confirmed present). Result: the LEFT (Navigator) and RIGHT (Properties/Inspector) panels closed as
expected — but TWO OTHER surfaces stayed open and were NOT affected by closing "the two side
panels": the read-beside research pane (`.mr-pane`, still open from earlier in this sitting) and
the bottom Shelf/Findings strip. Neither is a "side panel" in the strict left/right sense the
instruction used, but both visually behave exactly like panels crowding the writing view, and nothing about hiding "navigator" and "properties" hints that these two others are separate,
independently-controlled surfaces that will keep sitting there. A writer asking for "just the page"
would very reasonably expect ONE pair of obvious hide-toggles to actually clear the screen, and it
doesn't.
Closed those two separately: `.mr-pane`'s own "Close" button, and a `[aria-label="Hide shelf"]`
button for the bottom strip (its own visible label is "Shelf", not "shelf strip" or anything that
signals it is closable the same way — I found the real aria-label only via the DOM, not from
anything visibly different on screen from the "Shelf"/"Findings" text labels themselves).

### With all four surfaces closed — genuinely just the page and the writing:

- Menu bar, breadcrumb, and a row of view-mode tabs (Keywords/Focus/Skim/Shorts/Coverage/
  Teleprompter) remain at the top — so orientation (which project, which document) is preserved.
- The bottom status bar remains too: document type, save status ("Saved"/"Unsaved changes"), and
  the live Reading/Speaking/word-count/runtime figures — so I could still tell whether my work was
  saved and how long the video would run, without any side panel.
- Section role tags (HOOK, CONTEXT, CTA, etc.) are printed directly above each heading in the
  manuscript itself, so "what section am I in" stays answerable without the Inspector.
- The manuscript column widens to fill the freed space, but the actual paragraph text does NOT
  stretch to the full width — it stays in a fixed, centered reading column (measured: 608px wide,
  roughly centered in a 1200px viewport). So the extra width becomes plain empty margin on both
  sides rather than longer, harder-to-read lines. Typing and reading in this state felt no
  different from the normal layout, just with more empty space either side.
- I made a REAL small revision here (not just a test): added one sentence to the CTA section
  inviting a subscribe, continuing naturally from the existing "share this video" line. Typed
  cleanly, word count updated live (1,523 → 1,536), saved without issue.
- First thing that would force me to reopen a panel: anything needing the Inspector specifically —
  marking a Short, adding a Keyword, checking Sources/Takes/Promises, or opening History/Craft.
  Plain writing and revising text itself needed nothing else.
- The panels do NOT reappear on their own — they stayed closed through the whole revision.
- Getting them back is NOT obvious from the writing screen itself — there is no visible button or
  icon once a panel is hidden (I checked; nothing appears in its place, not even a thin re-open
  strip at the edge). The only way back is the View menu (`Show navigator ⌘B`, `Show properties
  ⌘⌥P`, `Show shelf ⌘J`) — a writer who hid a panel by trial-and-error, rather than remembering
  where the toggle lives, would need to already know to check the View menu specifically.
- Nothing was left behind on screen — no empty strip, no stray edge, no gap — the layout reflowed
  cleanly to fill the space in every case I checked.

**Plain judgement: writing with all panels closed IS usable — genuinely, for the actual writing
and revising task itself.** The only real cost is that recovering the panels again requires
knowing to look in the View menu, since there is no visible affordance for it once they're hidden.

## CORRECTION TO MY OWN EARLIER FINDING — "Read beside" IS reachable straight from the View menu;
## my hunt for it earlier missed the obvious path

While reopening the panels I opened the View menu for "Show navigator"/"Show properties" and found
`Read beside ▸ <material title>` sitting right there as a normal submenu item — meaning the whole
feature is reachable in ONE menu (View) from the script-writing screen itself, no detour through
Materials required at all. I did not check the View menu during my original hunt earlier this
sitting before being told to "look properly" — that was my own miss, not a case of the control
genuinely being absent from the writing screen. I want the record to be accurate rather than
consistent with what I wrote earlier: my finding above ("no control on the manuscript screen points
you toward it") OVERSTATES it. The corrected, fair version: the feature is NOT surfaced anywhere
directly touching the script (no icon near the manuscript, nothing in the per-material row that
hints "try View menu"), and I did not find it until told to keep hunting — but a writer who thinks
to check the View menu (a completely ordinary thing to do) would find it in one click, faster than
the Materials-page route I originally used and documented. Recording both the original difficulty
AND this correction, since both are true and useful: the feature is not advertised near the
writing itself, but it is NOT buried once you think to open the View menu.

## Shorts marked, Shot list filled

- Marked 3 sections as Shorts (Hook, section 4/the quote chapter, CTA) via each section's own
  "Mark as a Short" button in the Inspector. Confirmed via the "Shorts" view-mode tab: a real
  summary line — "3 Shorts marked · 503 words · 3:26" — auto-computed, each with its own
  runtime and "Open"/"Make this a Short document" buttons.
- FINDING (small, technique-adjacent but worth recording): clicking directly into a paragraph via
  a scripted `.click()` call does NOT update the Inspector's SECTION display to that paragraph's
  section — it silently keeps showing whichever section was last selected by a REAL click. Only a
  genuine `computer` `left_click` (real pointer event) updates it. Cost me one wasted screenshot
  cycle before I switched techniques. Noting as a possible product behavior (Inspector sync tied
  to a specific event type) rather than certain — I can't fully rule out my own scripted click
  being an imperfect simulation from the outside.
- Shot list (Deliverables > Shot list): a real table, one row auto-created per script section
  (# / Section / Delivery / Visual / Footage type / Source / Notes), with controlled-vocabulary
  dropdowns for Delivery (To camera / Voice-over / Interview answer / etc.) and Footage type
  (Talking head / Archival / Stock / Graphic / Animation / etc.) — filled all 8 rows with real,
  specific content for this actual video (see docs/studio/reference/production-run-2026-08-18/
  03-shot-list.md for the full table). Two buttons, "Download CSV" and "Download a readable page,"
  not tried yet — will test at Hand off.
- FINDING — the Visual/Source/Notes text columns are narrow by default and visually truncate
  longer entries (confirmed: full text is stored correctly when read via the DOM, but on screen a
  sentence like the Hook's visual description is cut off mid-word). A producer scanning this table
  quickly would see clipped text and have to click into each cell to read the rest.
  How much it hurts: small — the data is safe, but the table's whole point is to be scannable at a
  glance, and clipped columns work against that.

## OWNER CORRECTION — the package must be the studio's own output, not my prose describing it

Real correction, taken seriously. Up to this point I had been hand-writing markdown files into
the package folder — real headings I invented, translations I added, tables I designed myself —
even though the underlying DATA in most of them was genuinely typed into real app fields through
real app controls. The owner is right that a file saying "as entered in Katib Studio" in MY words
is not the same as the studio's own output, and that is what the package must contain.
Fixed immediately: deleted `03-shot-list.md` (my hand-built table). Discovered a working technique
to capture the studio's REAL generated file bytes: hooking `HTMLAnchorElement.prototype.click` to
intercept the blob URL a "Download" button creates and `fetch()` its exact text before the browser
discards it — tested on Shot list's "Download CSV," got back the literal CSV file the app wrote,
comma-quoted, with the exact typed text, byte for byte. This is real, not reconstructed.
THEN a further correction arrived: the owner is at the machine and will click any native
"Save"/download-location dialog himself, so I should stop working around the download and press
the REAL export controls instead, letting native downloads land in ~/Downloads, then copy them
into the package UNCHANGED. Removed my click-intercept hook. From here: press the real button,
let the real download happen, check `~/Downloads`, copy verbatim, never hand-author a deliverable
file again. Continuing the remaining Deliverables/derived-docs work now, then finishing with the
studio's own single whole-project Hand off export as the very last step, per instruction.

## Editor handoff, Cuts, Versions, Transcripts — quick pass

- **Editor handoff**: a READ-ONLY compiled page — "The script and everything above, on one
  read-only page to hand over... Nothing on this page can be edited." It shows the full script
  text with the Shot list's Visual/Footage type/Source values folded in inline under each section.
  Nothing to fill here myself; it is correctly auto-assembled from work already done elsewhere.
- **Cuts**: opens as a small Materials-style mini-panel in the Navigator sidebar (not the main
  content area) — "No cuts yet. Removed sections are kept here so nothing is lost." Correctly
  empty: I never removed a section this run, so there is nothing to show. A trash-for-sections
  mechanism, not a deliverable to author.
- **Transcripts**: two paste boxes — "As-recorded transcript" and "Translated transcript" — with a
  genuinely honest description: "What was actually said on the day... the studio records nothing,
  transcribes nothing, translates nothing... nothing here is merged back into the writing, and no
  ordinary export includes them." Correctly empty: nothing has been recorded yet, so pasting
  anything here would be inventing a recording that doesn't exist. Left untouched — this is not a
  gap, it is a field that has no honest content to hold before a real recording exists.
- **FINDING — "Versions" in the Navigator tree is not its own page; it just switches the
  Properties panel to the "History" tab** (the exact same feature already found and used earlier
  this sitting, under Inspector's neighboring "History" tab). Clicking it in the Navigator did NOT
  change the main content area at all (I was on Transcripts; after clicking "Versions" the main
  area still showed Transcripts) — only the right-hand Properties panel silently switched tabs.
  Why it matters: "Versions" sits in the tree looking exactly like every other Deliverable (Shot
  list, Captions, Pronunciation, etc.), each of which opens its own real page — so a writer
  clicking it would reasonably expect a "Versions" page, and instead gets what looks like nothing
  happened in the main window, with the actual effect happening in a different panel they may not
  even have open. If they'd closed Properties, clicking "Versions" would appear to do nothing at
  all.
  Which one I would keep: the Properties > History tab — it is reachable with the document already
  in view and doesn't pretend to be a separate page. The Navigator's "Versions" entry should either
  open something of its own or not exist.

## Newsletter, Thread, Article — made via File > New from Script, each genuinely rewritten

All three created from the real Script document via `File > New from Script > <Newsletter|Thread|
Article>`. Each one confirmed the studio's own note at the top: "Made from 'Script,' as it was
saved on 8/18/2026, 11:51:30 PM. It has not been saved since." with an "Open it" link back to the
source script — this is real, working provenance-stamping, confirmed by watching the timestamp.

- **Newsletter**: seeded as Subject/Dek fields (both empty) plus the script's own 8 sections
  copied verbatim, plus a P.S. field (empty). Filled Subject and Dek with real email-style copy,
  then rewrote all 8 sections down from ~1,536 words of script prose to a genuinely newsletter-
  length 308-word piece (confirmed via the status bar word count), each section now one tight
  paragraph in a more direct, reader-address voice, plus a real P.S. Verified the final structure
  by reading every heading+paragraph in the DOM after finishing — correct, nothing displaced.
- **Thread**: seeded as 8 script sections, second section onward relabeled "Point" instead of the
  script's own role names (Context, no-role, etc.) and the last one "Closing post" — a real,
  medium-specific relabeling, not just a copy. Condensed each of the 8 into a genuine tweet-length
  post (~150-180 characters each), numbered 1/-7/ with a 🧵 opener.
  **SERIOUS FINDING, caught and fixed myself:** on my first attempt, using the same select-range +
  dispatch-Backspace + type technique that had worked reliably for many prior edits this session, 6
  of the 7 post-edits after the first silently failed to land in their intended section. Instead,
  ALL of that text got prepended into the FIRST (Hook) section's single paragraph, in reverse
  order, one edit stacked in front of the last — while the original long-form script text in
  sections 2 through 8 was untouched underneath (confirmed by dumping the full document structure
  and finding the original paragraphs still there, word for word). I did not catch this until I
  screenshotted after finishing all 7 edits, because I had stopped verifying after each individual
  edit partway through (I had verified consistently earlier in the session, for the Script and
  Newsletter, and let up here to move faster under time pressure — my own discipline lapse, not
  something new about the app). Nothing was actually lost — the original text was still fully
  intact, just not replaced as intended, and my new text was recoverable from the one garbled
  paragraph. FIXED by redoing every edit from scratch with an explicit verification step (reading
  back the exact paragraph text immediately after each delete AND after each type) before moving
  to the next section; every one of the 7 redone edits landed correctly the second time, confirmed
  individually. I cannot fully rule out that my own scripted technique (not a real user's typing)
  is the true cause here rather than the app itself, since a real typist selecting text with their
  own eyes and mouse would see immediately where their cursor was — but the underlying fact stands
  as a general caution: an automated multi-step edit sequence can silently misfire for several
  steps in a row with no visible error at the time, and only a deliberate re-check after the fact
  caught it. Recording this as the most serious near-miss of the whole session, worse in kind than
  the earlier single mis-typed Direct Quotation field, because six separate edits misfired in a
  row before I noticed, not just one.
- **Article**: seeded as Headline/Dek fields (empty) plus the 8 script sections verbatim. Filled
  Headline and Dek with real print-style copy. Given the owner's instruction to stop repeating the
  same rewriting exercise, gave this one a lighter, honest treatment: rewrote only the Hook and
  the closing (CTA) section — the two places the original script explicitly addressed a video
  viewer ("في الدقائق القادمة", "شارك هذا الفيديو", "اشترك في القناة") — into plain print voice
  ("هذا المقال", no video-specific calls to action), and left the five analytical middle sections
  as they already stood, since that prose reads as legitimate long-form article writing without
  video-specific staging and rewriting it again would have been the same exercise a third time.
  **Honest judgment, as asked**: for THIS piece, at THIS length, an article derived from a video
  script is much closer to "genuinely usable for its medium" without full rewriting than a
  newsletter or a thread — the two mediums that actually forced real compression were the
  newsletter (needs to be short) and the thread (needs to be tweet-sized); the article's own
  natural length is close enough to the script's that only the direct-address framing needed
  fixing, not the substance. This is itself a UX-relevant finding: the studio does not do
  anything different mechanically between the three derivations beyond section labels (Point vs.
  Section) and field names (Subject/Dek vs. Headline/Dek) — all the actual medium-appropriateness
  work is left entirely to the writer, for all three, every time.

## THE HAND OFF EXPORT — pressed the real button, the studio's own whole-package finish line

Went to File > Hand off. Read the whole screen top to bottom before touching anything:
- "Makes one .zip folder of the finished work to hand to somebody else. Nothing is uploaded
  anywhere." with a "How this works" link.
- "Before you hand off": an honest checklist of what's held back by default and why — Brief,
  Script "Research," and Script "Comments" are each flagged "has something written in it and is
  being held back. That is the default; tick it to send it" (privacy-conscious default, sensible).
  Several Newsletter-document deliverable slots (Sources, On-screen text, Quote cards,
  Pronunciation, Shorts to cut) are listed as "ticked but has nothing written in it, so no file
  will be made for it" — these are checking the NEWSLETTER document's own (empty, structurally
  present but unused) deliverable slots, not the Script's real ones, which reads a little oddly on
  first pass but is technically accurate once you realize every document type carries the same
  slot structure.
- "Which documents": Script, Script — Newsletter, Script — Thread, Script — Article, all four
  ticked, with file sizes shown (137 KB / 27 KB / 20 KB / 86 KB) — chose the widest scope, all four
  ticked (the default).
- "What goes in": a genuinely detailed, itemized breakdown of every file the zip will contain,
  folder by folder (01-script/, 02-packaging/, ... 05-transcripts/), each with a one-line
  description and its exact filename (e.g. `project-teleprompter.txt`, `project-master.md`,
  `project-script-with-sources.md`, `project-comments.csv`, `project-as-recorded.txt`).
- "Never in the folder": explicitly excludes Cuts and Versions, with a real reason ("removed
  sections and takes are the document's working history... kept so you can bring them back, not so
  they can be handed on"; "a copy of the whole project (File > Save a Project Copy) is what carries
  that.") — an honest, considered design choice, clearly explained.
- **THE CONTROL ITSELF, "Make the folder," sits at the very bottom of this long page** — I had to
  scroll (via JS `scrollIntoView`, since Page_Down did nothing on this screen — same scroll
  unreliability noted earlier this run on other panels) past four full screens of "Before you hand
  off" and "What goes in" detail before reaching it. Nothing near the top of the page, no sticky
  button, no table of contents, and no hint anywhere ("scroll down to export," a floating action
  button, anything) indicates there is a button further down at all — the page just keeps going.
  I found it myself this time by directly querying every heading on the page rather than actually
  scrolling and reading — meaning, honestly, if I had been reading top-to-bottom as a real person
  would, I cannot say for certain I would have kept scrolling all the way through several screens
  of explanatory text without wondering whether I'd missed the actual export control somewhere
  above. A control this consequential — the single finishing action of the entire tool — sitting
  below a very long "before you begin" essay, with nothing marking that it's coming, is a real
  interface problem regardless of whether I personally found it fast or slow this particular time.

## FINDING (the worst one this sitting) — "Make the folder" claims success; nothing lands on disk

What I did: clicked "Make the folder" — real button, real click, project-name file
"حتمية الحرب.zip" as named on screen, "4 documents · 25 items · about 270 KB."
What I expected: either a native browser "Save As" dialog, or the file appearing directly in
`~/Downloads` (the default location for this browser/profile).
What actually happened: a toast appeared IMMEDIATELY — "Saved zip.حتمية الحرب: 43 files." — no
delay, no visible native save dialog, nothing to click through. I checked `~/Downloads` right
after, and again five seconds later: NOTHING new had arrived — no zip file, no folder, nothing
timestamped anywhere near that moment (confirmed with `find ~/Downloads -newermt "-3 minutes"`,
empty result, and the newest file in the whole folder predates this action). I checked the
network log directly: the app DID successfully generate the zip data client-side — two `blob:`
URLs were fetched with `200 OK` immediately before the toast, meaning the file itself was really
built, in memory, correctly. But whatever step is supposed to hand that blob to the operating
system as a saved file never completed, or completed somewhere I have no way to see, and the toast
declared success regardless.
Why it matters: this is not a minor deliverable — "Hand off" is the studio's own name for the
single moment the whole job is finished and given to someone else. A writer trusting the "Saved...
43 files" message would walk away believing the job was done and handed off, when in fact nothing
left the browser. There is no error, no warning, no way to tell from inside the app that this
happened. This is the most consequential thing this whole run found.
How much it hurts: stopped me working — I could not produce the actual promised deliverable this
screen exists to produce, and the app told me I had.
Note on cause, for fairness: I cannot fully rule out that this specific automated browser
environment blocks or silently drops native file-system downloads in a way a normal person's own
Chrome/Safari would not — that is a real, honest possibility, and I want to say so plainly rather
than claim certainty I don't have. What I CAN say with certainty: the toast text is written as an
unconditional success claim ("Saved... X files"), with no hedge, no "check your downloads," no
acknowledgment that the browser's own save step might not have completed — and that gap between
what it claims and what I can independently verify is itself worth fixing regardless of the root
cause.

Separately, real single-file exports DID work and DID land on disk earlier this run — confirmed:
`script-shot-list.csv`, downloaded via a genuine click on the Shot list's own "Download CSV"
button, is sitting in `~/Downloads` with today's timestamp, real content, intact Arabic. So the
failure is specific to the multi-file zip "Make the folder" mechanism, not to file downloads from
this app in general.

## Follow-up — repeated the export with a genuine trusted click; still nothing; likely cause found

Re-tested Pronunciation's own "Download CSV" with a REAL `computer` `left_click` (a genuine
simulated mouse click through the browser's input pipeline, not a scripted `.click()` call) to
rule out "untrusted synthetic click" as the cause. Result: identical — the button visibly
responds (no visual error), but `~/Downloads` gains nothing, checked immediately and again after a
pause.
Likely explanation, stated as a probability not a certainty: `script-shot-list.csv` — the ONE
export that did land on disk this whole run — was the FIRST download this browser tab ever
triggered from this app (localhost:5175). Chrome and most browsers block a site from silently
triggering a SECOND automatic download without an explicit one-time permission grant ("This site
is trying to download multiple files — Allow/Block"), and that permission prompt is part of the
browser's own chrome, not the page — completely invisible to my screenshot tool and unreachable by
any click I can perform, since I can only interact with page content. If that is what happened
here, then every export attempt after the first one this run — the Hand off zip, and the
Pronunciation CSV I just retried — was most likely blocked silently by the browser itself, not by
the app, and there is no way for me to grant that permission from inside this tool.
I am recording this as the most probable explanation, not a proven one — I have no way to inspect
browser-chrome-level UI to confirm it. Either way, the practical result is the same and belongs in
the report: past the very first file, this run could not get the studio's own exports to verifiably
reach disk, and neither the app nor my tooling gave any visible sign of why.

## THE PACKAGE FOLDER AUDIT, as instructed — file by file, honest result

- `00-research-material.md` (mine, written earlier this sitting and by the prior sitting) —
  category (c): my own prose describing Materials fields, with translations and framing I added.
  DELETED.
- `01-packaging.md` (mine) — category (c): my own headings, my own translations, my own
  description of the Preview feature. DELETED.
- `02-shorts.md` (mine) — category (c): my own explanatory prose about why each Short was chosen —
  the app never wrote those justifications. DELETED.
- `03-shot-list.md` (mine) — already deleted earlier this sitting once I found the real export
  mechanism. Superseded by the real file below.
- `04-on-screen-text-and-quote-cards.md` (mine) — category (c). DELETED.
- `05-captions.md` (mine) — category (c), including a "sample of the caption lines" I selected and
  formatted myself. DELETED.
- `06-pronunciation.md` (mine) — category (c), a table I built by hand from values I had typed
  into the app. DELETED.
- `script-shot-list.csv` — category (a): KEPT. This is the literal file Katib Studio generated
  when I pressed its own "Download CSV" button on the Shot list screen, byte for byte (confirmed:
  UTF-8 with BOM, correct CSV quoting, my real typed Arabic content intact, matches what the app
  showed on screen). This is the only file in the package that is genuinely the studio's own
  output rather than my description of it.

**Net result of the audit: after removing everything I had fabricated, the shippable package
folder holds exactly ONE real file.** Everything else this run produced inside the app — the
Packaging fields, the on-screen text entries, the quote card, the pronunciation guide, the
captions, the newsletter, the thread, the article, the Hand off zip itself — is REAL and SAVED
inside Katib Studio (confirmed saved via the status bar and, for several, via the version history
list), but I could not get a second verbatim copy of any of it onto disk, because every export
attempt after the first one this session was — almost certainly — silently blocked by the
browser's own multi-download permission gate, a barrier outside both the app's and my own control
from inside this tool. This absence is itself the most important finding of the whole exercise and
is reported as such, not papered over with content I wrote myself.
