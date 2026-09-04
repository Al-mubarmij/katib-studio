# Katib Studio — what it is

_A plain-English description of the project as it stands today. Use this to explain the
project to a person, or paste it to an AI to give it context. This is not the plan, the
roadmap, or a decision record — those are `roadmap.md`, `NOW.md`, and `decisions/`. This
file only describes what's actually built and working right now._

## The one-paragraph version

**Katib Studio** ("katib" — كاتب — is Arabic for "writer") is a writing studio for people
who write in Arabic, English, or both. You write your piece as one continuous page, the
normal way you'd write in Word or Google Docs, and the studio builds the rest of what that
piece's job needs out of the same words. Nothing is invented; everything it produces is
derived from what you wrote. It has real support for both English and Arabic, including
proper right-to-left text. It runs entirely on your own computer (nothing is uploaded
anywhere), and it deliberately has no AI writing or scoring in it: no auto-generated
drafts, no "quality score," nothing grading your work. It organizes and derives.

**A project type is a kind of writing job you can start.** One is built today — the YouTube
long video — so most of the concrete detail below is that type's. Its derived package is a
video production's: a shot list, captions, chapter markers, quote cards, pronunciation
guides. Other types (a copy deck, a newsletter, an article, a social thread, a Short of its
own) are the sequenced road, each with its own package in its own terms. Where this file
says "script", "video" or "shoot", read it as the one type that exists, not as the studio.

## The slightly longer version

Most writing tools either don't think about what happens after the writing at all (Google
Docs, Word), or they make you throw away your draft's structure and start over in a
separate tool once you're ready to produce it (most production/shot-list tools, most
publishing tools). Katib Studio's whole bet is that the writing *is* the source of truth,
so instead of re-entering everything a second time, the package the next person needs gets
built straight out of the words you already wrote.

