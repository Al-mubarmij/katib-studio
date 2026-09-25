# The podcast project type: the grounding pass

Written 2026-09-25 by the main session. The owner: "a podcast project type is of course needed, but i don't want generic things, i want the project type to have it's studio capabilities not only the capabilities made for youtube type and then you disable the inapplicable, you should add all the features that suits that project type and that augment the user". Also: "leave ai things now".

This pass finds what a studio built for podcast writers and producers does, from the first idea to the hand-off, so the type can be designed around their work and not around the video type's. It is discovery research (ADR 0222 §6): its method and quality are constrained here, never its conclusions.

## Read first

- `docs/studio/product/CHARTER.md`: the studio's principles (instruments the writer operates, not forms; no fake scores; no AI generation; pull-only craft aids; each project type ends at its hand-off; bilingual Arabic and English).
- `docs/studio/research/INDEX.md`: what exists (nothing on podcasts yet).
- How the studio's first type is built, to know the seams, not to copy its features: `packages/packs/` (a project type is a pack: its documents, formats, deliverables, hand-off), `packages/core/src/formats.ts`, `packages/core/src/deliverables.ts`, and the YouTube type's pack. The podcast type gets its own documents, instruments and deliverables through those same seams.
- The memory of what went wrong before: the copywriting type was first spec'd on the video type's skeleton and rejected three times until its own studio was found. Do not start from the video type's parts.

## Your angle

Named in the message that sent you here:

- **W, the work.** What podcast writers, hosts and producers write and plan, for each show format (interview, co-hosted conversation, solo narrative, narrative and documentary, panel, news briefing, fiction): the episode's parts (cold open, tease, intro, segments, ad breaks and host-read ads, transitions, outro and calls to action), the run-of-show with timings, the question bank and the guest dossier, research and fact notes, the script or bullet outline and how much is scripted, the host's own notes versus the guest's, rehearsal and time targets, series and season planning, recurring segments. Sources: producers' own guides and books, NPR's and the BBC's training pages, podcast production courses, show-prep templates published by producers, interviews with producers.
- **T, the tools.** What the tools podcast teams use offer on the writing and planning side (not recording or editing audio): Riverside, Descript, Spotify for Creators, Transistor, Buzzsprout, Captivate, Castos, Hindenburg, Podcastle, Squadcast, and the Notion and Airtable templates producers publish. For each, the planning and writing features, with the product's own help page.
- **H, the hand-off.** What leaves the writer's hands for each person who takes the episode on: the editor (run-of-show, markers, pickups, ad insertion points), the host platform and directories (Apple Podcasts' and Spotify's episode fields and their limits: title, description, show notes, season and episode numbers, episode type, explicit flag, artwork rules), chapters (Podcasting 2.0 JSON, ID3 chapter frames, Podlove), transcripts (the Podcasting 2.0 transcript tag and its formats), persons and soundbites (the Podcasting 2.0 namespace), the sponsor (ad read copy, approval, placement), social promotion (audiograms, clips, posts); and what Arabic and bilingual podcasting needs (Arabic shows' practices: Thmanyah, Sowt, Kerning Cultures and others; right-to-left show notes; bilingual episodes).

## What to return

For your angle: the instruments a podcast studio would give its writer, each as an operation the writer performs (not a form to fill), with what it is, who uses it, the sources that show it, and how it would sit beside the studio's seams; then what the type's hand-off holds. Separate what fits the Charter from what breaks it (AI features are out by the owner's word; list them only to exclude them). Every claim carries its source address and the date read; say "not found" rather than guess.

## Limits

Read-only: no edits to the repository, no browser, no dev server, no commit, no install. The shared web-search budget may be used up; if WebSearch fails, fetch pages directly by their known addresses with WebFetch.

Write as you go to `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/podcast-grounding-<angle letter>.md`. Your final message returns a summary table and the file path; its first line is the exact model name your system prompt gives you.
