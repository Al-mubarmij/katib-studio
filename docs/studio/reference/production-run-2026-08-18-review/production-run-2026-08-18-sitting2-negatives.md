# Everything the second sitting noticed and did not report

This file is the full harvest of negative observations from the second production-run agent's private
notes. That agent put nine findings in its report; its own running thoughts contain far more. Below
are **68 findings** — every point at which it hesitated, guessed, clicked the wrong thing, could not
find something, doubted its work was safe, or thought something looked wrong. Nothing good is
recorded here; that is deliberate. The serious ones come first, then the long tail of small ones,
which is the point of this document, not an appendix. Every entry names the digest entry numbers it
came from. Where the agent's own meaning is uncertain, that is said in the line itself.

---

## The serious ones

### 1. Locked out of its own project — no click would open it again
**Trying to do:** get back into the project after accidentally landing on the library home screen.
**Expected:** click the project's "Open" button and be back in the script.
**Happened:** nothing. It tried the project "Open" button, clicking the document card, double-clicking
the card, and the separate per-document "Open Script" control. Every one did nothing at all — no
movement, no error, no flicker of feedback. It reloaded the whole page and tried all of them again
from scratch. Still nothing. The only thing that worked was reaching past the buttons and triggering
them from inside the page's own code — something no writer can do.
**Why it matters:** the writer is shut out of finished work with no way back and no explanation.
**Hurt:** stopped me working. **Entries:** 886–953.

### 2. The crash-recovery "Restore" button also did nothing
**Trying to do:** press "Restore" on the banner offering to bring back unsaved changes.
**Expected:** the banner closes and the recovered words come back.
**Happened:** clicked it twice, two different ways. The banner stayed, the word count did not move.
Only forcing it from inside the page worked.
**Why it matters:** this is the one button whose entire job is rescuing lost work. A dead rescue
button is worse than no rescue button.
**Hurt:** stopped me working. **Entries:** 956–969.

### 3. The "← Library" button did not respond either
**Trying to do:** go back to the library to delete a stray duplicate document.
**Expected:** go back.
**Happened:** the click did nothing; again only forcing it from inside the page worked. So the dead-
button problem is not one button, it is at least three.
**Hurt:** stopped me working. **Entries:** 1032–1038.

### 4. A typed passage was swallowed into the section heading and two paragraphs vanished
**Trying to do:** type a three-paragraph body under the heading "الفصل الثالث: حين يصبح الذهب أهم من الناس".
**Expected:** three paragraphs under an unchanged heading.
**Happened:** the heading and the first sentence of the body fused into one enormous heading with no
space and no break between them ("...أهم من الناسفشل الدستور..."). The second and third paragraphs
were not misplaced — they were nowhere in the document at all. Gone. The word count still read zero.
The agent only caught it because it checks after every typed block.
**Why it matters:** writing disappeared silently. A writer who typed and looked away would never know.
**Hurt:** stopped me working. **Entries:** 612–638.

### 5. "Select all" while renaming a heading overwrote the document's title instead
**Trying to do:** rename the "Hook" section — double-clicked the word, pressed select-all out of
habit, typed the new Arabic heading.
**Expected:** the word "Hook" is replaced.
**Happened:** the selection jumped up a level. The typed text replaced the **document title** at the
very top of the page, while the "Hook" heading below stayed untouched. At the same moment the right-
hand panel jumped to showing a completely different section ("CTA"). The agent then spent a long
stretch of thinking trying to work out what had actually been selected and whether anything else had
been destroyed — it could not fully explain it even afterwards.
**Why it matters:** the most ordinary keyboard habit in any writing tool silently retitles the document.
**Hurt:** stopped me working. **Entries:** 387–404.

