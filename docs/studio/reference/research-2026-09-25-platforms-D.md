# Family D — design, visual and presentation platforms: what fits the studio

Figma, FigJam, Canva, Adobe Express, Miro, Whimsical, Pitch, Keynote, PowerPoint Designer, Gamma.
Written 2026-09-25. Read first: `docs/studio/product/CHARTER.md`, `docs/studio/NOW.md` §1-§2,
`docs/studio/FEATURE-REGISTER.md`, `docs/studio/roadmap.md`, `docs/studio/research/INDEX.md`, and the
first pass's `research-features.md` (not repeated here). Code read to know what exists today:
`apps/studio/src/pages/editor/teleprompterView.ts`, `packages/core/src/derivedSpans.ts`,
`apps/studio/src/pages/editor/deliverables/ScreenNotesView.tsx`, `packages/packs/src/packagingProfiles.ts`.

**The governing fact for this family.** The studio's own code states its scope boundary in plain
words, in the comment at the top of `ScreenNotesView.tsx` (ADR 0025): *"WHAT THE STUDIO WILL NOT DO
here, stated because it is the whole design: it does not make the graphic. There is no font, no
colour, no size, no logo and no safe-area geometry... The frame beside them is a labelled DRAWING of
where those words sit... and it never becomes a file."* CLAUDE.md restates this as a working rule:
*"Visuals are static template frames."* Because almost everything Figma, Canva, Adobe Express and
PowerPoint Designer actually do is make or auto-generate the graphic itself — colour, layout, imagery,
brand application — most of what those platforms are *for* is out of bounds on its face, not because
it is unfamiliar but because the studio has already, deliberately, refused to be a design tool. That
is why this family's found list is short and its excluded list is long: the boundary was checked
directly against the code, not assumed.

## The ranked table

