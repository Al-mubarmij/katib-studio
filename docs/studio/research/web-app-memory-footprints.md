# What a web-app tab actually weighs — measured baselines, same harness, real software

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** a MEASUREMENT pass answering "is ~300 MB while typing still a lot?" after ADR 0153: real software measured in the identical WebKit harness (blank tab 23–92 MB engine floor; a Wikipedia article 190 MB on load; prosemirror.net's own demo 122–165 MB while typing; codemirror.net 207–222; the studio 219–362 typing into a 12k document, settling to 57–75 MB at rest — within tens of MB of a blank tab). Two reversed-order rounds because macOS memory pressure makes absolutes noisy; only the bands and relative positions are claimed. Names what would narrow the band further (per-section derivation beyond Unit 3; B19) and the honest limits (no login-gated Docs/Notion; not branded Safari). Checked 2026-08-31.

_A MEASUREMENT pass, run 2026-08-31 to answer the owner's question after the memory
phase (ADR 0153) shipped: the studio's typing band read ~250–320 MB and the question
was whether that is still "a lot" — so instead of asserting from memory, real software
was measured in the identical harness. Method: Playwright's WebKit (Safari's engine),
WebContent-process RSS read from the OS, ONE fresh browser per target so numbers never
mix, the same 2,000-keystroke drive for every editor target. Two full rounds in
OPPOSITE orders, because macOS compresses idle pages as pressure builds — absolute
values swing between runs by tens of MB, so the finding is the RELATIVE positions and
the bands, which held across both orders._

## The measured table (both rounds; bands where runs differed)

| target | loaded | typing 2,000 keys | idle-settled |
|---|---|---|---|
| `about:blank` — the engine's own floor | 58–92 MB | — | 23–84 MB |
| example.com (minimal static page) | 100 MB | — | — |
| Wikipedia article (Coffee) | 190 MB | — | 74 MB |
| prosemirror.net official demo (the studio's own engine, tiny document, no app around it) | 78–119 MB | 122–165 MB | 33–80 MB |
| codemirror.net front page (its live editor) | 160 MB | 207–222 MB | 30 MB |
| excalidraw.com (load only) | 138 MB | — | 69 MB |
| photopea.com (load only) | 91 MB | — | 30 MB |
| **Katib Studio — library, no project** | 65–119 MB | — | — |
| **Katib Studio — 12k-char project open** | 60–75 MB | — | — |
| **Katib Studio — typing into the 12k project** | — | **219–362 MB** | **57–65 MB** |

## Verdicts

- **A blank tab in this engine costs 23–92 MB before any application exists.** An
  ordinary Wikipedia article hit 190 MB on load. Tab processes weighing hundreds of MB
  is what the engine does, not something an application invents — any "is X MB a lot"
  judgement has to start from that floor.
- **The studio at rest is light: 57–75 MB settled with a 12k-character project open** —
  within a few tens of MB of a literally blank tab, below a loaded Wikipedia article,
  and in the same band as the official editor demos at rest. After ADR 0153 the tab
  RETURNS to this number when the writer pauses (idle delta over baseline measured at
  +5 MB); before the phase it never returned, which is what the 1.3 GB report was.
- **While actively typing, every editor measured runs a transient band well above its
  resting state**: ProseMirror's own demo 122–165 MB (holding a few paragraphs),
  CodeMirror's live editor 207–222 MB, the studio 219–362 MB. Same order of magnitude;
  the studio sits at the top of it, with two honest reasons that are not excuses: its
  document is 12,000+ characters (the demos hold a screenful), and every keystroke
  round-trips a full React application (panels, registry, provider), not a bare
  `contenteditable`. The band is allocator churn racing the collector — it is the
  number Activity Monitor shows DURING writing and it fully settles afterwards.
- **What would narrow the studio's band further, if ever wanted** (recorded so the
  option is a decision, not a rediscovery): derive per-SECTION instead of
  per-document on the keystroke path — ProseMirror's own "touch only what changed"
  doctrine applied one level further than ADR 0153's Unit 3 took it (Unit 3 cut three
  whole-document walks to one; zero whole-document walks is the next step and a
  bigger architectural change), plus OPEN-QUESTIONS B19's two named churn sites
  (~100 menu closures per keystroke; the unconditional per-section marks comparison).
  Diminishing returns: these shrink a TRANSIENT band that already settles, not a leak.

## Honest limits

- Playwright's WebKit is Apple's engine but not the branded Safari app (its own docs
  say so); real-Safari absolute numbers can differ. The cross-target comparison is
  fair because every target ran in the identical build.
- Google Docs and Notion — the comparisons a writer would most want — are login-gated
  and were not measured; nothing here claims their numbers.
- Absolute values are noisy (±tens of MB) under real machine memory pressure; only
  the bands and relative positions above were stable across the two reversed-order
  rounds, and that is all this entry claims.
- RSS counts resident pages, not "the app's data": the studio's actual JS heap during
  these runs was ~7–11 MB (measured with forced GC in the ADR 0153 probes) — the rest
  is engine machinery: JIT code, fonts, layout, malloc arenas.

Checked 2026-08-31. Method scripts: the investigation session's scratchpad
(`comparison.mjs`/`comparison2.mjs`, same `webkitContentRSS` helper as the ADR 0153
probes); re-create from this entry's method paragraph if gone.