### 6. File ▸ Save created a duplicate document instead of saving
**Trying to do:** save, from the File menu, the way it had saved a dozen times already.
**Expected:** "Saved" in the status bar.
**Happened:** a second document appeared, "Script (copy)". The agent believes an unsaved-changes
banner had pushed the whole page downwards, so the menu had moved and the click landed on
"Duplicate" instead of "Save" — the two sit next to each other in the menu.
**Why it matters:** the writer ends up with two documents of the same name and no idea which one
holds their work; a save is the moment you least expect to create something new.
**Hurt:** stopped me working. **Entries:** 979–1046, 1022–1023.

### 7. Work that had been saved came back older than it was saved
**Trying to do:** return to the script after saving Chapter 2's expansion with File ▸ Save.
**Expected:** 1,277 words, the count it had just saved.
**Happened:** 1,218 words — the state from before that edit — and a banner saying there were unsaved
changes backed up. So an explicit, deliberate save had not held. Later the original document still
showed the old count while the accidental copy held the new one.
**Why it matters:** if pressing Save does not reliably mean saved, nothing else about the tool can be
trusted.
**Hurt:** stopped me working. **Entries:** 886, 954, 1007.

### 8. Clicking a document in the navigator does not open it
**Trying to do:** switch from "Script (copy)" back to the original "Script".
**Expected:** clicking the document's row switches to it.
**Happened:** the row highlighted, and nothing else. Clicking it precisely, by name, still left the
other document on screen. There was no visible control anywhere for "open this document instead".
The agent had to force it from inside the page.
**Why it matters:** a project is allowed to hold several documents but offers no plain way to move
between them.
**Hurt:** stopped me working. **Entries:** 984–1004.

---

## The ones that cost real time

### 9. Scrolling froze the app for thirty seconds, four separate times
**Trying to do:** scroll down inside the research panel; later, the left tree; later, the main page.
**Expected:** it scrolls.
**Happened:** a thirty-second hang with a message that the pane was stuck. A picture taken immediately
afterwards showed the page perfectly fine, unchanged. It happened again, and again, and again — four
times in different parts of the app. The agent's own words: it "reads as 'the app crashed,' even when
it recovers — that is a trust problem, not just a delay."
**Why it matters:** the writer stops trusting the tool long before they stop using it.
**Hurt:** wasted my time. **Entries:** 213–218, 279–284, 343–348.

### 10. The research notes box is a tiny fixed slot that cannot be made bigger
**Trying to do:** put a full research document (about 28,000 characters) into the Notes field of a
research item.
**Expected:** a box that can grow, or at least be dragged taller.
**Happened:** the box is locked at a fixed small height, and the drag-to-resize corner that every
text box normally has is switched off. The content needed roughly ninety-four times the visible
height. You read a whole research document through a slot.
**Why it matters:** research is the thing a scriptwriter reads most and it is given the smallest window
in the app.
**Hurt:** wasted my time. **Entries:** 194–200.

### 11. Clicking a section in the left tree selects it but does not take you to it
**Trying to do:** jump to a section by clicking its name in the navigator.
**Expected:** the page scrolls there.
**Happened:** the right-hand panel changed to that section, but the page stayed exactly where it was,
showing something else entirely. The agent hit this at least three times and each time had to hunt
for the section by pressing Page Down repeatedly.
**Why it matters:** the navigator is the main way around a long script and it does not navigate.
**Hurt:** wasted my time. **Entries:** 470, 812, 1082.

### 12. The rows in the left tree move under your finger
**Trying to do:** click a specific chapter in the navigator.
**Expected:** click the row you can see.
**Happened:** repeatedly landed on the wrong thing, because the tree had reflowed since the last look
— once it hit "Context" instead of Chapter 1, once "Shorts to cut" instead of Chapter 3, once it
opened the Packaging page instead of Chapter 3, and once, worst of all, it hit "← Library" and got
thrown out of the project entirely. Row positions shift whenever a count changes or the tree scrolls.
**Why it matters:** you cannot build any muscle memory; every click is a fresh gamble.
**Hurt:** wasted my time. **Entries:** 807, 886, 1073, 1093.

