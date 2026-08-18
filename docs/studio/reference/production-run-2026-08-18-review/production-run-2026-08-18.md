# Katib Studio — a real production run, and what got in the way

## Ten lines

1. The job: turn one Arabic research document about the war in Sudan into a finished 10-12 minute
   video script, its full production paperwork, and three derived pieces (a newsletter, a social
   thread, an article) — all made inside Katib Studio.
2. It got there: a 1,536-word script in 8 sections, full Packaging, 3 marked Shorts, every
   Deliverable filled with real content, and all three derived pieces genuinely rewritten for
   their own medium, not script dumps.
3. It did NOT get there on the one thing the run exists to prove: handing the finished job to
   someone else. The studio's own "Hand off" button says it saved a 43-file zip. Nothing arrived
   on disk. Checked twice. That is the single worst thing this run found.
4. The second worst: a whole feature built to let a writer read their research beside their script
   shows the research's title and a couple of quoted lines — and then nothing. The entire source
   document is loaded and present, provably, but rendered at zero pixels tall. Invisible.
5. The job was carried across three sittings. The first was lost outright when the tool driving it
   crashed, not the app. The second stopped cleanly on instruction and handed off in writing. This
   is the third, and the one that finishes it.
6. Fix first: make "Hand off" actually tell the truth about whether the file reached the disk, or
   fail loudly instead of claiming success it can't back up.
7. Fix second: find out why the read-beside research pane renders its main content at zero height,
   and fix that container.
8. Fix third: the app repeatedly lets a keystroke — Enter to split a paragraph, Enter to commit a
   keyword — either do nothing or land somewhere other than where you were looking. This happened
   to three different agents on three different screens across two separate runs.
9. Fix fourth: getting locked out of the project by unresponsive Open/Restore buttons was the
   worst thing the second sitting hit. It did not happen to me this time — worth confirming
   whether that was luck or a real fix.
10. What's good and shouldn't break, kept short and un-editorialised at the owner's request: it is
    not covered below — this report was told, partway through, to carry only what's bad, ugly,
    unfriendly, hard or unusable, and no praise section. That instruction is followed here in full.

## The research used

- **Title (as the document itself gives it):** حتمية الحرب: عن مصيرنا وقليل من الأمل — "The
  Inevitability of War: On Our Fate and a Little Hope."
- **Publisher:** none. This is a private, owner-supplied Word file with no author, publisher, or
  URL anywhere in it, including its own hidden file properties — checked directly, genuinely
  blank, not merely unlisted. It has its own bibliography of roughly 19 outside citations (Reuters,
  AP, The Guardian, the UN, Amnesty International, Human Rights Watch, and others), but the
  document itself is not published by anyone.
- **File path:** `/Users/monzirbashir/Downloads/San 3/حتمية الحرب.docx`
- **Word count, measured directly from the file, not guessed:** roughly 4,200-4,300 words
  (counts differ slightly by tokenization: 4,163-4,327 across three independent measurements this
  job made). The production brief guessed "roughly 6,000 words" — that guess is wrong; the real
  file is meaningfully shorter, and this report gives the measured number, not the guess.

## The story of the run, in order

An earlier attempt at this exact job was lost when the computer program driving it crashed
partway through — not Katib Studio itself, which kept working the whole time, but the harness
steering it. A second attempt picked up the pieces, redid the work carefully, got the script
written and Packaging just begun, and was told to stop and hand off cleanly rather than push on.
This third attempt picked up from that handoff, verified everything it claimed against what was
actually on screen — it all checked out — and finished the job.

The remaining script was short of its 1,500-word target, so three of its thinner beats — the gold
economy, the question of who fills the political vacuum, and the closing question — were each
deepened with a real, new paragraph, landing the finished script at 1,523 words (and briefly 1,536
after one further small revision made later, described below). Packaging was filled in fully:
three alternative titles, three alternative thumbnail lines, a description, tags, a pinned
comment, and a set of chapter markers the studio computed on its own, with no field to fill by
hand. Three sections of the script were marked as Shorts. One striking sentence in the research —
"the Framework Agreement... became a dagger in the back of national sovereignty" — had been left
sitting in the script's own prose since an earlier sitting, unmarked, in violation of the job's own
rule about direct quotations; it was found, properly marked with the studio's "Quote card" tool,
and linked back to its source. Every Deliverable the studio offers was opened and either filled
with real content through the app's own controls (the shot list, the on-screen text lines, the
pronunciation guide, the shorts package) or found to be correctly and honestly empty (a transcript
box with nothing recorded yet, a cut-sections tray with nothing cut). Three derived documents —
a newsletter, a social-media thread, and a longer article — were made from the script and properly
rewritten for their own medium rather than left as script dumps; the thread in particular had to
be redone from scratch after six of its seven posts silently landed in the wrong place during an
automated editing pass (caught, and fixed, before saving — full account below).