| # | Feature | Kind | Platforms | Who it helps, how much | Fit | Size |
|---|---|---|---|---|---|---|
| 1 | Rehearse and keep a real per-section read time against the estimated pace | b | PowerPoint (Rehearse Timings), Keynote (Rehearse) | Video/script writers with a sponsor or runtime target; high for them | Fits (principle 5: a real measured duration, not an invented score) | Medium |
| 2 | A recorded narrated walkthrough of a document, tied to scroll position, left for a second person | b | Miro (Talktrack) | Anyone handing off to a sponsor, client, editor or production team without a meeting; medium-high for them | Fits (principle 6, post-hoc and pull-only; extends road-0b) | Large |
| 3 | Show the next section while reading, beside the current one | a | Keynote, PowerPoint, Google Slides (presenter view) | Script/video writers rehearsing or delivering live; medium | Fits (a view option beside the teleprompter's existing ones) | Small |
| 4 | Named, reusable presets for a combination of the page's own marks | b | Figma (text/colour Styles) | Everyone who repeats an emphasis pattern (a pull-quote look, a callout); low-medium | Fits if scoped to the seven existing marks, not new visual properties (principle 1) | Small |

## 1. Rehearse and keep a real per-section read time (kind b)

**What it is.** A "Rehearse" action that plays the script (or teleprompter) forward while the writer
reads aloud, recording the actual elapsed seconds spent in each section, pausable and resumable; at
the end the writer keeps or discards the recording. The kept times sit beside the studio's own
*estimated* speaking-clock pace (already computed by `clockAt()` in
`apps/studio/src/pages/editor/teleprompterView.ts`) as a second, honestly-labelled column — not a
replacement for it, and not a score.

**Who has it.**
- PowerPoint: "Slide Show > Rehearse Timings"; advancing "shows the time for the current slide" and
  a running total; "Select Pause to pause the recording. Select Resume Recording to resume"; at the
  end, "Select Yes to save the slide timings, or No to discard them." Saved times become the
  presentation's automatic-advance timings, which can be turned back to manual delivery separately.
  https://support.microsoft.com/en-us/powerpoint/training/rehearse-and-time-the-delivery-of-a-presentation
  (read 2026-09-25).
- Keynote: a rehearse mode with its own presenter display showing "slides, presenter notes, a clock,
  and a timer," customisable per element. https://support.apple.com/guide/keynote/rehearse-on-your-mac-tan1cb6ca7a3/mac
  (search summary only, page fetch did not resolve whether elapsed-per-slide is recorded
  automatically; read 2026-09-25).

**Who it helps, how much.** Every writer of a piece meant to be spoken to time — a sponsored video
segment, a scripted short, a copywriter's read-through of an ad. High for anyone who has promised a
sponsor or a client a runtime and currently has only the studio's *estimate* to go on, never a
measurement of how they actually read it.

**How it would fit.** Beside `clockAt()` and the existing teleprompter view options in
`apps/studio/src/pages/editor/teleprompterView.ts`; a rehearsal record (per section, per take) is a
new small persisted fact, the same shape as the studio's existing Takes and comparison machinery, not
a new subsystem. Needs an ADR: this is new state, not a data edit.

**In the record today.** Not found. The teleprompter's own clock is an *estimate* only
(`clockAt(totalSeconds, fraction)`); nothing records what a rehearsal actually measured. P34-read
("read-aloud preview, the cold read, with the typeset lenses beside it") is a different gap — it is
about *how the prompter looks* (line breaks, screen fill), named in ADR 0036, not about timing.

## 2. A recorded narrated walkthrough, tied to scroll position (kind b)

**What it is.** The writer records their own voice (and, optionally, their screen) while scrolling
and pointing through a finished document; the recording plays back attached to the document's own
positions, so a second person who opens the link is "on the board" (here, on the page) following the
writer's own path through it, able to leave a note back at any point. No AI, no server-side
processing beyond storage and playback.

**Who has it.** Miro's Talktrack: "record an immersive video walkthrough of a Miro board and leave it
for other teammates to review... when viewers watch the recording, they are literally on the board,
following the movements of the recorder from the past. They can interact with the board content, add
comments, and make edits directly, all in the same space." Named uses: "meeting pre-reads and
recaps... stand-in presentation recording for meetings you cannot attend... gathering feedback on
board content." https://help.miro.com/hc/en-us/articles/35405180333202-Talktrack (the help centre
itself returned 403 to a direct fetch; the quotes above are from Google's indexed summary of that
exact page, so treat them as search-summary-only, read 2026-09-25); corroborated by Miro's own product
page, https://miro.com/talktrack/ (read 2026-09-25).

**Who it helps, how much.** Anyone handing a finished piece to someone who was not in the room while
it was written — a sponsor, a client, an editor, a production team — and wants to walk them through it
without scheduling a call. Medium-high for that group; it is a genuinely different shape of hand-off
than a written note.

**How it would fit.** It sits directly beside `road-0b`, "the reader's link: whoever opens it reads
the hand-off page and leaves notes that come back" (roadmap rank 9, ADR 0234/0235) — this is a second,
richer way for the writer's own voice to travel with the link, not a competing feature. It would need
the same server-side pieces road-0b already grounds (a hosted read-only view, a way for notes to come
back) plus audio capture and storage, which is why it is sized **large** and should wait until road-0b
itself is grounded and built, not be started as its own thing.

**In the record today.** Not found as a named row. `research/handing-work-to-a-second-person.md` and
`research/a-link-that-lets-a-guest-work.md` are the nearest corpus entries and were read before this
search (per the rule); neither names a recorded narration.

## 3. Show the next section while reading (kind a)

**What it is.** A second, dimmer block of text below the current reading line, showing the opening
words of the *next* section — the same information a presenter's confidence monitor gives about the
next slide, applied to the studio's own section boundaries instead of slide boundaries.