### 13. The arrow keys will not carry you from a heading into the body
**Trying to do:** type a heading, then move down into the text under it.
**Expected:** pressing End then Down moves into the body, as it had once seemed to.
**Happened:** the cursor stayed stuck inside the heading. Pressing Down again did nothing. The agent
concluded the one time it appeared to work was a coincidence, and abandoned the method — but not
before it had caused the vanished-paragraphs disaster in finding 4.
**Hurt:** wasted my time. **Entries:** 573–586, 695, 699–703.

### 14. Tab means something different in the writing area than everywhere else
**Trying to do:** press Tab from a section heading to reach its body, exactly as Tab had worked in the
Brief and the research panel.
**Expected:** move to the next field.
**Happened:** focus flew all the way back to the top of the document, to the first section, and the
right-hand panel jumped back with it.
**Why it matters:** the same key does two unrelated things in two parts of the same app.
**Hurt:** wasted my time. **Entries:** 515–518.

### 15. A newly added section appears at the very bottom edge, where you cannot reach it
**Trying to do:** write into a section it had just created.
**Expected:** the new section is brought into view.
**Happened:** the heading sat pinned to the bottom edge with its body below the fold, and Page Down
did nothing more because the page was already at its end. This happened on nearly every new section.
The agent eventually made the browser window taller purely to escape it.
**Hurt:** wasted my time. **Entries:** 502, 570–576, 675–680, 698–704.

### 16. You cannot see where your cursor is in an empty section
**Trying to do:** confirm it was about to type into the body and not the heading.
**Expected:** a blinking cursor, or the "Write…" prompt.
**Happened:** nothing visible at all, and the word count still read zero. After the lost-paragraphs
episode the agent stopped trusting its eyes entirely and checked the cursor's real position from
inside the page before every single typed block — a step no writer could take.
**Hurt:** wasted my time. **Entries:** 487, 647–653.

### 17. A ghost "Write…" line stuck itself in the middle of finished writing
**Trying to do:** type a two-paragraph section.
**Expected:** two paragraphs with normal spacing.
**Happened:** an empty-looking "Write…" prompt appeared **between** them, exactly as if an unwritten
paragraph were sitting inside finished text. Clicking it and pressing backspace did nothing.
Clicking at the start of the next paragraph and pressing backspace did nothing. The word count never
changed. The agent could not tell whether it was real content or a drawing mistake, and said so.
**Why it matters:** the writer sees a hole in their own finished section and cannot close it.
**Hurt:** wasted my time. **Entries:** 427–455.

### 18. Cmd+S does nothing while you are typing in a field
**Trying to do:** save with the keyboard while the cursor was in the research "Rights" box.
**Expected:** it saves — the shortcut is printed next to Save in the menu.
**Happened:** the status bar still said "Unsaved changes". The agent had to click into empty space
first and then use the menu.
**Why it matters:** the shortcut fails exactly when you have just finished typing, which is when
everybody presses it.
**Hurt:** wasted my time. **Entries:** 245–257.

### 19. No way to get the left tree back to the top
**Trying to do:** scroll the navigator back up to reach "Brief".
**Expected:** scroll up.
**Happened:** scrolling timed out. Collapsing and re-expanding the "Project" header did not reset the
position. It eventually got there by clicking a row and pressing the Home key — found by trial and
error, not by anything the app showed.
**Hurt:** wasted my time. **Entries:** 278–297.

### 20. A confirmation message got stuck on screen and its close button did nothing
**Trying to do:** dismiss the "Moved 'Script (copy)' to Trash — Undo ✕" message.
**Expected:** it fades, or the ✕ closes it.
**Happened:** it stayed pinned to the bottom of the screen through many later actions, across a
different page of the app, never fading. Clicking its own ✕ did nothing. The agent worked around it
and suspected it was interfering with clicks nearby.
**Hurt:** wasted my time. **Entries:** 1082, 1110–1114.

