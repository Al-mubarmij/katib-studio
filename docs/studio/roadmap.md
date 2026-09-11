# Roadmap

_Owns the sequence: what is adopted, in what order, and the state of each row. One ranked table, nothing else. Rank 1 is next._
_States: planned, active, landed, deviated, absorbed, waiting. Exactly one row is active, and `NOW.md` §3 names it by id._
_A row changes state in the commit that lands or deviates it, and a deviation is also a line in [`LOG.md`](LOG.md). No narrative, no dated notes under rows._
_When this file passes its byte budget, landed rows leave to the log, oldest first. A capability leaves this table only through an ADR that cuts it (ADR 0008)._
_Shipped sequence stays verbatim in [`reference/roadmap-archive-2026-08.md`](reference/roadmap-archive-2026-08.md) and [`reference/roadmap-archive-2026-09.md`](reference/roadmap-archive-2026-09.md)._

| Rank | Id | Family | Title | State | Remains | ADR | Date |
|---|---|---|---|---|---|---|---|
| 1 | R1 | records | Law and status: CLAUDE.md, HANDOFF, NOW, LOG, the roadmap table, the registers | landed | — | 0221 0222 | 2026-09-11 |
| 2 | R2 | records | Decisions: supersession written back, Decision sections current, README lines | landed | — | 0221 | 2026-09-11 |
| 3 | R3 | records | Reference: an index by genre, dead files archived, banners, index rows required | landed | — | 0221 | 2026-09-11 |
| 4 | R4 | records | Atlas and 360: the research-pass count fixed, the Facebook caveat stated once | landed | — | 0221 | 2026-09-11 |
| 5 | R5 | records | Memory: old-Deewan files deleted, CLAUDE.md duplicates deleted, index rebuilt | landed | — | 0221 | 2026-09-11 |
| 6 | C0 | copywriting | The studio around the copywriter: six instruments the writer operates | landed | All six landed 2026-09-11 to 12, one ADR and one commit each, each walked in a fresh tab (the six walkthroughs are in reference/); a finding outside the row is in ADR 0230's limits, the exact link's re-anchor after an edit | 0223 0224 0225 0226 0227 0228 0229 0230 0231 0232 | 2026-09-12 |
| 7 | C1 | copywriting | The ad set, the Ad-Variant Matrix | deviated | The result card and the feed card; the slots and their caps shipped | 0201 0202 0206 | 2026-09-05 |
| 8 | C2 | copywriting | The web page, the Section-Stack | deviated | The responsive page frame; the five typed sections and the paginated page shipped | 0202 0210 | 2026-09-05 |
| 9 | C3 | copywriting | The email and its sequence, the Email-Sequence Builder | deviated | The inbox row and the timeline shelf; the sequence node and its days shipped | 0202 0205 | 2026-09-05 |
| 10 | C4 | copywriting | The product-copy grid, the Microcopy Grid | deviated | The key-to-string table; keyed sections and the keyed export shipped | 0202 0212 | 2026-09-05 |
| 11 | C5 | copywriting | The name and the tagline, the Naming and Tagline Studio | deviated | The gallery with its shortlist tray; one candidate per line on the canvas shipped | 0202 0207 | 2026-09-05 |
| 12 | C6 | copywriting | The load-bearing line, the Line and Fragment Bench | deviated | The bench and the canonical-plus-variants link; the lines and their takes shipped | 0202 0214 | 2026-09-05 |
| 13 | C7 | copywriting | The long sales page, the Long Sales-Page Editor | deviated | The ribbon, the framework rail, the page frame; blocks and awareness lane shipped | 0202 0216 | 2026-09-05 |
| 14 | C8 | copywriting | The design-copy canvas: a safe-zone frame with a copy slot | planned | — | 0025 | — |
| 15 | M1 | copywriting | The campaign that knows itself | landed | — | 0193 | 2026-09-04 |
| 16 | M2 | copywriting | Promise pairs across documents | landed | — | 0193 | 2026-09-04 |
| 17 | M3 | copywriting | Claims carried by their proof | landed | — | 0193 | 2026-09-04 |
| 18 | M4 | copywriting | The reader's own words, on the same material seam | planned | — | — | — |
| 19 | M5 | copywriting | The slot and its published cap | landed | — | 0208 | 2026-09-04 |
| 20 | M6 | copywriting | Options with their reasons, the Take and variant primitive | landed | — | 0194 | 2026-09-04 |
| 21 | M7 | copywriting | The version panel and the change note | deviated | The History field and the hand-off pass-through are the next M7 unit | 0198 | 2026-09-04 |
| 22 | M8 | copywriting | The reader's rungs and the ten copy structures | deviated | The awareness ribbon and the framework rail over the writing, which C7 holds | 0192 | 2026-09-04 |
| 23 | M9 | copywriting | The skim and the first five seconds, C2's preview declaration | planned | — | — | — |
| 24 | M10 | copywriting | Mandatories and disclosure, as lenses declared per pack | landed | — | 0191 | 2026-09-04 |
| 25 | M11 | copywriting | The Arabic as its own write | deviated | The bilingual deck page, the .docx and print halves, the per-language cap | 0203 0213 | 2026-09-05 |
| 26 | M12 | copywriting | The deck, its missing-list and its packs | landed | — | 0195 0209 | 2026-09-05 |
| 27 | M13 | copywriting | The sequence's send calendar, C3's cadence spacing | planned | — | — | — |
| 28 | M14 | copywriting | The naming and tagline surface; sound devices marked by hand, never scored | landed | — | 0207 | 2026-09-05 |
| 29 | M15 | copywriting | Cross-project reuse (decided at C5), review states, a paid pre-launch panel | planned | — | — | — |
| 30 | road-seam | road | The seam under every row: capability follows the document | landed | — | 0169 | 2026-09-04 |
| 31 | road-0 | road | The first copywriting project type, the Campaign, unit 1 | landed | — | 0158 | 2026-09-03 |
| 32 | road-0b | road | Hand off by link, the second destination beside the packet | waiting | A21: a rendered copy by link | — | 2026-09-04 |
| 33 | road-1 | road | Newsletter: subject and preheader, a plain-text part, a send-ready export | absorbed | C3, the email and its sequence | 0202 | 2026-09-05 |
| 34 | road-2 | road | Article: description and SEO fields, pull quotes, image slots, CMS-ready export | planned | — | — | — |
| 35 | road-3 | road | Social thread: per-post length against the published limit, media slots, export | planned | — | — | — |
| 36 | road-4 | road | Short as its own project type, with its own start and its own set | planned | — | 0135 | — |
| 37 | road-5 | road | A guard that makes the gap impossible to hide | landed | — | 0157 | — |
| 38 | mobile-shipped | mobile | The native mobile shell, rows 1, 2, 3, 5 and 7 | landed | — | 0110 | — |
| 39 | mobile-8 | mobile | Tablet follow-on, the medium tier on the same breakpoint machinery | planned | — | 0110 | — |
| 40 | pencil | pencil | Apple Pencil in English and Arabic, and hardware gestures in the browser | planned | — | — | 2026-08-30 |
| 41 | web-shipped | website | The public website, rows 0, 1, 2, 3 and 5 | landed | — | 0151 | — |
| 42 | web-4 | website | Assets: the screenshot pipeline and Satori OG with a bilingual RTL template | planned | — | 0151 | — |
| 43 | web-6 | website | The owner's copy pass and the real browsable sample | planned | — | 0151 | — |
| 44 | web-7 | website | The Arabic release: the /ar/ tree, ARABIC_LIVE, the parity gate in parity mode | planned | — | 0151 | — |
| 45 | W-P7 | owner | The P7 rundown view, a table whose placement is the owner's call | waiting | No §A row yet; a read lens or the Shelf | — | — |
| 46 | W-P9 | owner | The P9 seed shape: blank sections or the guided skeleton | waiting | No §A row yet; blank or guided seeding | 0026 0097 | — |
| 47 | W-A11 | owner | The Shelf to Panel rename | waiting | A11: Panel already names a dock | — | — |
| 48 | W-A10 | owner | Claim and disclosure (PUB-008) and the command effect-labels | waiting | A10: two deferred build items | — | — |
| 49 | W-A1 | owner | The Properties dock material pass | waiting | A1: the dock wears the wrong material | — | — |
| 50 | W-A2 | owner | Skim and Coverage as one columned overview | waiting | A2: one columned overview or two lenses | — | — |
| 51 | W-A12 | owner | Verify the first-pass Arabic strings, three catalogs | waiting | A12: one native-speaker pass | — | — |
| 52 | W-A8 | owner | Teleprompter view options, three follow-ups still live | waiting | A8: three follow-ups after the build | 0083 0084 | — |
| 53 | W-A15 | owner | The license posture and the copyright name | waiting | A15: the owner may override the research | 0117 | — |
| 54 | D-rhythm | debt | RhythmTab placement follow-up, grounded on ProWritingAid | planned | — | — | — |
| 55 | D-B5 | debt | The two floating-menu positioners | planned | — | — | — |
| 56 | D-B7h | debt | The two where-am-I disagreements | planned | — | — | — |
| 57 | D-B6 | debt | The accessibility-guarding gaps | planned | — | — | — |
| 58 | D-B1 | debt | Open-document lag, a human-only check that needs a real clock | planned | — | — | — |
| 59 | D-B12 | debt | Firefox scatters per-key Arabic typing in the canvas | planned | — | 0126 | — |
| 60 | D-B19 | debt | The two bounded churn sites the memory phase named and left | planned | — | 0153 | — |
| 61 | D-B3 | debt | Enter on Lock draft, pressed by the real-browser suite | landed | — | 0126 | — |
| 62 | AR1 | arabic | Arabic caption norms as pack data, from a published timed-text specification | planned | — | 0163 | — |
| 63 | AR2 | arabic | Arabic word lists for the five English-only checks | deviated | Cliché and Filter word stay empty on purpose, with both reasons in the code | 0171 | 2026-09-04 |
| 64 | AR3 | arabic | The Arabic sentence abbreviation list | planned | — | 0163 | — |
| 65 | AR4 | arabic | ʿarūḍ as a craft method, and the per-project-type gate craft lacks | planned | — | 0163 | — |
| 66 | AR5 | arabic | A prompter reading face and size per language | planned | — | 0163 | — |
| 67 | AR6 AR8 AR9 | arabic | Lexical orthography help, the Arabic tools a writer runs, paragraph direction | landed | — | 0173 0174 0175 | 2026-09-04 |
| 68 | AR7 | arabic | Automatic diacritization, blocked until a bundled model is acceptable | planned | — | 0163 | — |
| 69 | AR10 | arabic | The findings offer their fix | landed | — | 0176 | 2026-09-04 |
| 70 | AR11 | arabic | A finding you have judged stays judged | landed | — | 0177 | 2026-09-04 |
| 71 | AR12 | arabic | The words this project spells its own way | deviated | The mention index and the term-consistency check, FR-U184 and FR-U185 | 0186 | 2026-09-04 |
| 72 | P34-read | phase-3/4 | Read-aloud preview, the cold read, with the typeset lenses beside it | planned | — | — | — |
| 73 | P34-docx | phase-3/4 | DOCX round-trip, export and import | deviated | Cross-panel drag-to-link, the open half of where each fact came from | 0143 0179 | 2026-09-04 |
| 74 | P34-brief | phase-3/4 | Reclaimed: a piece-prep brief | planned | — | 0009 | — |
| 75 | P34-title | phase-3/4 | Reclaimed: a title and hook pack with thumbnail text and a length meter | planned | — | 0009 | — |
| 76 | P34-voice | phase-3/4 | Reclaimed: a sensitivity and voice-guide check against your own list | planned | — | 0009 | — |
| 77 | P34-motif | phase-3/4 | Reclaimed: a motif and callback tracker with rest rules | planned | — | 0009 | — |
| 78 | P34-source | phase-3/4 | Reclaimed: light sourcing-status labels, provenance and never a verdict | planned | — | 0009 | — |
| 79 | P34-names | phase-3/4 | Names and terms: the mention index and the curation half | deviated | One page per name with its mentions, and merging entries; FR-U184, FR-U185 | 0186 | 2026-09-04 |
| 80 | P34-craft | phase-3/4 | The remaining craft instruments | landed | — | 0187 | 2026-09-04 |
| 81 | P34-quote | phase-3/4 | Arabic depth: exact-quote protection | planned | — | — | — |
| 82 | P34-ledger | phase-3/4 | Arabic depth: the lexicon's consistency ledger | planned | — | 0186 | — |
| 83 | P34-dialect | phase-3/4 | Arabic depth: dialect and register profiles with a validation gate | planned | — | 0067 | — |
| 84 | P34-typing | phase-3/4 | Arabic depth: the Arabic-typing qualification check | planned | — | — | — |
| 85 | P34-tashkeel | phase-3/4 | Arabic depth: the tashkeel overlay, FR-U248 | planned | — | — | — |
| 86 | P34-digits | phase-3/4 | Arabic depth: digit profiles, FR-U271 | planned | — | — | — |
| 87 | P34-dub | phase-3/4 | Dubbing-script export: a timed speaker, source and translation table toward DAPT | planned | — | — | — |
| 88 | P34-attest | phase-3/4 | A protected original with an attested translation | planned | — | — | — |
| 89 | L1 | later | The script as linked material beside a derived document | planned | — | 0020 | — |
| 90 | L2 | later | Series and episode management across projects | planned | — | — | — |
| 91 | L3 | later | Sponsor-version diffs on the shipped compare engine | planned | — | — | — |
| 92 | L4 | later | A filming-day checklist derived from the shot list | planned | — | — | — |
| 93 | L5 | later | A delta saying what changed since the editor's zip | planned | — | — | — |
| 94 | L6 | later | The invisible-character inspector, FR-U272 | planned | — | — | — |
| 95 | L7 | later | The idea inbox, FR-U011 | planned | — | — | — |
| 96 | L8 | later | Other project types past the five the Charter names, the podcast run-of-show | planned | — | — | — |
| 97 | L9 | later | Multi-destination packaging | planned | — | — | — |
| 98 | L10 | later | Bilingual chrome, FR-U216 | planned | — | — | — |
| 99 | L11 | later | Replacing the fiction-ported runtime multipliers | planned | — | — | — |
| 100 | L12 | later | The copywriting coherence graph, after the family's first surfaces | planned | — | — | — |
| 101 | show | show | The separate show product, Deewan, lives in its own repository | landed | — | 0001 | 2026-08-20 |