It's built to feel like software people already know — closer to Scrivener, Word, or Final
Cut Pro than to a chatbot or an "AI assistant." There's no wizard, no forced steps, no chat
window you talk to. You write on one page, and a set of panels around it (a project tree,
an inspector for whatever's selected, research materials, and export views) stay reachable
at all times.

Each project type ends where its writing's job ends, at the point where you'd hand the
package to whoever takes the work on next. For the video type that is an editor or a
production team, so the studio does not touch filming, editing, or the finished video.

## What you can actually do in it today

**Write and organize**
- One continuous, scrollable page per document — not a fragmented "beat board."
- A document can be a full video script, a Short, a newsletter, a social thread, or an
  article.
- Full formatting: bold, italic, underline, strikethrough, highlight, text colour.
- Drag-and-drop reorder of sections; a "role" you can assign to a section (hook, context,
  payoff, sponsor read, call-to-action, etc.).
- A project holds one main script plus everything that comes from it (its Shorts,
  packaging, deliverables) — one coherent job, not a folder of loose files.
- "File ▸ New from Script" — turn a finished script into a newsletter, thread, or article
  draft automatically, copying its own sections and words (no AI rewriting), and it tells
  you honestly if the script has changed since you made the copy.

**A safety net for the writing itself**
- Version history: named snapshots, and you can branch off any past version.
- "Cuts" tray — nothing is ever really deleted. Cut sections stay searchable and
  restorable.
- "Takes" — stack alternate wordings of a line and pick between them (comping), all
  undoable in one step.
- Comments and margin notes anchored to exact text, even if you edit around them later.
- Compare any two saved versions and see exactly what was added or removed.

**Research and sourcing**
- "Materials" — your research/sources live beside the draft as their own linked items
  (title, source, body), not a generic notes dump.
- Link an exact passage in a source to the exact range of your script it informed —
  provenance, never a fact-check.
- A "have I written this before?" full-text search across everything you've ever written,
  Arabic-aware (handles different letter forms, diacritics, digit styles).

**Craft tools (all optional, all just show you facts — never a score or a verdict)**
- A structural overview lens (Skim) and a sourcing-coverage lens (which sections have
  linked research and which don't).
- A sentence-rhythm strip and a "tension/spine drift" indicator.
- A promise tracker (does every setup get a payoff?).
- Checks for filler words, repeated phrasing, clichés, weak openings.
- "Two Clocks" — your script's honest reading time *and* speaking time, side by side, both
  Arabic-correct.
- "Held Beats" — mark deliberate silence as a real, trackable thing instead of losing it.
- A distraction-free focus mode.

**Shorts / clips**
- Mark any passage as a Short — it gets its own estimated runtime, title, cover line, and
  caption.
- A Shorts view with a labelled 9:16 mock-up frame (never a real rendered video).
- Promote a marked Short into its own separate document with one click.

**Reading it back**
- A teleprompter view, timed to your actual speaking pace.
- A "Preview" lens that plays your script through as a mocked-up video — captions,
  on-screen text, quote cards, and camera angle, all timed to the script and all drawn as
  labelled placeholders (never real footage, never a file).
- Inline pronunciation guides that show at a term's first mention, plus a full list.

**Arabic and translation**
- Real bidirectional (RTL) text support throughout, not bolted-on mirroring.
- Add translations in as many languages as you want, aligned section by section.
- Mark exact phrases (names, brands, quotes) as "do not translate."
- Leave the translator a note; get warned if the English changed after a section was
  translated.
- A check for stray invisible right-to-left/left-to-right characters.
- For Arabic specifically: note which dialect/register a translation is in (Modern
  Standard, Egyptian, Levantine, Gulf, Moroccan) and which numeral style to display
  (Western digits, Arabic-Indic, or extended).

**Getting ready to publish (Packaging)**
- Candidate titles and thumbnail text (as many as you want, one marked "chosen"), each
  checked against the platform's real character limit.
- A description field that checks against the real limit and can auto-insert your
  chapters, your linked sources, and a sponsorship-disclosure line.
- Chapters generated from your sections and checked against the platform's own rules (must
  start at 0:00, at least 3, each at least 10 seconds).
- A labelled mock-up of how your video will look in search results, suggested videos, and
  as a thumbnail — never a real design file.

**What you actually hand off (Deliverables)**
- Shot list (one row per section — a real assistant-director-style shot list).
- On-screen text and quote cards.
- Captions (untimed — it's honest that there's no real audio yet to time against).
- A pronunciation list.
- A Shorts export.
- A clean, read-only "editor handoff" page with everything an editor needs, with no
  buttons or inputs on it at all.

**Hand off**
- One `.zip` file with your script, packaging, and deliverables in clearly labelled
  folders — the finished package for someone else. Your own working notes (brief,
  research, comments) are held back by default; you choose what to include.

## What it deliberately does not do

Worth saying plainly, so nobody assumes more than what's there:

- **No AI writing or scoring.** It doesn't write your script, suggest rewrites, or grade
  it. Every "craft tool" only ever shows you a fact about your own words.
- **No fake or finished visuals.** Every preview (thumbnail mock-up, video preview, Short
  frame) is a static, labelled placeholder — never a real image, video, or design file.
- **It stops before the work is produced.** Every project type ends at hand-off. For the
  video type that means it doesn't touch filming, editing, or the finished video.
- **One project type today, and that is the gap, not the design.** The Charter names long
  video, short, newsletter, social thread, article and more; only the YouTube long video is
  a type you can start, and the other formats currently borrow its deliverable set. Closing
  that is the roadmap's road (`roadmap.md`, ADR 0154). Writing fields beyond the Charter's
  list are researched but not built.
- **Local-first, no accounts.** Everything lives on your own machine. There's no login, no
  cloud sync, and nothing is sent to a server.

## Good context if you're briefing an AI on this project

- It's a pnpm monorepo: `apps/studio` (the app itself), `packages/core` (the shared
  writing/document engine), `packages/ui`, `packages/packs` (formats and project types,
  kept as data rather than hardcoded).
- The editor is built on ProseMirror as one continuous canvas — there's deliberately no
  separate "outline mode" that fragments the document.
- It's a browser-based local app (Vite dev server), saving to IndexedDB — no backend.
- There's a separate, unrelated product in the same repo history called **Deewan** — a
  YouTube analytics/audience-intelligence tool. It is not part of Katib Studio and is out
  of scope here; don't conflate the two if you see references to it.