### 21. File ▸ Rename renamed the wrong thing without warning
**Trying to do:** rename the project.
**Expected:** a box asking for a new project name.
**Happened:** it renamed the document ("Script") instead. The agent caught it before committing,
pressed Escape, and eventually renamed the project by double-clicking its name in the top bar. Its
own note: the menu item is ambiguous about what it renames — the project, the open document, or
whatever happens to have focus.
**Hurt:** wasted my time. **Entries:** 86.

### 22. On the Packaging page, typed text landed in the wrong boxes
**Trying to do:** fill the "Chosen" title box and two alternatives.
**Expected:** the text goes where it clicked.
**Happened:** the first title went into box three instead of the first. Later a click on "Chosen"
focused box three again, about the height of two rows away from where it had aimed. The agent
suspected the picture it was seeing and the real page were at different scales — it flagged this
itself as possibly its own tooling rather than the app, so treat it with that caveat — but it also
noted the page layout shifting after each action.
**Hurt:** wasted my time. **Entries:** 1095–1137.

### 23. Select-all on the Packaging page grabbed the page's own helper text
**Trying to do:** replace the contents of a title box.
**Expected:** select the box's text.
**Happened:** it selected the small grey explanation caption sitting under the "Thumbnail text"
label — meaning the click had never actually put focus in the box, although it looked as if it had.
The agent's response was to slow right down: click once, wait for a focus outline, never use
select-all again in this app.
**Hurt:** wasted my time. **Entries:** 1116–1124.

### 24. The File menu stays open after you use it and eats the next keypress
**Trying to do:** save, then scroll down the page.
**Expected:** the menu closes when the item is chosen.
**Happened:** the page would not scroll; the menu was still open and swallowing the key. It had to
click into empty space to close it. Happened at least twice.
**Hurt:** wasted my time. **Entries:** 767, 845.

### 25. Two different "Open" buttons on the same library card
**Trying to do:** get back into the project.
**Expected:** one clear way in.
**Happened:** there is an "Open" for the project and a separate "Open Script" for the document inside
it, and the agent could not tell which one was the right one; it tried both, neither worked, and it
had to look at the page's underlying structure to even discover the second existed.
**Hurt:** wasted my time. **Entries:** 908–911, 921.

### 26. Many buttons and menu items have no name at all
**Trying to do:** find "Save" in the File menu without guessing at pixels.
**Expected:** the menu items to be named.
**Happened:** all eighteen File menu items came back completely unnamed — anonymous buttons. Six
buttons on the home screen are likewise nameless. The agent had to list the menu's text from inside
the page to find "Save".
**Why it matters:** anyone using a screen reader cannot use these menus at all.
**Hurt:** wasted my time. **Entries:** 908, 943, 1017–1022.

### 27. "Duplicate" sits directly beside "Save" in the File menu
**Trying to do:** save.
**Expected:** the item next to Save to be harmless.
**Happened:** one row's slip made a whole second copy of the document. The two most different actions
in the menu — keep what I have, make another one — are neighbours.
**Hurt:** wasted my time. **Entries:** 1022, 1023, 979.

### 28. A banner pushes the entire page down, moving the menus with it
**Trying to do:** click a menu item at the position it was a moment ago.
**Expected:** menus stay where menus are.
**Happened:** the unsaved-changes banner appearing shifted everything down, and the click landed one
item off. This is the agent's own explanation for the accidental duplicate.
**Hurt:** wasted my time. **Entries:** 1023.

### 29. The document count disagreed with what was actually there
**Trying to do:** confirm the stray duplicate had gone.
**Expected:** the count and the tree agree.
**Happened:** the count appeared to say one document while the tree still listed two. The agent had
to check the list itself to find the copy was still there.
**Hurt:** wasted my time. **Entries:** 1028–1031.

### 30. Two documents with the same name and different contents, side by side
**Trying to do:** work out which document held the real work.
**Expected:** to be able to tell them apart.
**Happened:** "Script" and "Script (copy)" sat next to each other, one holding 1,218 words and the
other 1,277, with nothing on screen to say which was newer or which one was open. The agent had to
open each in turn and compare word counts.
**Hurt:** wasted my time. **Entries:** 1007, 1030, 1041.