## How this stays honest

Every idea is named in a row or it is not adopted; a complementary pair ships together or an ADR cuts it (ADR 0008).
Out and said once, so it never enters the table (ADR 0202, part 2 §3): scores and grades of any kind, text generation, live search and competitor scraping, rendering a sent email across real clients, the publish-time swap of dynamic text, sending, scheduling, bidding, A/B measurement, and the AI reel-candidate finder.
The recovered inventory is [`FEATURE-REGISTER.md`](FEATURE-REGISTER.md) (ADR 0018); run `pnpm run studio:feature-register` when it or this file changes.
The 2026-08-29 census of everything deferred or left open is [`reference/unbuilt-inventory-2026-08-29.md`](reference/unbuilt-inventory-2026-08-29.md); `records.test.ts` holds this file to its byte budget.
The evidence the road's later rows rest on: the writer clusters beyond the Charter's five formats, [`the-studio-tomorrow/writer-clusters-mapped-and-unmapped.md`](the-studio-tomorrow/writer-clusters-mapped-and-unmapped.md) with its raw passes in [`the-studio-tomorrow/research-raw/INDEX.md`](the-studio-tomorrow/research-raw/INDEX.md), and the bottom shelf, [`the-studio-tomorrow/bottom-panels-across-studios.md`](the-studio-tomorrow/bottom-panels-across-studios.md) and [`the-studio-tomorrow/bottom-shelf-candidates-2026-08-21.md`](the-studio-tomorrow/bottom-shelf-candidates-2026-08-21.md). R3 moves these pointers to `reference/INDEX.md`.