Partway through, the run's own instructions changed twice in ways worth recording plainly, because
both changes shape everything below. First, the run was told to stop keeping small observations to
itself and to write down every hesitation, every "that's odd," every small irritation — not just
the headline failures — and to drop any note of what worked well entirely; that instruction is
followed from that point on, and this report carries no praise section as a result. Second, the run
was told that everything copied into the delivered package folder had to be the studio's own real
output — a literal exported file, or content transcribed word for word off the screen — and not
prose written to describe what the studio had done. That correction meant deleting six files this
run had already written and replacing them with the studio's own export where one could actually
be produced. Only one such file could be produced. The rest of this report explains why.

## The findings, worst first

Each finding says what was done, what was expected, what happened, and how much it hurt, in plain
words. Findings carried over from the two earlier sittings say plainly whether they still happen,
did not happen this time, or were never retested. Two agents hitting the same thing is noted as
such — that is useful information, not noise.

---

### 1. The studio's own "Hand off" button says it saved the finished package. Nothing arrived.
**Stopped me working. NEW.**
What I did: filled every screen the studio offers, then went to File ▸ Hand off, read the whole
page, scrolled to the button at the bottom named "Make the folder," and pressed it for real.
What I expected: a finished zip file — "4 documents · 25 items · about 270 KB," as the screen
itself said it would produce — to land where downloads go.
What actually happened: a toast appeared immediately: "Saved zip.حتمية الحرب: 43 files." I checked
the machine's actual Downloads folder right away, and again a few seconds later. Nothing new was
there — not the zip, not a folder, nothing timestamped anywhere near that moment. I checked the
browser's own network activity directly: the studio DID build the file correctly, in memory — two
separate successful data transfers happened right before the toast — but whatever step is supposed
to hand that finished file to the computer as a saved file did not complete, and the app declared
success regardless, with nothing distinguishing "it worked" from "it didn't" anywhere in the app.
A second, much smaller export attempted right after (a single CSV file) failed the same way, even
with a deliberate, real, physical click rather than an automated one. My best explanation, stated
honestly as a guess and not a fact: the browser itself may have quietly blocked a second automatic
download without asking permission first, which is a normal browser protection, but if so, nothing
in Katib Studio noticed or said so.
Why it matters: "Hand off" is the studio's own name for the single moment the whole job is
finished and given to someone else. Believing that message means believing the job shipped, when
in fact nothing left the browser.
How much it hurts: stopped me working — I could not produce the one thing this screen exists to
produce, and the app told me I had.

### 2. The research-beside-the-script feature loads the whole document — and then shows almost none of it
**Stopped me working. NEW.**
What I did: turned on "Read beside the script" so the source research would sit next to the
script while writing and revising, as a real writer would want to do, and looked at what actually
appeared in that pane.
What I expected: the research document, scrollable, next to my draft.
What actually happened: I could see the title, a one-line source citation, one marked quotation,
and one linked passage — and nothing else. I checked directly, underneath the visible page: the
FULL 28,235-character research document — the entire thing, correctly loaded, start to finish — is
sitting in that pane's own code, in the exact spot between the source line and the quotation
section where it should be readable. Its rendered height on screen is exactly zero pixels. Not
small. Zero. There is nothing to scroll to, because it takes up no space at all.
Why it matters: this is the one feature built specifically to answer whether a writer can work
with their source in view, and the part that is supposed to show the source text does not show it
at all, with no error, no loading spinner stuck mid-way, nothing to suggest anything is missing.
It looks exactly like a feature that only ever shows quotes, never full text — which is not what
it is.
How much it hurts: stopped me from doing the thing I was specifically asked to test. The only
workaround was to leave the split view and open the research on its own separate full page instead
— which means giving up seeing the script at all while reading it, defeating the entire point.

### 3. Getting locked out of my own project — did not happen to me this time
**Did not happen this time. Previously logged as stopped-working / the single worst finding of
the second sitting.**
The prior sitting's report led with this: after saving and stepping back to the project list, none
of Open, a document's own Open control, or a crash-recovery Restore button would respond to an
ordinary click, and only a technical workaround (not available to a normal writer) got back in.
I deliberately tried the plain approach again this time, on a fresh tab: clicking "Open" worked on
the first try, and the crash-recovery Restore button also worked on the first click. I cannot tell
you whether this was fixed, or whether it was luck, or whether it depends on some state I didn't
happen to trigger — I can only report that it did not reproduce for me, once, this sitting, and
that this is worth someone checking deliberately rather than assuming either way.

