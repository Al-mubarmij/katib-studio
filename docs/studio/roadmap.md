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
| 7 | C1 | copywriting | The ad set, the Ad-Variant Matrix | landed | — | 0201 0202 0206 0233 | 2026-09-12 |
| 8 | T1 | together | Shared projects: a writer signs in, shares a project to the studio's server, and a team works in it in the same studio, live, with roles, saving as it changes and a history | active | S-1 the grounding landed, the owner's checkpoint passed, S-2 accounts, S-3 the project server and S-4 sign-in, S-5 sharing and S-6a working live and S-6b people and roles and S-7 version history and S-8 members and S-9 comment emails and S-10 the old pieces removed landed; Stop sharing removed as invented; ADR 0237's guard landed (C-0); the account setup recorded and rebuilt (C-1, C-2), S-12 one project on the server, S-12b what it left out and S-18 the invitation's path from its journey record landed; S-15 emails and notifications, S-13 link visitors, S-14 version history in Docs' shape and S-16 presence, requests and words and S-17 suggestions landed 2026-10-16; ROLES, a role's limits on every control, landed 2026-12-24; ADR 0237's C-3 and C-4 landed; then S-11 the walk; S-2 to S-17 and S-12b (ADR 0236 §6); S-10 removed the co-writing link; sign-in open to everyone on the owner's ruling of 2026-09-24; T1-6's grounding and T1-8's storage door carry over | 0234 0235 0236 0237 | 2026-09-25 |
| 9 | G | service | Running the service: a version on the wire, told when the server fails, a restore that has been tried, limits on use, every passage in its language (G-1 to G-5) | active | G-1 to G-5 landed (G-4 on 2026-10-16); the copy buckets, the key and the first rehearsal of the runbook wait on the owner (A30), before S-11's walk | 0240 | 2026-10-16 |
| 10 | road-0b | road | The reader's link: whoever opens it reads the hand-off page and leaves notes that come back | landed | L-1 the server, L-2 the studio's side, L-3 the comments back and L-4 the breach runbook and the live walk landed (L-2 to L-4 on 2026-10-16); the runbook's four gaps are named, none built | 0234 0235 | 2026-10-16 |
| 11 | I | studio | The studio's own instruments: the running order, the production board, the series, the recording step, the review round, the breakdown, the project's bin, the written formats' packages, the video's last screen and second language, the marker index and cue lines, drag between surfaces (I-1 to I-11) | waiting | The owner's go on ADR 0239; I-1 and I-2 first, with the podcast's P-1 to P-3 | 0239 | 2026-09-25 |
| 12 | C2 | copywriting | The web page, the Section-Stack | deviated | The responsive page frame, now designed with the ways in (`reference/web-page-design-2026-12-25.md`) and waiting for the owner's go (A31); the five typed sections and the paginated page shipped | 0202 0210 | 2026-12-25 |
| 13 | T0 | together | The same project open twice: the second tab knows, and a save that would overwrite newer work stops and says so | landed | For a project kept on this device; a project on the account is live in every tab | 0234 0256 | 2026-10-16 |
| 14 | C3 | copywriting | The email and its sequence, the Email-Sequence Builder | deviated | The inbox row and the timeline shelf; the sequence node and its days shipped | 0202 0205 | 2026-09-05 |
| 15 | C4 | copywriting | The product-copy grid, the Microcopy Grid | deviated | The key-to-string table; keyed sections and the keyed export shipped | 0202 0212 | 2026-09-05 |
| 16 | C5 | copywriting | The name and the tagline, the Naming and Tagline Studio | deviated | The gallery with its shortlist tray; one candidate per line on the canvas shipped | 0202 0207 | 2026-09-05 |
| 17 | C6 | copywriting | The load-bearing line, the Line and Fragment Bench | deviated | The bench and the canonical-plus-variants link; the lines and their takes shipped | 0202 0214 | 2026-09-05 |
| 18 | C7 | copywriting | The long sales page, the Long Sales-Page Editor | deviated | The ribbon, the framework rail, the page frame; blocks and awareness lane shipped | 0202 0216 | 2026-09-05 |
| 19 | C8 | copywriting | The design-copy canvas: a safe-zone frame with a copy slot | planned | — | 0025 | — |
| 20 | M1 | copywriting | The campaign that knows itself | landed | — | 0193 | 2026-09-04 |
| 21 | M2 | copywriting | Promise pairs across documents | landed | — | 0193 | 2026-09-04 |
| 22 | M3 | copywriting | Claims carried by their proof | landed | — | 0193 | 2026-09-04 |
| 23 | M4 | copywriting | The reader's own words, on the same material seam | planned | — | — | — |
| 24 | M5 | copywriting | The slot and its published cap | landed | — | 0208 | 2026-09-04 |
| 25 | M6 | copywriting | Options with their reasons, the Take and variant primitive | landed | — | 0194 | 2026-09-04 |
| 26 | M7 | copywriting | The version panel and the change note | deviated | The History field and the hand-off pass-through are the next M7 unit | 0198 | 2026-09-04 |
| 27 | M8 | copywriting | The reader's rungs and the ten copy structures | deviated | The awareness ribbon and the framework rail over the writing, which C7 holds | 0192 | 2026-09-04 |
| 28 | M9 | copywriting | The skim and the first five seconds, C2's preview declaration | planned | — | — | — |
| 29 | M10 | copywriting | Mandatories and disclosure, as lenses declared per pack | landed | — | 0191 | 2026-09-04 |
| 30 | M11 | copywriting | The Arabic as its own write | deviated | The bilingual deck page, the .docx and print halves, the per-language cap | 0203 0213 | 2026-09-05 |
| 31 | M12 | copywriting | The deck, its missing-list and its packs | landed | — | 0195 0209 | 2026-09-05 |
| 32 | M13 | copywriting | The sequence's send calendar, C3's cadence spacing | planned | — | — | — |
| 33 | M14 | copywriting | The naming and tagline surface; sound devices marked by hand, never scored | landed | — | 0207 | 2026-09-05 |
| 34 | M15 | copywriting | Cross-project reuse (decided at C5), review states, a paid pre-launch panel | planned | — | — | — |
| 35 | road-seam | road | The seam under every row: capability follows the document | landed | — | 0169 | 2026-09-04 |
| 36 | road-0 | road | The first copywriting project type, the Campaign, unit 1 | landed | — | 0158 | 2026-09-03 |
| 37 | T2 | together | A shared space: a team opens one project, and login unlocks that alone | absorbed | Into T1 by ADR 0236 | 0234 0236 | 2026-09-23 |
| 38 | road-1 | road | Newsletter: subject and preheader, a plain-text part, a send-ready export | absorbed | C3, the email and its sequence | 0202 | 2026-09-05 |
| 39 | road-2 | road | Article: description and SEO fields, pull quotes, image slots, CMS-ready export | planned | — | — | — |
| 40 | road-3 | road | Social thread: per-post length against the published limit, media slots, export | planned | — | — | — |
| 41 | road-4 | road | Short as its own project type, with its own start and its own set | planned | — | 0135 | — |
| 42 | road-5 | road | A guard that makes the gap impossible to hide | landed | — | 0157 | — |
| 43 | mobile-shipped | mobile | The native mobile shell, rows 1, 2, 3, 5 and 7 | landed | — | 0110 | — |
| 44 | PH | mobile | The phone and tablet studio: the phone apps' shape, the page on a phone, the instruments on a phone | active | the tablet designed whole 2026-10-09 (reference/tablet-design-2026-10-09/), built as T1 to T4, T1 (the arrangement and bars), T2 (the docks), T3 (typing) and T4 (touch on the tree) landed 2026-10-09, T5 (the sidebar over the page, on the owner's iPad word) 2026-10-17, the device walk waits on the owner; PH-0, PH-1 and PH-2's first steps landed 2026-09-26; the wall lifted 2026-09-26; the owner approved the whole phone design 2026-09-26 (reference/phone-design-2026-09-26/); P0, the phone's parts, P1A, the Library, P1B, the project's screen, P1C, the document's screen, and P3A, the deliverables, landed 2026-09-27; P2B, comments, P3B, on-screen text and quote cards, P1D, the bar on the keyboard, P1E, the windows, P2A, the Outline and Word count, P3C, Packaging, P3D, Hand off, P2C, Properties, P3E, the Brief, and P2D, Review writing, and P2G, materials, landed 2026-09-28; P2E, the full screens (Teleprompter, Preview, Side by side), and P3F, names, keywords and a Campaign's sequence, landed 2026-10-09; P2F, Version history and Cuts, landed 2026-10-09 | 0247 0110 0150 | 2026-09-26 |
| 45 | ACCT | together | A writer's projects kept on their account: signed in, every project lives on the studio's server, opens on every device and saves as it changes; the backup and recovery warnings go | active | grounded and decided 2026-09-26 (ADR 0248); G-2, ACCT-0, ACCT-4, ACCT-1, ACCT-2, COST-1 (typing reaches the server in batches) COST-2 (the limits re-sized, ADR 0249), MB-3 (a material's files on the server), ACCT-6 (every project on every device), ACCT-9 (the site's texts), ACCT-3 (the move at sign-in), ACCT-5 (saving by where the project lives, with the phone's P1F), ACCT-7 (room on the account) and ACCT-8 (deleting the account, with its export) landed; the walk with two devices closes it | 0248 0249 0236 0240 0244 0011 | 2026-09-26 |
| 46 | pencil | pencil | Apple Pencil in English and Arabic, and hardware gestures in the browser | active | researched and decided 2026-10-09: handwriting is the iPad's Scribble, kept clear; PEN-1 and PEN-2 landed 2026-10-09; the owner's iPad walk 2026-10-16: Arabic works from Scribble's own language, a scratch-out spilled into the heading; PEN-3 landed 2026-10-16 (the gaps split); the instruments beyond the default held by the owner 2026-10-17 ("i'm not impressed, hold them for now"; `reference/pencil-novelty-discovery-2026-10-16.md`) | 0252 | 2026-08-30 |
| 47 | web-shipped | website | The public website, rows 0, 1, 2, 3 and 5 | landed | — | 0151 | — |
| 48 | web-4 | website | Assets: the screenshot pipeline and Satori OG with a bilingual RTL template | landed | — | 0151 | 2026-10-09 |
| 49 | web-6 | website | The owner's copy pass and the real browsable sample | planned | — | 0151 | — |
| 50 | web-7 | website | The Arabic release: the /ar/ tree, ARABIC_LIVE, the parity gate in parity mode | planned | — | 0151 | — |
| 51 | W-P7 | owner | The P7 rundown view, a table whose placement is the owner's call | waiting | No §A row yet; a read lens or the Shelf | — | — |
| 52 | W-P9 | owner | The P9 seed shape: blank sections or the guided skeleton | waiting | No §A row yet; blank or guided seeding | 0026 0097 | — |
| 53 | W-A11 | owner | The Shelf to Panel rename | waiting | A11: Panel already names a dock | — | — |
| 54 | W-A10 | owner | Claim and disclosure (PUB-008) and the command effect-labels | waiting | A10: two deferred build items | — | — |
| 55 | W-A1 | owner | The Properties dock material pass | waiting | A1: the dock wears the wrong material | — | — |
| 56 | W-A2 | desk | Skim and Coverage as one overview with columns | landed | the Outline; the phone's is P2A | 0250 | 2026-09-27 |
| 57 | W-A12 | owner | Verify the first-pass Arabic strings, three catalogs | waiting | A12: one native-speaker pass | — | — |
| 58 | W-A8 | owner | Teleprompter view options, two follow-ups still live | waiting | A8: the accessibility font and the default reading theme; the clipped gear menu fixed 2026-12-23 | 0083 0084 | — |
| 59 | W-A15 | owner | The license posture and the copyright name | waiting | A15: the owner may override the research | 0117 | — |
| 60 | D-rhythm | debt | RhythmTab placement follow-up, grounded on ProWritingAid | planned | — | — | — |
| 61 | D-B5 | debt | The two floating-menu positioners | landed | One positioner places every floating surface; another fails the pattern guard | 0046 0047 | 2026-10-09 |
| 62 | D-B7h | debt | The two where-am-I disagreements | planned | — | — | — |
| 63 | D-B6 | debt | The accessibility-guarding gaps | landed | The tree, the dialog and the live region each have a row in the pattern guard | 0046 0124 | 2026-10-09 |
| 64 | D-B1 | debt | Open-document lag, a human-only check that needs a real clock | planned | — | — | — |
| 65 | D-B12 | debt | Firefox scatters per-key Arabic typing in the canvas | landed | — | 0126 | 2026-10-09 |
| 66 | D-B19 | debt | The two bounded churn sites the memory phase named and left | landed | A menu row's `run` is made once; an untouched section's marks are not normalised on a keystroke | 0153 | 2026-10-09 |
| 67 | D-B3 | debt | Enter on Lock draft, pressed by the real-browser suite | landed | — | 0126 | — |
| 68 | AR1 | arabic | Arabic caption norms as pack data, from a published timed-text specification | landed | — | 0163 0255 | 2026-10-09 |
| 69 | AR2 | arabic | Arabic word lists for the five English-only checks | deviated | Cliché and Filter word stay empty on purpose, with both reasons in the code | 0171 | 2026-09-04 |
| 70 | AR3 | arabic | The Arabic sentence abbreviation list | deviated | The caption draft reads the list; the teleprompter, Rhythm, the sentence constraints and the opening line wait on room in the start's 345 kB | 0163 0251 | 2026-10-09 |
| 71 | AR4 | arabic | ʿarūḍ as a craft method, and the per-project-type gate craft lacks | planned | — | 0163 | — |
| 72 | AR5 | arabic | A prompter reading face and size per language | landed | grounded 2026-10-17 (`reference/video-depth-phase-grounding-2026-10-17.md`); VD-10 landed 2026-12-24: a font and a size for Arabic and for English in the Teleprompter's settings, on desk and phone (ADR 0257) | 0257 | 2026-12-24 |
| 73 | AR6 AR8 AR9 | arabic | Lexical orthography help, the Arabic tools a writer runs, paragraph direction | landed | — | 0173 0174 0175 | 2026-09-04 |
| 74 | AR7 | arabic | Automatic diacritization, blocked until a bundled model is acceptable | planned | — | 0163 | — |
| 75 | AR10 | arabic | The findings offer their fix | landed | — | 0176 | 2026-09-04 |
| 76 | AR11 | arabic | A finding you have judged stays judged | landed | — | 0177 | 2026-09-04 |
| 77 | AR12 | arabic | The words this project spells its own way | absorbed | Into P34-names (VD-2, VD-3) and P34-ledger (VD-4) by ADR 0257; FR-U184 and FR-U185 | 0186 0257 | 2026-09-04 |
| 78 | P34-read | phase-3/4 | Read-aloud preview, the cold read, with the typeset lenses beside it | landed | grounded 2026-10-17 (`reference/video-depth-phase-grounding-2026-10-17.md`); VD-7 landed 2026-12-23: View ▸ Read Aloud, on desk and phone. VD-8 landed the same day: Rehearse timings in the Teleprompter, kept as Your read, with Use as my pace. VD-9 landed the same day: Record the read, heard back from each section's facts. VD-11 landed 2026-12-24, and Read Aloud speaks the guide's pronunciations | 0257 | — |
| 79 | P34-docx | phase-3/4 | DOCX round-trip, export and import | landed | grounded 2026-10-17 (`reference/video-depth-phase-grounding-2026-10-17.md`); the open half, VD-21, landed 2026-12-24: words dragged from the source beside the writing onto the page with their link, and a material's row dragged onto a section (ADR 0257) | 0143 0179 0257 | 2026-12-24 |
| 80 | P34-brief | phase-3/4 | Reclaimed: a piece-prep brief | landed | grounded 2026-10-17 (`reference/video-depth-phase-grounding-2026-10-17.md`); VD-20 landed 2026-12-24: Prep sheet on the Brief, on desk and phone, with what the writer's other projects say of the names they tick, printed or as a Word file (ADR 0257) | 0257 | 2026-12-24 |
| 81 | P34-title | phase-3/4 | Reclaimed: a title and hook pack with thumbnail text and a length meter | landed | grounded 2026-10-17 (`reference/video-depth-phase-grounding-2026-10-17.md`); VD-12 landed 2026-12-24: the hook's takes in Packaging with how long each runs beside YouTube's 30 seconds, and an A/B test mark on up to three titles and three thumbnail texts, listed in the hand-off (ADR 0257) | 0257 | 2026-12-24 |
| 82 | P34-voice | phase-3/4 | Reclaimed: a sensitivity and voice-guide check against your own list | landed | grounded 2026-10-17 (`reference/video-depth-phase-grounding-2026-10-17.md`); VD-17 landed 2026-12-25: Words to check on the constraints rack, with the writer's reasons in Review writing, and rules copied from another project (ADR 0257) | 0257 | 2026-12-25 |
| 83 | P34-motif | phase-3/4 | Reclaimed: a motif and callback tracker with rest rules | landed | grounded 2026-10-17 (`reference/video-depth-phase-grounding-2026-10-17.md`); VD-16 landed 2026-12-24: Mark as motif on a phrase, on desk and phone, each use with its time and how long after the last, the writer's own two rules in Review writing, Echo leaving it alone, and a Motifs lane on the Timeline (ADR 0257) | 0257 | 2026-12-24 |
| 84 | P34-source | phase-3/4 | Reclaimed: light sourcing-status labels, provenance and never a verdict | landed | grounded 2026-10-17 (`reference/video-depth-phase-grounding-2026-10-17.md`); VD-15 landed 2026-12-24: Needs a source on the words, on desk and phone, cleared by linking one; a material's kind; what the selected words rest on; and a sources table in the hand-off (ADR 0257) | 0257 | 2026-12-24 |
| 85 | P34-names | phase-3/4 | Names and terms: the mention index and the curation half | landed | grounded 2026-10-17 (`reference/video-depth-phase-grounding-2026-10-17.md`); VD-2 (the page of a name and its places) and VD-3 (merge and split) landed 2026-12-23 (ADR 0257); one name in two forms (VD-4) is P34-ledger; FR-U184 and FR-U185 | 0186 0257 | 2026-12-23 |
| 86 | P34-craft | phase-3/4 | The remaining craft instruments | landed | — | 0187 | 2026-09-04 |
| 87 | P34-quote | phase-3/4 | Arabic depth: exact-quote protection | landed | grounded 2026-10-17 (`reference/video-depth-phase-grounding-2026-10-17.md`); VD-5 landed 2026-12-23: a quote is checked against its source, Restore the source's words or Mark as edited, and what rewrites the page leaves it alone (ADR 0257); a translation on a quote is P34-attest (VD-6) | 0245 0257 | 2026-12-23 |
| 88 | P34-ledger | phase-3/4 | Arabic depth: the lexicon's consistency ledger | landed | grounded 2026-10-17 (`reference/video-depth-phase-grounding-2026-10-17.md`); VD-4 landed 2026-12-23: a name in two forms, Change and Change all, and Spelling variations over every other word (ADR 0257); FR-U192's dialect half is P34-dialect | 0186 0257 | 2026-12-23 |
| 89 | P34-dialect | phase-3/4 | Arabic depth: dialect and register profiles with a validation gate | landed | grounded 2026-10-17 (`reference/video-depth-phase-grounding-2026-10-17.md`); VD-18 landed 2026-12-24: which Arabic a script or a passage is in, Do not check, and the variety as `lang` in every output (ADR 0257) | 0067 0257 | 2026-12-24 |
| 90 | P34-typing | phase-3/4 | Arabic depth: the Arabic-typing qualification check | landed | — | 0257 | 2026-12-23 |
| 91 | P34-tashkeel | phase-3/4 | Arabic depth: the tashkeel overlay, FR-U248 | landed | grounded 2026-10-17 (`reference/video-depth-phase-grounding-2026-10-17.md`); VD-11 landed 2026-12-24: Reading aids in the Teleprompter's settings, on desk and phone, and Read Aloud says the guide's words (ADR 0257). Automatic diacritics are AR7's | 0257 | 2026-12-24 |
| 92 | P34-digits | phase-3/4 | Arabic depth: digit profiles, FR-U271 | landed | grounded 2026-10-17 (`reference/video-depth-phase-grounding-2026-10-17.md`); VD-19 landed 2026-12-24: Numerals and Dates in Hand off, for everything the script becomes (ADR 0257) | 0257 | 2026-12-24 |
| 93 | P34-dub | phase-3/4 | Dubbing-script export: a timed speaker, source and translation table toward DAPT | landed | grounded 2026-10-17 (`reference/video-depth-phase-grounding-2026-10-17.md`); VD-13 landed 2026-12-24: who speaks each shot row, in the shot list and the hand-off; VD-14 landed 2026-12-24: the dubbing script as a table, CSV, Word and a DAPT file for each language, its times said to be estimates and the DAPT file untimed (ADR 0257) | 0257 | 2026-12-24 |
| 94 | P34-attest | phase-3/4 | A protected original with an attested translation | landed | grounded 2026-10-17 (`reference/video-depth-phase-grounding-2026-10-17.md`); VD-6 landed 2026-12-23: a quote's translation, Draft or Attested by name and day, on the card, in that language's captions and in the hand-off (ADR 0257); VD-14 takes the same words for the dubbing script | 0257 | 2026-12-23 |
| 95 | L1 | later | The script as linked material beside a derived document | planned | — | 0020 | — |
| 96 | L2 | later | Series and episode management across projects | planned | — | — | — |
| 97 | L3 | later | Sponsor-version diffs on the shipped compare engine | planned | — | — | — |
| 98 | L4 | later | A filming-day checklist derived from the shot list | planned | — | — | — |
| 99 | L5 | later | A delta saying what changed since the editor's zip | planned | — | — | — |
| 100 | L6 | later | The invisible-character inspector, FR-U272 | planned | — | — | — |
| 101 | L7 | later | The idea inbox, FR-U011 | planned | — | — | — |
| 102 | L8 | later | The podcast project type: a show with its episodes and its own instruments, seven units P-1 to P-7 | active | The first release, P-1 to P-3, designed 2026-12-25 and built as nine commits; P-1a (its data loads with it), P-1b (Said and Length) and P-1c (Episodes) landed; the type is hidden until P-3c. Then P-4 to P-7 | 0238 | 2026-12-25 |
| 103 | L9 | later | Multi-destination packaging | planned | — | — | — |
| 104 | L10 | later | Bilingual chrome, FR-U216 | planned | — | — | — |
| 105 | L11 | later | Replacing the fiction-ported runtime multipliers | planned | — | — | — |
| 106 | L12 | later | The copywriting coherence graph, after the family's first surfaces | planned | — | — | — |
| 107 | L13 | later | Why an invitee's library could not be read ("Sorry, your documents could not be loaded.", hidden 2026-09-28): a failed IndexedDB open or recovery is cached until reload, and one bad record hides the whole library | landed | — | — | 2026-10-09 |
| 108 | show | show | The separate show product, Deewan, lives in its own repository | landed | — | 0001 | 2026-08-20 |

## How this stays honest

Every idea is named in a row or it is not adopted; a complementary pair ships together or an ADR cuts it (ADR 0008).
Out and said once, so it never enters the table (ADR 0202, part 2 §3): scores and grades of any kind, text generation, live search and competitor scraping, rendering a sent email across real clients, the publish-time swap of dynamic text, sending, scheduling, bidding, A/B measurement, and the AI reel-candidate finder.
The recovered inventory is [`FEATURE-REGISTER.md`](FEATURE-REGISTER.md) (ADR 0018); run `pnpm run studio:feature-register` when it or this file changes.
The 2026-08-29 census of everything deferred or left open is [`reference/unbuilt-inventory-2026-08-29.md`](reference/unbuilt-inventory-2026-08-29.md); `records.test.ts` holds this file to its byte budget.
The evidence the road's later rows rest on: the writer clusters beyond the Charter's five formats, [`the-studio-tomorrow/writer-clusters-mapped-and-unmapped.md`](the-studio-tomorrow/writer-clusters-mapped-and-unmapped.md) with its raw passes in [`the-studio-tomorrow/research-raw/INDEX.md`](the-studio-tomorrow/research-raw/INDEX.md), and the bottom shelf, [`the-studio-tomorrow/bottom-panels-across-studios.md`](the-studio-tomorrow/bottom-panels-across-studios.md) and [`the-studio-tomorrow/bottom-shelf-candidates-2026-08-21.md`](the-studio-tomorrow/bottom-shelf-candidates-2026-08-21.md). R3 moves these pointers to `reference/INDEX.md`.
