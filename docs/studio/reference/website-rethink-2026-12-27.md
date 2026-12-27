# The public website, rethought from why it exists (2026-12-27)

Evidence and a proposal, not a decision. ADR 0151 still rules the live site until an ADR replaces it.
Model: Claude Opus 5.6. The owner asked for an audit, then said what the audit had missed: "im not
looking for fixing, i'm looking for something better, rethought, starting from why should it exist and
the how and then why for each how", and "you're looking to protect it but that's not the question".
The drawing is [`website-rethink-2026-12-27/home.html`](website-rethink-2026-12-27/home.html), a working page in both languages.

## Why the site should exist

A writer cannot tell what the studio is from a sentence or a picture. "Writing studio" sounds like Word,
and a picture of the workspace looks like any editor. The app does not explain itself either: on a
computer it opens on an empty library. The site exists for the moment between the two, when a writer
sees their own words turned into the thing the next person needs. If it does not cause that, a link to
the app would do the same job.

## How, and why each how

| How | Why |
|---|---|
| The first screen is a page the visitor writes on | "The writing becomes everything" is a claim. Only their own words prove it. Type foundries sell typefaces this way: you type, and you see |
| Everything below is made from those words | One piece followed to its end explains the studio better than a list of features |
| The parts are Spoken, Shown, Read, Handed over | They are true of any writing, so the video type is never the spine (ADR 0155), and a new project type adds an example, not a section |
| Arabic turns the whole page round | Equality is something the visitor sees happen. It is not a sentence on the page |
| Very large type on ink, with whole fields of terracotta | The product's material is words, so words are the picture. The colours and faces are the identity's own |
| No pictures of the workspace | Small dark pictures of panels are what made the old page look basic, and they cannot be read on a phone |
| The folder is the ending, and its files open | It is what no other writing tool gives, so it gets the strongest field on the page |
| Arabic has a part of its own | Dialects, quotes, diacritics, numerals and dates are the hardest thing here to copy |
| It ends on the visitor's own last sentence, with the way in | They go on with something already begun, in place of an empty room |

## The second drawing

The owner asked for "a more beautiful version". [`website-rethink-2026-12-27/home-2.html`](website-rethink-2026-12-27/home-2.html)
keeps the reasons above and changes the form.

- The first screen carries the word كاتب across its whole width. Its kashida, the stroke that Arabic stretches to fill a line, grows as the visitor writes.
- That stroke is the one line of the page. It is the reading line in the prompter, the ground the frames stand on, the rule under the newsletter's headline, and then it fills out into the folder.
- Each word the visitor typed is one object that travels from scene to scene with the scroll. Nothing is repeated down the page, so the big heading on every section is gone.
- Arabic is set in Amiri. The identity names Noto Naskh Arabic, so this is a proposal for the owner to rule on.
- The picture follows the scroll on a damped spring. When the hand stops between two scenes, the picture goes on in the same direction to the next one, and the page's own scroll is not moved.
- Everything shown can be used: the word can be pulled, the prompter plays at a speed the visitor sets and starts from any word, a click gives a frame another line, the folder's files open, and typing works without clicking first.
- Measured with the processor slowed four times: 60 frames a second at 1440 and at 390 wide, in Chromium. It has not been tried on a real phone or in Safari.
- With reduced motion on, the scenes change without travel. A page of more than 90 words shows its first 90.

## What it removes

The stations, the feature grids, "Also in the studio", the Handoff page and the word "derived". Help,
Privacy, Terms and a short About stay behind the page.

## What the drawing does not settle

- Carrying the visitor's words into the app needs a small piece of work in the app. The drawing's button only opens it.
- The page cuts text with simple rules of its own. The real page should use the studio's.
- The app's menus are English. An Arabic site has to say so.
- The Arabic and English lines are drafts for the owner, who is the copywriter. "Write once. Hand off everything." is one of the three lines the owner approved for the hero.
- Search needs a real address for each language, `/en/` and `/ar/`, with the words in the page before any script runs.
- Working together (sharing, comments, a page sent by link) is not drawn yet.

## The audit's notes on the live site, kept

Seen on 2026-12-27, on every page, at 1440 and 390 wide.

1. Home says one project type ships. New project offers YouTube video, Campaign and Podcast.
2. Home says the teleprompter "never records". It records since VD-9 (2026-12-23), and Privacy says so.
3. `/ar/` answers 404, and an Arabic browser is sent to `/en/`, whose text has no Arabic word.
4. On a computer, Open Studio lands on "No projects yet", with nothing there about the tutorial. A phone offers it.
5. The sample's start page has no links to its files, and is 952 pixels wide on a 390 screen. `packages/core/src/publishArchive.ts` still writes the names without links.
6. The production marks picture is a 629-pixel file drawn at 1,376.
7. Layout shift on a phone is 0.118: the menu shows until its script hides it.
8. `http://` addresses are served without moving to `https://`, and `www` serves a second copy.
9. "Handoff", "Hand off" and "hand-off" are all used for one thing (ADR 0039).
10. Home has nothing on sharing, comments, campaigns, podcasts, dialects, diacritics or quotes. Help has nothing on campaigns or podcasts.
11. The product pictures are from 2026-10-09, and dark on a light page.
12. About names nobody; Privacy names the owner. Whether About should is the owner's call (D12).

What held: no accessibility fault found by axe on five pages at two widths, main content in about a
second on this connection without throttling, no sideways scroll, and working visit counts without cookies.

Two searches with general words, one Arabic and one English, found no tool that joins Arabic scripts, a
prompter and a hand-over. That is a sign, not proof. Search ranking and visitor numbers were not checked.

Sites looked at the same day for their first screen: Celtx, Descript, Figma, iA Writer, Linear, 29LT,
Notion, Stripe Press, Teenage Engineering, Thmanyah. Each has one thing you remember. The live site has none.