### 4. Typed text silently landing in the wrong place — three different shapes of the same root
problem, hit by three different agents
**Stopped me working / near data loss. Confirmed again, in a new shape.**
The very first crashed run lost two whole paragraphs when a click that looked like it landed in an
empty section actually placed the cursor at the end of the PREVIOUS section, fusing new text onto
old with no gap. The second sitting hit a sharper version: a heading that happened to wrap onto two
lines swallowed a typed paragraph into itself, silently discarding two-thirds of what was typed,
with no warning. This sitting, I hit a third shape of the same family myself: pressing Enter to
start a new paragraph inside the manuscript did nothing at all — not an error, just nothing — and
my next sentence landed fused directly onto the end of the previous one, no space, one broken
run-on sentence in the middle of finished Arabic prose. I only caught it by rereading immediately
after typing. Confirmed via the exact same underlying paragraph object: the text was real and
present, just structurally wrong, requiring me to manually locate the join and force a paragraph
break back in with a lower-level technique before it displayed correctly.
Why it matters: three separate people, across two separate sittings, weeks or hours apart, each
hit their OWN distinct way for typed content to end up somewhere other than where they were
looking, with no consistent warning across any of the three. That is a pattern, not a fluke.
How much it hurts: this family of bugs is the closest thing to real, silent data loss in the whole
job. Every time, the person doing the work caught it only because they were checking obsessively
(live word counts, rereading after every paragraph) — exactly the kind of vigilance an ordinary
writer, trusting their tool, would not maintain forever.

