# 0007 — Formats are equal starting points; reels are marked in place; repurposing is optional

**Status:** Accepted (2026-08-12, owner)

## Context
The plan over-centered "repurposing" — write a long piece, then *derive* a short/newsletter from it — as THE headline feature. That echoed the old plan. The owner corrects it on two points:
1. You should not need a long piece to make a short. You can start with the short itself.
2. The real, concrete creator painpoint: while writing a long video, mark the exact section to **cut a reel/short from in production**. That is the useful thing "make a short from a long video" should actually mean.

## Decision
- **Every format is a first-class starting point.** You can start a Short (or newsletter, or article) from blank, with no "source" piece. No format is the default source you must go through.
- **Reel / clip markers are a first-class feature.** Inside any piece you can select a section or moment and mark it "→ Reel" (or "→ Short"). It becomes a tagged, clippable segment carrying its own optional hook/caption. A simple "Clips" view lists every marked reel in the piece, ready to cut in production. This is the concrete answer to "make shorts from a long video," grounded in how creators actually work — you spot the moment as you write and mark it.
- **Repurposing stays, but as an OPTIONAL action** — turning a whole piece into a different format (e.g. long video → newsletter) is an on-demand thing you can do, never required, never the primary path, never the headline.

_2026-09-11: the label "Reel" is retired. [ADR 0030](0030-shorts-speak-one-language.md) made Short the one writer-facing word and banned "reel" from the interface, and [ADR 0039](0039-one-word-one-thing.md) turned that ban into the vocabulary table every build runs against. The mechanism this ADR decided is unchanged: you mark a passage in place and it becomes a clippable segment. Only the word on screen changed._


## Consequences
- The current `tableread` "long-video → Short/Newsletter derivation" is reframed: keep whole-piece repurposing as an optional action; add **inline reel markers** as the primary "shorts from a long" feature; make starting any format directly first-class.
- Roadmap: reel/clip markers are scheduled as a real creator-workflow feature (not buried under "repurposing"); starting-any-format-directly is part of the usable basics.