### 31. Clicking the project's own row in the tree collapsed the whole tree
**Trying to do:** select the project so it could rename it.
**Expected:** select it.
**Happened:** the tree folded shut and it had to reopen it.
**Hurt:** wasted my time. **Entries:** 93–95.

### 32. After renaming the project, nothing said whether it had worked
**Trying to do:** confirm the new Arabic project name had been accepted.
**Expected:** the name updates everywhere.
**Happened:** the box still looked editable, outlined in **red**, and the left tree still showed the
old name "Long video". The agent read a red outline as an error, clicked elsewhere to force it to
commit, then still had to inspect the page's structure to be certain the rename had gone to the
project and not to something else.
**Hurt:** wasted my time. **Entries:** 113–124.

### 33. Three whole panels are invisible unless your window is tall enough
**Trying to do:** link written sections back to the research.
**Expected:** to see everything the section panel offers.
**Happened:** "Sources", "Takes" and "Promises" simply were not there until the agent enlarged the
browser window. It had worked for over an hour without knowing they existed.
**Why it matters:** features that only appear on big screens will never be found by most people.
**Hurt:** wasted my time. **Entries:** 704–708, 724.

### 34. A click just below a heading landed on the status bar
**Trying to do:** click into the body under a heading.
**Expected:** the writing area.
**Happened:** it hit the bar at the very bottom reading "Reading ≈ 3 min · Speaking ≈ 5 min". The
writing area ends higher than it looks.
**Hurt:** wasted my time. **Entries:** 682–685.

### 35. The page reflows as you type, so your next click misses
**Trying to do:** click the "Context" heading straight after filling the section above it.
**Expected:** the heading is where it was.
**Happened:** it landed in the middle of the previous section's second paragraph, because adding text
had pushed everything down. The agent gave up chasing the right spot rather than lose more time.
**Hurt:** wasted my time. **Entries:** 454.

---

## Things that looked wrong

### 36. Arabic in the research notes box looked mixed up and reversed
**Trying to do:** check the pasted Arabic research had gone in cleanly.
**Expected:** clean right-to-left Arabic.
**Happened:** the agent's first impression, in its own words, was that the alignment was "off" and
the text looked "mixed or reversed rather than properly right-to-left". It investigated and found the
direction setting was technically correct, and concluded the odd look came from Arabic wrapping
inside a very narrow box. The setting being right does not change the fact that it read as wrong.
**Hurt:** looked wrong. **Entries:** 194–197.

### 37. The research item's title box is too narrow for an Arabic title
**Trying to do:** name the research document.
**Expected:** to see the title it had just typed.
**Happened:** the Arabic title was cut off inside the small box.
**Hurt:** looked wrong. **Entries:** 150.

### 38. The top bar shows the Arabic title with "Long video" hanging off it
**Trying to do:** confirm the project rename.
**Expected:** a clean title.
**Happened:** the bar read "حتمية الحرب" followed by "Long video", which the agent described as odd
and mismatched — it could not tell whether the project name and the document name had got mixed up,
and had to check the underlying page to find "Long video" was just a type label.
**Hurt:** looked wrong. **Entries:** 118–124.

### 39. Heading and body ran together into one giant heading block
**Trying to do:** look at the finished Chapter 3.
**Expected:** a heading and paragraphs.
**Happened:** the whole thing rendered as one enormous heading, title and prose jammed together with
no space at all between "الناس" and "فشل".
**Hurt:** looked wrong. **Entries:** 618–621.

### 40. A heading sliced off by the bottom edge
**Trying to do:** see the section it had just made.
**Expected:** the section fully visible.
**Happened:** the heading was cut off at the bottom of the window with its body entirely out of sight
below.
**Hurt:** looked wrong. **Entries:** 698.