### 5. "Select all" while renaming a section heading reached past it and overwrote the document
title instead
**Wasted time, real scare. From the second sitting; not retested this sitting (I used triple-click
throughout, per that sitting's own advice, and never re-tried Cmd+A to see if it was fixed).**
Double-clicking a heading correctly selected just that word; pressing the ordinary "select all"
shortcut immediately afterward — completely normal muscle memory from any other editor — selected
far more than the heading, and typing overwrote the whole document's own title at the top of the
page. Caught immediately because of a habit of screenshotting after every edit. "Select all" is
supposed to be the single safest command in any text tool; here it broke that assumption
completely, silently, with no undo prompt offered.

### 6. My own automated editing pass silently misfired six times in a row while making the social
thread — caught only by deliberately re-checking afterward
**Wasted real time; a caution about automated editing generally, own fault more than the app's, but
recorded in full because it is exactly the kind of near-miss this job asked to be logged.**
While condensing the script into a seven-post social thread, I used the same select-text-then-type
technique that had worked correctly roughly thirty times earlier in this same session without
incident. This time, the first of the seven edits landed correctly; the next six did not — each one
silently inserted its new text at the very beginning of the document instead of into its own
intended section, piling six edits on top of each other in reverse order inside the first section,
while the original long-form text underneath each intended target section was untouched and still
sitting there in full. Nothing was actually lost — every new sentence I had written was still
present, just badly misplaced, and the underlying original text was intact and recoverable — but I
did not discover this until I looked at the finished result several steps later; had I not checked,
a badly garbled document would have been saved and handed off as if it were a clean, correct
thread. Fixed by redoing all seven edits individually with an explicit check after each single one.
Why this belongs in the report even though it was my own technique failing rather than a
click a normal writer would make: it demonstrates, concretely, how easily a run of small, correct-
looking steps can produce a badly broken result with zero warning at the time, which is exactly the
category of risk every other finding in this list about lost or misplaced text also describes —
just demonstrated here by automation instead of by a person's own hand.

### 7. My own automated selection briefly overwrote a real, saved field with scratch test text —
caught and fixed, but a real scare
**Wasted time, real doubt about safety of the work. Own fault, disclosed in full.**
While testing whether the Comments feature worked, a scripted attempt to select a piece of text
appeared to fail with no visible effect, so I picked what I believed was the empty comment box by
its position on screen and typed a disposable test sentence into it. It was not the comment box —
it was the Materials panel's "Direct quotation" field, a real, previously correct, saved piece of
production content, and my throwaway sentence silently replaced it. I did not notice until much
later, when the read-beside pane (finding #2) happened to surface that field's content again and it
read wrong. Fixed immediately once found, and verified twice afterward. Recorded here in full
because "any doubt about whether your work was safe, and what you did about it" was asked for
directly, and this is the clearest instance of that doubt in the whole run.

### 8. The single most valuable command in the whole toolkit — compare two saved versions — does
nothing when you use it
**Wasted time; a real dead end. NEW.**
The History panel lets you tick two saved versions and press "Compare A and B," under a heading
that explicitly promises to "compare exact text." Selected two versions, pressed it: nothing
happened anywhere I could find — no new panel, no diff, no scroll, no error, checked directly in
the underlying page as well as by eye. A control that names a specific, valuable capability and
appears to simply not deliver it.

### 9. "Lock draft" gives no sign it worked
**Wasted time; a doubt about safety. NEW.**
Typed a name for the current draft and pressed "Lock draft." The name field silently cleared and
the two version-pickers reset — no toast, no confirmation, nothing pointing to what had just been
created. It did work — a new named, locked snapshot appeared, but only found by scrolling to the
very bottom of a growing list of fifteen-plus saved versions and searching for my own typed words.
A person reaching for this button specifically to protect a moment of work before a risky edit gets
no reassurance that it actually did.

### 10. Enter does not commit a typed keyword; only clicking elsewhere does, with nothing pointing
at this
**Wasted time. NEW.**
Typed a real keyword into a section's Keyword field and pressed Enter, the way this kind of field
works almost everywhere else. Nothing happened — the text just sat there, unconfirmed, confirmed by
reading the field directly, twice, once with an ordinary keystroke and once by forcing the exact
same keystroke through the page's own code to rule out a tooling gap. It only became a real, saved
keyword once I clicked somewhere else entirely. A writer typing several keywords in a row, each
time expecting Enter to clear the box for the next one, would very plausibly overwrite their own
first keyword with their second before ever realizing Enter wasn't doing anything.

### 11. Quote-card linking silently does nothing if you select text in the wrong field — with zero
difference in feedback between "you did it wrong" and "the button is broken"
**Wasted time. NEW.**
Marking a phrase as a quotation offers to link it back to its source. The instructions say to
select the matching words inside the source's "Notes" field. I first tried selecting the same
words inside the small "Direct quotation" field instead — a field that holds exactly the right kind
of short, already-curated quote text, and looks like an entirely reasonable place to select from.
Clicking the link button did nothing at all: no error, no toast, no visible change. Only after
guessing to try the huge Notes box instead did it work, immediately, with a clear confirmation.
Why it matters: nothing on screen told me the first attempt had failed for a specific, fixable
reason rather than the whole feature being broken.

### 12. After successfully linking a quote to its source, the material's own status still
contradicts itself
**Small, but a claim I could not believe. NEW.**
Immediately after a link succeeded — confirmed by a success toast and a newly-enabled option
showing the linked text — the material's own status panel still read "Not linked to a section yet"
directly underneath a heading that had just changed from "UNUSED" to "USED." Two adjacent
sentences, in direct contradiction, on the same small panel.

### 13. "Versions" in the project tree is not its own page — it silently switches a different
panel's tab instead
**Wasted time; a genuine "wait, did that do anything?" moment. NEW.**
Clicking "Versions" in the project tree — which sits among a list of real pages like the shot list
and captions, every one of which opens its own screen — does not open anything of its own. It just
switches the separate Properties panel, on the other side of the screen, to a tab that already
existed there under a different name ("History"). If that panel happened to be closed, clicking
"Versions" would appear to do precisely nothing.

### 14. "Shelf" is not a shelf — confirmed a second and third time, across two sittings
**Small, but reliably misleading. Confirmed again, independently.**
The bottom-of-screen control labelled "Shelf" opens a panel whose own two tabs are "Findings" and
"Rhythm" — writing-quality checks, not anywhere to keep or store anything, which is what the word
"shelf" means everywhere else. The earlier crashed run hit this and named it directly; it happened
to me again this sitting before I'd reread that note closely enough to expect it.

### 15. One of the mechanical "double-check this" flags is actively confusing rather than helpful
**Small, a little irritating. NEW.**
The Findings panel scans the script for numbers worth double-checking and, among nine genuinely
useful flags, produced one that read: "Two nearby figures... differ: '15' and '2023' — make sure
they're consistent." Those two numbers are the day and the year of the same date ("15 April 2023")
— they were never meant to match each other in the first place. A blunt pattern-match with no
sense of what a date is, sitting right next to nine other flags that were all genuinely worth the
five seconds they cost.

### 16. Sourcing research into the studio's own research field is technically boundless and
practically unreadable — confirmed a third independent time
**Small on its own, confirmed repeatedly across all three sittings.**
The Materials "Notes" field accepted the entire 28,235-character source document without
complaint, truncation, or any limit — genuinely impressive in one sense — but the box itself is a
small, fixed height with its resize handle actively disabled, so a writer trying to actually reread
their own attached research from inside this box would find it nearly unusable. First found by the
crashed run, confirmed again by the second sitting, and the underlying document is still there,
unchanged, this sitting.

### 17. A stuck, undismissable "Undo" toast — confirmed a third independent time
**Small. Confirmed again.**
A "Moved... to Trash — Undo" confirmation that will not go away and whose own close button does
not respond to a click has now been logged independently in all three sittings of this job, on
different screens each time. Consistently reproducible, never once dismissed except by reloading
the whole page.

### 18. Turning on "read beside the script" visibly squeezes the writing column — a three-word
heading wraps across three lines
**Small, but actively uncomfortable. NEW.**
With the research pane open, the manuscript column shrinks enough that a three-word section
heading ("دم، ودم، ودم") wraps across three separate lines rather than sitting on one. Measured
directly: an 81-pixel-tall box for what should be a single line of text. The one feature meant to
help a writer work with research in view makes the actual writing harder to read while doing it.

### 19. "Read beside the script" is not something you would find without being told to keep
looking — though the eventual real path is a fair one
**Wasted real time; a corrected, fairer finding on a second pass.**
My first hunt went to the wrong place entirely (a different, similar-feeling linking panel), and I
did not find the real feature until told explicitly to keep searching. In fairness to the app: once
I thought to check the View menu — an entirely ordinary thing to try — "Read beside" was sitting
there directly, one click, no detour required. So this is two things at once: genuinely hard to
stumble onto from the writing screen itself (nothing near the manuscript points toward it), but not
actually buried once a person thinks to check the menu bar.

### 20. Hiding the two obvious side panels does not give you "just the page" — two other surfaces
stay open with no shared off switch
**Small, a little misleading. NEW.**
"Hide navigator" and "Hide properties" close the left and right panels as expected, but a research
reading pane and a bottom status strip, both open at the time, are unaffected by either — they
have to be closed separately, each by its own, differently-discoverable control. Once all four are
closed, writing itself works cleanly with no loss of function or orientation — but getting there,
and getting back, both require knowing controls that are not visible once you need them (see next).

### 21. Once a panel is hidden, there is no visible way to get it back — only the View menu
**Small. NEW.**
No button, icon, or edge-strip appears where a hidden panel used to be. The only way back is the
View menu's Show-navigator / Show-properties items — fine once you know, invisible until you do.

### 22. Renaming is ambiguous — the File menu's "Rename" doesn't always rename what you meant
**Small, caught immediately. From the second sitting; not independently retested this sitting.**
With a document open, File ▸ Rename renamed the currently-focused document, not the project a
writer might reasonably have meant. The working method turns out to be double-clicking the
project's own title in the breadcrumb — a completely different, unsignposted mechanism.

### 23. Scroll actions on side panels intermittently report the browser as frozen, though nothing
actually is
**Small, recurring nuisance. Confirmed a further time this sitting, on the Hand off screen
specifically.**
This exact symptom — a scroll or page-down action erroring out as if the page had hung, while a
screenshot taken immediately after shows everything completely fine — has now shown up in every
single sitting of this job, on different panels each time, most recently on the very long Hand off
page, which had to be navigated by asking the page directly which headings existed rather than by
reading and scrolling normally.

### 24. Packaging's "Chosen" label reads oddly before any option even has text in it
**Small. NEW.**
Before typing anything, Title's first empty option is already labelled "Chosen" while the other
two read "Choose 2" / "Choose 3" — so the screen looks like it has already selected an empty title
as the real one, before a writer has written a single word.

### 25. A helper sentence sitting inside a field's own value-shaped space reads exactly like
already-saved content
**Small, a moment of "wait, is this already filled in?" NEW.**
The Quote card's "Source" field arrives pre-filled with a full paragraph of instructional text
about what leaving it blank will do — sitting inside the field the same way real saved text would,
not set apart as a caption or a placeholder. Had to read the whole paragraph before realising it
was instructions, not data.

### 26. A shot-list table's own columns are too narrow for what they're meant to hold
**Small. NEW.**
The Shot list's Visual/Source/Notes columns are narrow enough by default to visibly clip a full
sentence of typed content — the underlying data is intact and correct (checked directly), but a
producer glancing at the table on screen would see a chopped-off sentence, defeating a table whose
whole purpose is to be scannable at a glance.

### 27. A checklist tool with no real editing power still marks the document "unsaved" the moment
you tick a box
**Small. NEW.**
Ticking self-assessment checkboxes in the Craft panel's "15-beat sheet" — a read-only measuring
tool that explicitly says "nothing here changes a word of your page" — immediately flips the
document to "Unsaved changes," the identical state a real content edit produces. A writer could
tick a few boxes thinking nothing needs saving and lose those ticks the same way any other edit
could be lost.

### 28. A scripted click into a paragraph doesn't reliably tell the side panel which section
you're now in
**Small, technique-adjacent. NEW; not fully separable from tooling.**
Programmatically placing the cursor in a different section's text did not update the Inspector's
section display; only a genuine, physical-style click did. Noted honestly as possibly a limit of
the automation rather than the app, but the app's own section-tracking clearly depends on a
specific kind of interaction signal, which is itself worth knowing.

### 29. The empty project / "Add document" dead end, and the two menu items that look identical
but behave oppositely
**Stopped work at the time; from the crashed first run; not retested this sitting (no new project
was created).** A brand-new project's own "Open" produces a message and nothing else, offers no
way in from itself; "File ▸ Add document," which carries a submenu arrow exactly like its working
neighbour "New project," opens nothing at all when clicked, four separate tries, no dialog, no
document, no message.

### 30. The default "New project" button on the home screen silently builds an incomplete project
**Stopped work at the time; from the crashed first run; not retested this sitting**, since this
run reused an existing, correctly-built project throughout rather than creating a new one. The
earlier finding stands as recorded: the prominent home-screen button skips Brief, Packaging and
Deliverables entirely with no warning, and the only correct path is a submenu buried in the File
menu that nothing on the home screen points toward.

### 31. The banner across the writing page pointed to a Brief and a Packaging that did not exist
**Stopped work at the time; from the crashed first run; not retested — this run's project always
had a real Brief and Packaging, since it never went through the broken creation path above.**

### 32. The "move to another project" picker could not be scrolled, searched, or typed into
**Stopped work at the time (roughly twenty minutes lost); from the crashed first run; not
retested this sitting** — no document needed moving between projects this run.

### 33. Deleting things asks no confirmation
**Small, a safety concern. From the crashed first run; not retested this sitting** — nothing was
deleted from the app this run beyond an accidental duplicate document in the second sitting, whose
own deletion likewise asked no confirmation.

### 34. An empty project left behind after its only document is removed; no direct way to delete a
project until it's already empty
**Small. From the crashed first run; not retested this sitting.**

### 35. Clicking a document's own name in the tree does nothing
**Small. From the crashed first run; not retested this sitting.**

### 36. No keyboard path through the menus; two visually identical submenu arrows behave
differently depending on which menu item they're attached to
**Small/structural. From the crashed first run; not retested this sitting.**

### 37. Search does not find a project by its own name
**Wasted time when it happened. From the crashed first run; not retested this sitting** — this run
always navigated directly via the library list, never needed search.

### 38. Advertised keyboard shortcuts that don't fire (⌘S, ⌘J)
**Wasted time when it happened. From the crashed first run.** This sitting confirmed the
underlying pattern independently in a new form: Enter does not reliably do what it's supposed to
do in at least two different fields (paragraph split, keyword commit — findings #4 and #10 above),
which is the same family of problem — a key that is supposed to do something specific, silently
not doing it.

### 39. Half the library is full of identically-named projects, and the default document name is
just its own type, over and over
**Small. From the crashed first run; not retested this sitting** — this run's library contained
exactly one project throughout.

### 40. New sections default to "Untitled section"; a section's heading and its role label start
out reading as the same word, hiding that the heading is actually yours to rename
**Small. From the crashed first run; not retested this sitting** — no new bare sections were added
this run; all 8 existing sections already carried real, renamed Arabic headings.

### 41. Every document row carries five hover controls at once, and none of the tree's rows or menu
items carry a real accessible name
**Small; the second point invisible to most people but real. From the crashed first run; not
retested this sitting.**

### 42. Four starter beats is thin for a video actually called "Long video"
**Small. From the crashed first run.** Not applicable to this run's own project, which already had
8 full sections; still true of what a fresh Long-video project starts with, unconfirmed this
sitting since none was created.

### 43. A stray Materials-panel discrepancy: word counts not reconciling after a large delete; the
library list not reordering after a rename
**Small, both unconfirmed either way this sitting.** From the crashed first run, never independently
retested since neither situation arose this run.

### 44. Zoom-to-a-region is not supported by the driving tool
**Tooling limitation, not a product finding, noted once for the record.** Confirmed again this
sitting: a request to magnify one corner of the screen returned the full screenshot instead, same
as the earlier sittings found.

---

## Additional findings, recovered from the second sitting's own fuller private notes

The second sitting's report named 9 findings; its own working notes, recovered separately, held
68. Most describe the same handful of underlying problems already listed above, from different
angles. The ones below add genuinely new information not already captured; duplicates of what's
already listed are folded in above rather than repeated. Worst first, within this block.

### 45. A deliberate File ▸ Save appeared to hold, then the document came back with an OLDER
word count than what had just been saved
**Stopped work; a direct contradiction of what "Saved" is supposed to mean.** After saving an
expansion at 1,277 words, returning to the document later showed 1,218 words — the count from
BEFORE that edit — alongside a banner saying unsaved changes had been backed up separately. A
save that visibly succeeded at the time did not hold. This is a sharper version of the accidental-
duplicate story elsewhere in this list: the same stretch of confusion also left the ORIGINAL
document holding the stale, lower count while an accidental copy held the newer one, so a writer
checking either document alone could easily have trusted the wrong one.

### 46. File ▸ Save landed on "Duplicate" instead, because an unsaved-changes banner had pushed
the whole menu down by exactly one row
**Stopped work.** Clicking the File menu's Save item at a position that had worked correctly many
times before landed one row off, on "Duplicate," the moment a banner above it added extra height
to the page. A full second copy of the script was created silently, with no prompt, no confirmation
— and "Duplicate" sits immediately next to "Save" in the menu, the two most different actions
available (keep what exists vs. make another one) positioned as if they were interchangeable
neighbours.

### 47. No runtime or target-length field was ever found, despite the job explicitly needing one
**Wasted real time; possibly a genuine gap.** A search through the Brief (confirmed only four
fields exist, by tabbing through all of them), then Packaging, then a guess that word count alone
might stand in for it, never turned up anywhere to set or see a target runtime for the finished
video. This sitting did not independently re-search for this field either — worth a dedicated,
deliberate check by someone who knows the app, since a "10-12 minute video" job with no visible way
to record that target is a real gap if the field genuinely doesn't exist anywhere.

### 48. There is no "Chapter" role for an ordinary content section — confirmed independently, a
second time, by a different sitting
**Small, but a real structural gap, confirmed twice.** The Role dropdown offers exactly five
options: No role, Hook, Context, Payoff beat, Sponsor read, CTA — checked directly, in full, this
sitting. A long-form video's own middle chapters have no correct role to select; "No role" is the
only accurate choice for them, not an oversight by whoever left it unset. The second sitting hit
the same wall from the writing side (four analysis chapters, all stuck on "No role"); this sitting
confirmed the cause directly by reading the actual list of options.

### 49. Clicking a document's row in the project tree does not switch which document is open —
confirmed independently, a second time
**Stopped work when it happened.** After the accidental duplicate above, clicking the ORIGINAL
document's row in the tree to switch back to it only changed which row looked selected — the
duplicate stayed on screen. This matches, independently, what the very first crashed run also
found about clicking sections in the tree not moving the page to them: the tree's rows and the
main content area are not reliably connected to each other.

### 50. Two visually identical "Open" buttons on the same project card, and neither responded
**Stopped work at the time.** A project card offers a whole-project "Open" and a separate,
document-level "Open Script" control, discoverable only by inspecting the page directly — nothing
on screen distinguishes when to use which — and, in that sitting, neither worked by an ordinary
click.

### 51. Sources, Takes, and Promises — a real mechanism for linking writing back to research —
were invisible for over an hour because the browser window was the default size
**Wasted real time; a genuine feature-discovery failure.** These three Inspector panels, which
this run eventually used for real (see the main findings above), simply do not render at the
default window height — they only appeared once the second sitting made the window taller for an
unrelated reason. A feature that only appears on a tall enough screen, with nothing indicating more
exists below the fold, will not be found by most people at a normal window size.

### 52. A ghost, unremovable "Write..." placeholder line appeared in the middle of finished,
two-paragraph writing
**Wasted time; unsettling to look at.** Typing a two-paragraph section in one go left what looked
exactly like a third, empty, unwritten paragraph sitting between the two real ones. Backspace at
either boundary did nothing, and the word count never reflected it — strongly suggesting it was a
rendering artifact rather than real stored content, but there was no way to confirm that from
inside the app itself, and no way to make it go away.

### 53. Renaming a heading is only safe by triple-click — discovered by accident, after
"select all" had already overwritten the document title
**Small, but the discovery cost was a real scare (see finding #5 above).** Nothing in the app
states that triple-click is the safe way to select a heading for renaming; it was only found by
first breaking something the unsafe way.

### 54. "Chosen," "Choose 2," "Choose 3" reads confusingly enough that a title was typed into the
wrong box more than once
**Small, confirmed independently in spirit by this sitting's own separate Packaging finding
above about the same label pattern.** One label names a status, the other two name positions — not
a consistent pattern, and it cost a misplaced title at least twice in the second sitting alone.

### 55. Cmd+S silently does nothing while typing focus is still inside a text field
**Small, but a widely-trusted habit.** Pressing the save shortcut immediately after finishing a
thought in the Materials "Rights" box did nothing — the status bar kept reading "Unsaved changes"
until focus was deliberately moved elsewhere first and the menu used instead.

### 56. A newly added section routinely lands pinned to the very bottom edge of the window,
body out of view, with Page Down already exhausted
**Small, recurring friction.** Happened on nearly every section added during the second sitting;
the only fix found was making the browser window taller specifically to escape it.

### 57. Nothing visibly marks where the cursor is inside an empty section
**Small, but it drove real, costly over-caution.** No blinking cursor, no visual change at all —
just a "Write..." placeholder that looks the same whether focused or not. After the vanished-
paragraph incident (finding #4), this forced a check-the-real-cursor-position-before-every-
keystroke routine that no ordinary writer could sustain.

### 58. The File menu can stay open after choosing an item and swallow the very next keypress
**Small.** Happened at least twice: an item was clicked, the menu appeared to close, and the next
action (a Page Down) did nothing because the menu was, in fact, still open and intercepting input.

### 59. After a rename, the project name field kept its edit outline in red, and the tree still
showed the OLD name for a moment, with nothing confirming the rename had actually gone to the
project and not somewhere else
**Small, a moment of real doubt.** A red-outlined field reads as an error to most people; it
was actually just the field's normal focus styling for that state — worth knowing, since red is
a strong, near-universal "something is wrong" signal to reuse for "you're still typing."

### 60. Several smaller layout complaints from the second sitting's own first look at the research
Notes box and Packaging screen, worth keeping on record even though under time pressure this
sitting could not re-check each one individually
Long Arabic titles clipped inside the Materials title field; the top breadcrumb briefly read as if
"Long video" were part of the project's own title rather than a separate type badge; a role label
(e.g. "Hook") sits jammed directly against its Arabic heading with no visible gap between the two
directions of text; long Arabic section names are truncated in the left tree, forcing writers to
recognise sections by their tail end rather than their start.

---

## A note on screenshots

No tool available across any of the three sittings of this job could persist a Browser-pane
screenshot to disk as an actual file. Every screenshot rendered and was inspected live, in the
moment, and several findings above are backed by exact numbers read directly from the page (pixel
sizes, computed styles, character counts) rather than by a picture, specifically because a picture
could not be saved. This is a limitation of how this run was driven, not a defect in Katib Studio,
and it is stated once here rather than repeated at every finding. Any screenshot filename that may
appear anywhere in this job's older working notes does not correspond to a real file — none exist.

## What is in the package

`docs/studio/reference/production-run-2026-08-18/` contains exactly **one file**:
`script-shot-list.csv` — the literal file Katib Studio generated when its own "Download CSV"
button on the Shot list screen was pressed, byte for byte, with the real Arabic content intact.

That is the only file in the folder because it is the only thing this run could get the studio to
actually hand over onto disk. Everything else — the finished script, Packaging, three marked
Shorts, every Deliverable's real content, and the newsletter, thread and article — is real, and is
saved, and can be opened and read inside Katib Studio right now. None of it could be independently
exported: the studio's one whole-package export ("Hand off ▸ Make the folder") claimed success and
delivered nothing (finding #1), and a second, smaller export attempted afterward failed the same
way. Earlier in this sitting, several files were written into this folder that summarised or
retyped what was on screen in my own words; those were removed on instruction, because the folder
is meant to hold the studio's own output, not a description of it, and a folder holding my own
prose dressed as the studio's work would be a worse and more misleading result than an honest,
mostly-empty folder with this note attached.

## What I did not get to

- A genuinely working, verified copy of the finished script, Packaging, Deliverables, or the three
  derived documents on disk — see above; this is the run's central unfinished business, through no
  lack of trying.
- Several findings carried over from the two earlier sittings (numbered 22, 29 through 43 above)
  were not independently retested this sitting, because doing so would have meant repeating an
  action already known to be destructive or time-consuming (creating a broken project on purpose,
  deleting things to check for a missing confirmation dialog, and so on) without new information
  to gain. They are carried forward as-is, clearly marked as not retested, so their absence from
  fresh verification is not mistaken for them being fixed.
- A full manual read-through of Editor handoff's exact combined text, Captions' full 149-line
  output, and both Newsletter's and Thread's exact final character counts were not individually
  transcribed into the package for the same reason described above — they exist and are correct
  inside the app, confirmed on screen, but this report does not claim to have exported them.