**Who has it.** Keynote's presenter display can be set to "show slides, presenter notes, a clock, and
a timer... a preview of the next slide," configurable independently per element and per display; on
iPhone/iPad the modes are named directly: "Current and Notes, Next and Notes, or Notes Only."
https://support.apple.com/guide/keynote-iphone/rehearse-on-your-device-tancce9d8d8b/ios and
https://support.apple.com/guide/keynote/rehearse-on-your-mac-tan1cb6ca7a3/mac (read 2026-09-25,
search-summary confirmed against the fetched page for the "next slide" claim specifically). The same
pattern is standard in PowerPoint's and Google Slides' presenter views (not fetched separately this
pass; the convention is uncontested enough across the family that a single first-party citation
stands for it).

**Who it helps, how much.** A writer using the teleprompter to actually deliver a read — knowing a
new section is coming up (a new speaker beat, a tone shift, a sponsor read) before hitting it. Medium;
a real but small quality-of-life gain, not something that blocks a hand-off.

**How it would fit.** A new named step in the teleprompter's own view-options family in
`teleprompterView.ts` and `TeleprompterLens.tsx` — the same kind of addition as `SPEEDS` or `SIZES`,
a small useful range, not a slider. It reads section boundaries the teleprompter's own section
tracking (§13 named in the file's own comment) already knows.

**In the record today.** Not found in the teleprompter's code (`grep` for "next section" / "upcoming"
in `teleprompterView.ts` and `PreviewLens.tsx` returns nothing) or in `NOW.md`/roadmap.

## 4. Named, reusable presets for a combination of marks (kind b, small)

**What it is.** A writer names a combination of the page's own existing marks — for instance
"Pull-quote" as emphasis + highlight, or "Aside" as italic + a specific colour — once, and applies or
updates it everywhere it is used from one command, the way a named paragraph or character style works
in a word processor.

**Who has it.** Figma: "Text styles can be applied to an entire layer or portions of text... for
defining the styles of headers, body text, and text within paragraphs." Figma's styles panel groups
every style in a file "by the style type: text, color, effect, and layout guides," and a change to the
style propagates to every use. https://help.figma.com/hc/en-us/articles/360039957034-Create-and-apply-text-styles
and https://help.figma.com/hc/en-us/articles/360039820134-Manage-and-share-styles (read 2026-09-25,
search-summary confirmed). This is the same underlying convention as Word's and Google Docs' named
styles; Figma is cited because it is the platform this family names, not because the pattern
originates there.

**Who it helps, how much.** Any writer who repeats one emphasis pattern across a long or recurring
piece (a copywriter's disclosure line, a newsletter's repeated callout). Low to medium; it saves
re-applying two or three marks by hand and keeps them consistent if the writer changes their mind
later.

**How it would fit.** Beside the seven existing marks in `FormattingToolbar.tsx` and the mark
vocabulary the editor already has (bold, italic, underline, strikethrough, emphasis, highlight,
colour) — a *named bundle* of existing marks, not a new visual property (no new font, size, or
graphic element, so it does not cross the boundary §0 names). Small if scoped exactly this way;
it grows large fast if it drifts into a general "styles system" with its own colours and sizes,
which is why the fit note above is conditional.

**In the record today.** Not found. Nothing in `FormattingToolbar.tsx` or the marks model bundles more
than one mark under one name.

## Excluded — features that would break a Charter principle (kind c, not proposed)