### 41. Long Arabic section names are chopped in the left tree
**Trying to do:** find a chapter by name in the navigator.
**Expected:** to read the name.
**Happened:** names came back truncated, e.g. showing only "...ات لحرب واحدة" of a longer title, so
the agent had to match them by their tail end.
**Hurt:** looked wrong. **Entries:** 462, 518.

### 42. The role label is jammed straight against the Arabic heading with no gap
**Trying to do:** read the heading rows.
**Expected:** a label and a title, separated.
**Happened:** they run together as one string — "Hookدم، ودم، ودم", "Contextلكل حرب حكاية..." — an
English role word butted directly against right-to-left Arabic with nothing between them.
**Hurt:** looked wrong. **Entries:** 497, 504, 614.

### 43. The lens names run into each other with no separators
**Trying to do:** read what the page said.
**Expected:** separate labels.
**Happened:** the page's own text came back as one run-on string:
"FocusSkimShortsCoverageTeleprompterScriptHookContextPayoff beatCTAAdd section". Whether this shows
on screen or only in the underlying text is not certain from the notes, but nothing separates them.
**Hurt:** looked wrong. **Entries:** 355.

---

## The long tail of small things

### 44. Expected somewhere to set the video's target length; never found one
It hunted for a runtime or target-length field, tabbed through the whole Brief to prove there were
only four fields, then guessed it must live in Packaging, then guessed it might be worked out from
the word count. It never found out. **Small.** Entries: 335–340, 362.

### 45. There is no "Chapter" among the section roles
The role list offers only Hook, Context, Payoff beat, Sponsor read and CTA. A script with four
analysis chapters had to leave all four set to "No role". **Small.** Entries: 362.

### 46. The Brief's fourth field only turned up by pressing Tab
It filled three fields, then found "The angle" only because Tab took it there. **Small.** Entries:
303, 328.

### 47. Tab in the Brief loops back to the first field with no signal
Pressing Tab past the last field silently wrapped round to "Who it's for", which is how the agent
worked out there was nothing more — by the absence of anything, not by anything shown. **Small.**
Entries: 340.

### 48. The Brief seems to sit on top of the script page rather than being its own page
When the agent read what the page said while the Brief was open, it got the script back instead, and
described the Brief as overlaying the manuscript. It found this confusing and could not tell what it
was actually looking at. **Small.** Entries: 356–362.

### 49. It was not obvious what "Direct quotation" is for
The agent had to reason it out — that it is for the source's exact words rather than a paraphrase —
rather than being told. **Small.** Entries: 206.

### 50. Each research item offers "Open" and "Read beside the script"; it wanted neither
Two buttons sit on the source line and the agent never once used either across the whole run.
**Small.** Entries: 142–143.

### 51. When you add a research item, its top fields are off-screen
The new entry appeared with its Title and Source above the visible area, so the agent had to scroll
up inside the panel to reach the beginning of the form it had just created. **Small.** Entries: 140.

### 52. Adding an empty research item immediately marks the project unsaved
Nothing had been typed yet and the status bar already said there were unsaved changes. **Small.**
Entries: 140.

### 53. The library was empty when the notes said it would not be
The agent expected leftover projects from the earlier run and found none, and could not tell whether
work simply does not carry across browser sessions or whether something had been lost. It proceeded
uneasily. **Small.** Entries: 41.

### 54. Greyed-out Save with no explanation
Save was greyed out and the agent had to guess why ("likely since there's nothing unsaved"). The only
way to know whether there is anything to save is to open the menu and look at whether an item is grey.
**Small.** Entries: 81, 252.

### 55. "Chosen", "Choose 2", "Choose 3" are confusing labels
The agent misread which box was which more than once, said so plainly ("I misread it earlier"), and
put its title in the wrong one. One label is a status, the other two are numbers. **Small.**
Entries: 1109, 1124, 1129.

### 56. Never found the tags or chapter fields it was told to fill
It reached Packaging and expected tags and chapter markers further down the page, but never confirmed
they exist. **Small.** Entries: 1143.

### 57. The library screen showed an out-of-date word count
Back on the home screen, the project card showed 1,218 words when the work stood at 1,277. **Small.**
Entries: 886.

### 58. It repeatedly suspected the right-hand panel was showing stale information
Twice it wondered aloud whether the panel was out of date or was describing a different section from
the one on screen. **Small.** Entries: 612, 1082.

### 59. The right-hand panel jumped to the last section on its own
After the select-all accident the panel switched to showing "CTA", a section nowhere near where the
agent was working, with no explanation. **Small.** Entries: 387.

### 60. Renaming a heading is only safe by triple-click, discovered by accident
Double-click plus select-all destroys the document title (finding 5). Triple-click works. Nothing in
the app says so; the agent found it by breaking something first. **Small.** Entries: 393, 406–416.

### 61. It had to invent a check-before-every-keystroke routine
After the lost paragraphs it verified the cursor's true position from inside the page before every
single block of typing. Slower, and impossible for a real writer. **Small.** Entries: 648–653, 724.

### 62. Keyboard Tab-hopping became a substitute for scrolling
Because scrolling in the research panel froze, the agent moved between fields by pressing Tab and
letting the panel drag itself along. A workaround, not a feature. **Small.** Entries: 220–227.

### 63. It had to enlarge the window just to keep working
It made the browser taller purely so headings would stop sitting on the bottom edge. **Small.**
Entries: 704–708.

### 64. Nothing to diagnose with when the buttons died
No errors appeared anywhere, and the web address never changed, so there was nothing to look at and
nothing to check — the app simply did not respond. **Small.** Entries: 915–919.

### 65. Reloading the page did not fix the dead buttons
The agent's first instinct — reload and try again — changed nothing, which ruled out its hope that
this was a passing glitch. **Small.** Entries: 927–936.

### 66. The File menu is eighteen items long with several near-identical names
It contains "New", "New project", "Add document" and "New from Script"; and separately "Save", "Save
a Project Copy (.ktb)…" and "Add a Project Copy (.ktb)…". The agent had to print the whole list out
to find plain "Save" inside it. **Small.** Entries: 1022.

### 67. Time lost to the lockout cost the script its target length
Having burned a long stretch on the lockout and the duplicate, the agent decided the script was
"close enough" at 1,277 words against a 1,500-word target and moved on rather than finish it. The
app's problems changed the work that got done. **Small.** Entries: 1046, 1093.

### 68. The job brief's own numbers were wrong
Not the app: the brief said the research was roughly 6,000 words; the file measures about 4,300. The
agent flagged the mismatch and used its own count. **Small.** Entries: 16, 32, 82.

---

## What it wanted to look at and never reached

The run was stopped partway through Packaging. These were all on its list and were never opened,
never tested, and never judged:

- Marking Shorts, and the "Shorts to cut" area.
- All of Deliverables — shot list, on-screen text, quote cards, captions, pronunciation guide,
  Shorts export, editor handoff, cuts, versions, transcripts.
- Making the newsletter, the thread and the article from the script (File ▸ New from Script).
- Hand off, the final step of the whole job.
- The rest of the Packaging page — thumbnail text, description, and the tags and chapter fields it
  expected but never confirmed exist.
- The "Sources", "Takes" and "Promises" panels it discovered late and always meant to come back to,
  to link its writing to the research.
- The "Where these numbers come from" link on Packaging.
- The five viewing modes across the top — Focus, Skim, Shorts, Coverage, Teleprompter — none of which
  it ever switched to.
- Comments.
- Version history, comparing versions, locking a draft, Export, and importing older writing — all
  seen sitting in the File menu, none ever opened.

One caveat, in the agent's own judgement: the pictures it took during the run were never saved to
disk, and it decided that was a limitation of the software driving the browser rather than a fault in
Katib Studio. The same caveat applies to the wrong-field clicks in finding 22, which it suspected
might be its own tooling.