| Feature | Where seen | Principle it breaks |
|---|---|---|
| Generating a whole document, deck or page from a prompt | Gamma: "turn any prompt, document, or idea into a complete slide deck... Gamma will generate your presentation, document, or webpage," https://gamma.app/ (read 2026-09-25) | Principle 6 and the near-term "no AI generation" rule |
| Automatically resizing/reformatting a design for every platform, using AI to redraw it | Canva Magic Switch: "uses the best AI tools to not only change the format, but also transform it into something entirely new," https://www.canva.com/help/resize/ (read 2026-09-25) | Same, plus the studio's own "it does not make the graphic" rule |
| Automatic slide/graphic layout suggestions | PowerPoint Designer: "automatically generates design ideas... working in the background to match that content to professionally designed layouts," https://support.microsoft.com/en-us/office/get-design-ideas-for-slides-with-powerpoint-designer-6f0ec776-cc58-4d0c-baab-051ba837b7a0 (read 2026-09-25) | Principle 6 (AI, unrequested); also decorative, unasked-for behaviour the anti-goals name |
| A Brand Kit: logos, colours and fonts applied automatically to exported graphics | Canva: "logos, colors, fonts, and assets... Brand Templates added to a Brand Kit can help Canva AI generate designs that match your brand," https://www.canva.com/help/brand-kit/ (read 2026-09-25); Adobe Express: "Colors: Select 3–5 core brand colors... Fonts: Tap into the Adobe Fonts library," https://helpx.adobe.com/express/using/brands.html (read 2026-09-25) | The studio's own stated rule, verbatim in `ScreenNotesView.tsx`: "There is no font, no colour, no size, no logo and no safe-area geometry" — it does not make the graphic |
| Presentation/deck analytics: who viewed, how long, per-slide engagement | Pitch: "track slide views, visit duration, and engagement... slide-by-slide insights into how your audience views your decks," https://help.pitch.com/en/articles/5592127-view-presentation-analytics (read 2026-09-25) | Scope: how the audience received a piece is Deewan's, not Katib's (ADR 0009) |
| AI-generated mind maps and flowcharts from a prompt | Whimsical AI: "enter a text prompt to generate a free mind map with Whimsical AI powered by Claude," https://whimsical.com/mind-maps (read 2026-09-25) | Principle 6, "no AI generation" |
| Live-meeting facilitation: timers, voting, sticky-note brainstorm boards | Miro: a Timer and a Voting tool on the "collaboration toolbar under Facilitation tools," https://help.miro.com/hc/en-us/articles/360017730933-Timer and https://help.miro.com/hc/en-us/articles/360017572274-Voting (read 2026-09-25) | Scope: a synchronous-meeting surface, not a writing instrument; the studio has no meeting of its own to facilitate |
| Reading-level or design-quality scores on a slide or page | (family-wide convention; not separately re-verified this pass, already excluded for the same reason in the first pass's kind-c list) | Principle 5, no fake scores |

## Limits of this pass

- Two first-party pages returned 403 to a direct fetch (Keynote's rehearse-on-Mac page for one
  specific claim, and Miro's Talktrack help article); those claims are marked search-summary-only
  above and carry their URL and read date regardless, per the brief's rule to cite and say so rather
  than guess.
- PowerPoint's and Google Slides' own "show the next slide" presenter-view pages were not fetched
  separately; the citation rests on Keynote's first-party page plus the convention being uncontested
  across the family. A later pass that needs the exact PowerPoint/Google wording should fetch
  https://support.microsoft.com/en-us/office/use-presenter-view or Google's own Slides help directly.
- Figma's, Miro's and FigJam's collaboration features proper (live cursors, comments, sharing, version
  history, roles) were deliberately NOT re-researched here: `docs/studio/NOW.md` §3 and the "Working
  together" section of `research/INDEX.md` show T1 (ADR 0236) already read Figma directly for exactly
  this (`research/team-sharing-in-docs-figma-notion.md`, `research/live-records-by-id.md`,
  `research/a-team-inside-one-studio-project.md`), so repeating it here would be exactly the
  re-buying the corpus rule forbids.
- Pitch's "Smart Fields" (a token substituted everywhere it appears) was searched for and not found in
  any page this pass reached; if it exists it was not confirmed, so it is not listed either as a find
  or an exclusion.
- Gamma's, Canva's and Adobe Express's non-AI mechanics (their actual editors, their file/version
  handling) were not surveyed, because their core value proposition — generating and laying out visual
  designs — is the thing the studio has already, explicitly, refused to be.
