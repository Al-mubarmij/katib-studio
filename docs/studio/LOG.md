# Log

One line per landed unit, deviation or correction, oldest first.
When this file passes its byte budget its oldest lines move verbatim to `reference/log-<YYYY-MM>.md` in the same commit.
Row is the roadmap row the unit belonged to; Kind is landed, deviated, absorbed, fixed, records, refused or ruled; Commit is the landing commit. A line written inside its own landing commit carries `—`, and `git log --diff-filter=A -- docs/studio/decisions/<ADR>*` finds the hash.
August 2026 is in [`reference/log-2026-08.md`](reference/log-2026-08.md).

| Date | Row | Kind | What | ADR | Commit |
|---|---|---|---|---|---|
| 2026-09-02 | — | records | The destination leads every session, and no file is written without a reader | 0154 | 9b1bfd70 |
| 2026-09-03 | — | records | The copywriters project types | — | 7a43ec96 |
| 2026-09-03 | row 0 | records | The Copywriting family leads the road | — | 01a05a52 |
| 2026-09-03 | — | records | Answered questions leave the live file, and OPEN-QUESTIONS gets a byte budget | 0109 0154 | d2bfc990 |
| 2026-09-03 | — | records | The research index is an index | 0154 | 1f98917b |
| 2026-09-03 | — | records | Research: what working copywriters produce, hand off and use | — | 47fccd76 |
| 2026-09-03 | — | landed | Every record has a reader | 0154 | 1ccf90ae |
| 2026-09-03 | row 0 | records | The copy deck: spec page for the first copywriting project type, for the owner's approval | — | 9309a56e |
| 2026-09-03 | — | records | The copy-deck spec is rejected and archived | — | 948e9ab8 |
| 2026-09-03 | — | records | Research: what a studio for copywriters does, the whole feature landscape | — | 13901a73 |
| 2026-09-03 | — | records | The studio is not a video tool in its own records: the framing sweep | 0155 | 0dec85ed |
| 2026-09-03 | — | fixed | The caption draft is format-true too: ADR 0081's one exemption was wrong | 0156 | 9213be59 |
| 2026-09-03 | row 5 | landed | A Format may declare only a Deliverable Set it can produce | 0157 | e24d7e2a |
| 2026-09-03 | row 0 | landed | The Campaign: the studio's second production kind, and its first that is not a video | 0158 | c1bea871 |
| 2026-09-03 | — | records | ADR 0157's numbering note records the settled numbers | 0157 | 80b21919 |
| 2026-09-03 | — | records | Every research entry records which model wrote it | 0159 | ba1ed616 |
| 2026-09-03 | — | records | GitHub is the working repository, and the gate runs in CI | 0160 | b8f15568 |
| 2026-09-03 | — | fixed | A shot mark no longer turns an Arabic line around | 0058 | 14e32cba |
| 2026-09-03 | — | fixed | The derive menu names the source document, not the video's Script | 0167 | 865f2adf |
| 2026-09-03 | — | fixed | The pronouncer stands where the word is, inline after its word on the prompter | 0161 | bdc885f8 |
| 2026-09-03 | row 0b | records | The cloud hand-off to the editor | — | ecee457b |
| 2026-09-03 | — | landed | A section divides where the writer is reading, and joins back | 0166 | 03a425df |
| 2026-09-03 | — | fixed | The storage label stops being stale, and says what moves it | 0114 | 090ce148 |
| 2026-09-03 | — | landed | Both ends of what a hand-off file times | 0172 | 53802738 |
| 2026-09-03 | — | fixed | Decide the join's chord and the two key refusals | 0166 | 806f840e |
| 2026-09-03 | — | landed | The storage fact has one home, and it is not the status bar | 0162 | f8262477 |
| 2026-09-03 | — | landed | A Material holds every source it rests on, below its text | 0170 | 40b828ce |
| 2026-09-03 | — | fixed | Close three of the four things the scope pass parked | 0161 | 2fb4aa5d |
| 2026-09-03 | — | records | The owner queue gets its own ceiling | 0168 | 2e6c74a5 |
| 2026-09-03 | — | deviated | The copy deck was built green and not adopted; each type gets its own features | 0155 | — |
| 2026-09-04 | — | landed | Capability follows the document, not the project it sits in | 0169 | 658c1797 |
| 2026-09-04 | — | records | Correct ADR 0168's numbering line | 0168 | 40823109 |
| 2026-09-04 | — | landed | The Arabic writing tools: what the script decides, the studio builds | 0163 | 58691db4 |
| 2026-09-04 | — | landed | Ideate carries named, credited question sets, not a bigger deck of cards | 0165 | 91ef69a6 |
| 2026-09-04 | — | fixed | The hand-off page says what language each passage is in (WCAG 2.2 SC 3.1.2) | 0164 | 09965192 |
| 2026-09-04 | — | landed | The list-driven checks read Arabic: the matcher first, then the lists | 0171 | 45d040f3 |
| 2026-09-04 | — | fixed | An Arabic run marked italic renders upright | 0163 | b778e062 |
| 2026-09-04 | — | records | The Arabic lexical resources, audited by licence | 0163 | 07f6e32f |
| 2026-09-04 | row 5 | fixed | The row 5 table names the caption draft as withheld | 0156 0157 | 6f4a32d9 |
| 2026-09-04 | — | fixed | The hand-off language tests pass the Format argument ADR 0156 added | 0156 | 7d3198f5 |
| 2026-09-04 | — | landed | The two Arabic spelling questions a word list can answer, and the two it cannot | 0173 | 6203a6a7 |
| 2026-09-04 | — | fixed | The split-command rows carry the source-role label ADR 0167 added | 0167 | 808971d8 |
| 2026-09-04 | — | landed | The Arabic tools a writer runs, not only reads: six operations, and the three refusals | 0174 | 009d202f |
| 2026-09-04 | — | fixed | The split/join research entry names the model that wrote it | 0159 | 9d030df0 |
| 2026-09-04 | — | landed | Paragraph direction, on the toolbar: the one Arabic control every product puts there | 0175 | 1fe95ddf |
| 2026-09-04 | — | records | The research index goes back to one line per entry | 0154 | 330f7643 |
| 2026-09-04 | — | landed | A Word file comes back in as a document | 0179 | 3bc8091b |
| 2026-09-04 | — | records | ADR 0176: record the second-project-type check against the Campaign | 0176 | e7084efb |
| 2026-09-04 | — | landed | The findings offer their fix, on the row, only where there is exactly one | 0176 | 015ba300 |
| 2026-09-04 | — | landed | Dependency updates arrive from the root, grouped | 0178 | 836b62b8 |
| 2026-09-04 | — | landed | The slot and its published cap | 0177 | 49d07af5 |
| 2026-09-04 | — | landed | A brief usually arrives as a file | 0182 | 6996a247 |
| 2026-09-04 | — | landed | Ideate holds the named methods, taken from their own sources | 0180 | 0474de60 |
| 2026-09-04 | — | fixed | The Arabic-command test context declares the source-role label | 0167 | 6465f035 |
| 2026-09-04 | — | fixed | One lazy chunk for every file import, and a budget row for it | — | 54fcb193 |
| 2026-09-04 | — | landed | A finding you have judged stays judged, at two scopes | 0177 | 820982d6 |
| 2026-09-04 | — | ruled | The owner's launch rulings live in the records, not only in the launch folder | 0181 | e3385988 |
| 2026-09-04 | — | ruled | The language-equality law is the studio's, not only the website's | 0183 | e3385988 |
| 2026-09-04 | — | ruled | The brand is the studio, in both scripts: the identity rule and the Arabic mark | 0184 | e3385988 |
| 2026-09-04 | — | landed | Ideate carries the whole class of ways in, on demand | 0180 | 491df809 |
| 2026-09-04 | — | records | The roadmap's shipped rows go to the archive | 0109 | 3df08ef9 |
| 2026-09-04 | — | records | ADR numbers are claimed before the ADR is written, not guessed at the end | 0185 | c9e858f2 |
| 2026-09-04 | — | fixed | The ledger arbitrates an ADR number collision | 0185 | 54faa152 |
| 2026-09-04 | — | landed | The words this project spells its own way: one list per project, three ways in | 0186 | 4d7852ff |
| 2026-09-04 | — | landed | The four reclaimed craft instruments: why you started, parked worries, the takes | 0187 | 643dddf0 |
| 2026-09-04 | — | fixed | An ADR number collision fails one build, not every build | 0185 | 4870a288 |
| 2026-09-04 | — | landed | What the studio downloads before the writer chooses anything | 0188 | 0e116dbe |
| 2026-09-04 | — | fixed | The window gives the keyboard back where it came from, on the first open too | 0189 | ce1ee86a |
| 2026-09-04 | — | fixed | The project file arrives when a file is being made or read, not when the studio opens | 0190 | 394f8e3c |
| 2026-09-04 | — | records | §B25's summary line matches its closed items | 0190 | 4fe1a1d7 |
| 2026-09-04 | — | fixed | The tutorial arrives when a writer opens it | 0196 | 45406171 |
| 2026-09-04 | M12 | landed | The copy deck grows up: the note that goes out, the missing-list, and three packs | 0195 | 4c44bc85 |
| 2026-09-04 | — | fixed | Preferences arrives when a writer opens it, now that the keyboard comes back | 0197 | 6c64d6ed |
| 2026-09-04 | — | records | ADR 0195's size numbers are the merged head's, and the local test note | 0195 | 8d53a80c |
| 2026-09-04 | M10 | landed | Checks are declared per Format, and copy's own checks arrive | 0191 | 0647aac6 |
| 2026-09-04 | M6 | landed | Options carry their reasons, and the lines you kept come back on their slot | 0194 | ad5e8d3f |
| 2026-09-04 | — | fixed | The backup-engine test waits for the write, not for a tick | — | 0a9a7a21 |
| 2026-09-04 | M8 | landed | The reader in the brief, and the copy structures that read it | 0192 | caf726c2 |
| 2026-09-04 | M1 | landed | Findings that read the whole job: the campaign that knows itself | 0193 | ed32e372 |
| 2026-09-04 | — | landed | The browser suite reads the platform's own keys and extractor | — | 513dcf6d |
| 2026-09-04 | M7 | landed | The version panel and the change note | 0198 | f1b3df59 |
| 2026-09-04 | — | fixed | Type the version-panel test fixture as PublishVersionPanel | — | 77e399ff |
| 2026-09-04 | row 5 | deviated | The caption draft was exempted from format-true sets; the exemption was wrong | 0081 0156 | — |
| 2026-09-04 | M8 | deviated | Half built as a brief field and a craft reorder; the ribbon and rail are left | 0192 | — |
| 2026-09-04 | AR2 | deviated | Three of the five lists shipped; Cliche and Filter word stay empty on purpose | 0171 | — |
| 2026-09-04 | AR12 | deviated | Agreed spellings shipped; the mention index and term-consistency check are left | 0186 | — |
| 2026-09-04 | P34-docx | deviated | Both DOCX halves shipped; cross-panel drag-to-link is left | 0179 | — |
| 2026-09-04 | P34-names | deviated | The agreed-spelling third shipped; the mention index and curation are left | 0186 | — |
| 2026-09-05 | — | fixed | Align PWA storage acceptance with the shipped flow | 0126 0162 | 8c5ccff9 |
| 2026-09-05 | — | landed | The Library belongs to the Studio workspace (reverted by ADR 0201) | 0199 | 972784cd |
| 2026-09-05 | — | landed | Ad-Variant Matrix across platforms (reverted by ADR 0201) | 0200 | 8dee9c75 |
| 2026-09-05 | — | refused | Back out the Ad-Variant Matrix project type | 0200 0201 | 5b74e4c7 |
| 2026-09-05 | — | refused | Restore the Library front door | 0199 0201 | 36b41518 |
| 2026-09-05 | C1 | refused | Two surfaces go back, and what a rebuild owes | 0201 | 29169e01 |
| 2026-09-05 | — | records | The copywriting road is the eight surfaces, not the fourteen mechanisms | 0202 | 751d841b |
| 2026-09-05 | — | fixed | Renaming a project where one press already opens it | 0204 | 14747e30 |
| 2026-09-05 | — | landed | The writer writes the change note, and the folder prints it | 0198 | a5eb421a |
| 2026-09-05 | C5 | landed | Naming and taglines, as a Campaign deliverable | 0207 | aad57e53 |
| 2026-09-05 | C1 | landed | The ad set is a campaign asset, cut from the Message | 0206 | d6ad62ac |
| 2026-09-05 | C3 | landed | The email sequence: the order, the gap, and the reason | 0205 | 0bfed8a5 |
| 2026-09-05 | M5 | landed | The slot and its published cap: one fact in three spellings | 0208 | 9cd86b4c |
| 2026-09-05 | — | records | Keep research/INDEX.md inside its budget by archiving, not thinning | — | e34aa04d |
| 2026-09-05 | M11 | landed | Both languages leave the studio, and a check that reads the pair | 0203 | 7b7a7751 |
| 2026-09-05 | M12 | landed | The note goes out in the Word file and the PDF too | 0209 | eaf90114 |
| 2026-09-05 | — | fixed | The ADR-number guard reads a stacked branch's merged base | 0185 | 913f93bb |
| 2026-09-05 | — | records | The ad set walked again on the merged base | 0206 | fab188d5 |
| 2026-09-05 | C2 | landed | The web page is the campaign section stack | 0210 | 9222378e |
| 2026-09-05 | C6 | landed | The load-bearing line, and its lengths | 0214 | 61009063 |
| 2026-09-05 | C2 | fixed | The landing page is a campaign asset, and there is nothing honest to draw | 0211 | 17ff976f |
| 2026-09-05 | — | fixed | The new fixture answers main's StudioDocument timestamps | — | c5a66d34 |
| 2026-09-05 | — | records | The walkthrough's deck pass, re-run after ADR 0195 landed | 0195 | 0f9cb489 |
| 2026-09-05 | — | fixed | ADR 0210 §4 describes the landing page that was actually built | 0210 0211 | d5f128e6 |
| 2026-09-05 | — | records | Say where ADR 0211 and ADR 0210 disagree, with the evidence | 0210 0211 | 02826a8e |
| 2026-09-05 | — | landed | A campaign has deliverables of its own, and the profile says what a kind does not have | 0213 | 5336a6db |
| 2026-09-05 | C4 | landed | The product-copy grid, as keyed strings in a campaign | 0212 | 70a3d770 |
| 2026-09-05 | — | fixed | ADR 0210 §4 takes ADR 0211 §8's grounds, and a stale guard goes | 0210 0211 | 3531d75a |
| 2026-09-05 | — | fixed | The line sheet declares its checks | 0191 | 587e7f4f |
| 2026-09-05 | — | fixed | The web page declares its checks, and drops Coverage | 0191 | 00020aa9 |
| 2026-09-05 | — | landed | The ad set declares its checks | 0191 0206 | 8dc9094c |
| 2026-09-05 | — | fixed | The Naming sheet declares its checks | 0191 0207 | d3d34842 |
| 2026-09-05 | — | fixed | Hand off says which documents come from their last save | 0217 | 59c4e87d |
| 2026-09-05 | — | landed | The Strings sheet declares its own checks | 0191 0212 | df462e66 |
| 2026-09-05 | row 5 | records | Keep roadmap.md under its byte budget by archiving row 5 | — | 054e0815 |
| 2026-09-05 | — | fixed | The reading estimate shows only where the Format states a pace | 0215 | f9b0bf85 |
| 2026-09-05 | C7 | landed | The long sales page, and the rung a block is written for | 0216 | cb6f44bd |
| 2026-09-05 | — | records | Link the ADR 0215 look-pass from its ADR | 0215 | 2de5aeb8 |
| 2026-09-05 | — | fixed | A delivery's section headings are in the delivery's language | 0219 | 8905f059 |
| 2026-09-05 | — | fixed | Hand off ticks only what is there | 0218 | adfcacf4 |
| 2026-09-05 | — | fixed | The craft drawer's AIDA and ACCA credits say formula, not sequence | 0205 | 61536052 |
| 2026-09-05 | — | fixed | The every-JS-chunk budget re-measured after eighteen units landed at once | 0129 | 40b21596 |
| 2026-09-05 | — | records | The working repository is local again, and GitHub is the backup | 0220 | debe80d2 |
| 2026-09-05 | — | records | The seven copywriting rows go back to open, on the owner read of the app | — | 6fa96910 |
| 2026-09-05 | — | records | NOW names the next unit as the copywriter whole kit, in copy own instruments | — | 9bd4f754 |
| 2026-09-05 | — | records | The copywriter's kit is measured by what a copywriter does, never by what the video type | 0202 | 556401d5 |
| 2026-09-05 | — | records | The Copywriter Studio, planned whole as if the studio were empty: part 5 | — | 2e232d2d |
| 2026-09-05 | — | records | Part 5 puts the Rule-of-One header and the altitude in what surrounds the writer | — | 05b7235c |
| 2026-09-05 | C2 | deviated | ADR 0211 and ADR 0210 disagree on what the landing page is; the evidence is recorded | 0210 0211 | — |
| 2026-09-05 | C1 | deviated | The data half shipped, the surface did not; the remainder stays in the roadmap row | 0202 0206 | — |
| 2026-09-05 | C2 | deviated | The data half shipped, the surface did not; the remainder stays in the roadmap row | 0202 0210 | — |
| 2026-09-05 | C3 | deviated | The data half shipped, the surface did not; the remainder stays in the roadmap row | 0202 0205 | — |
| 2026-09-05 | C4 | deviated | The data half shipped, the surface did not; the remainder stays in the roadmap row | 0202 0212 | — |
| 2026-09-05 | C5 | deviated | The data half shipped, the surface did not; the remainder stays in the roadmap row | 0202 0207 | — |
| 2026-09-05 | C6 | deviated | The data half shipped, the surface did not; the remainder stays in the roadmap row | 0202 0214 | — |
| 2026-09-05 | C7 | deviated | The data half shipped, the surface did not; the remainder stays in the roadmap row | 0202 0216 | — |
| 2026-09-05 | M7 | deviated | Landed in part: the History field and the hand-off pass-through are the next unit | 0198 | — |
| 2026-09-05 | M11 | deviated | Shipped in part: the bilingual deck page and the per-language cap stay open | 0203 | — |
| 2026-09-05 | road-1 | absorbed | Newsletter is absorbed into C3; the Format is untouched, the row folds | 0202 | — |
| 2026-09-05 | M4 | deviated | Not started, and no branch carried it | 0202 | — |
| 2026-09-05 | M9 | deviated | Not started; the five-second-test practice is not in the corpus yet | 0202 | — |
| 2026-09-05 | M13 | deviated | The send calendar is not started, and no branch carried it | 0205 | — |
| 2026-09-05 | M15 | deviated | Cross-project reuse, review states and a pre-launch panel each need a decision first | 0202 | — |
| 2026-09-06 | — | records | The discovery hand-off: part 6, the brief for the next session of research agents | — | c52ab95f |
| 2026-09-06 | — | records | The copywriting discovery pass: five research entries, and the atlas swept for copy | — | 0e94821a |
| 2026-09-11 | R1 | records | The record is a hierarchy: law, NOW, the log, the roadmap table, the registers | 0221 0222 | — |
| 2026-09-11 | R4 | records | The 360 bundle counts five research passes; the Facebook handle caveat stated once | 0221 | — |
| 2026-09-11 | R5 | records | Memory: 55 files to 33, old-Deewan and repository duplicates gone, index rebuilt | 0221 | — |
| 2026-09-11 | R3 | records | Reference indexed by genre, 160 rows; thirteen files archived; eleven banners | 0221 | — |
| 2026-09-11 | R2 | records | Supersession written back in 21 ADRs, six Decision sections current, README one line each | 0221 | — |
| 2026-09-11 | C0 | ruled | A24: originality out, claim wording in at the wording line, a brief fact in, the blueprint to M15 | 0223 | — |
| 2026-09-11 | C0 | records | C0 planned as six instruments from a 52-operation harvest and a grounding of 39 shipped controls | 0223 | — |
| 2026-09-11 | C0 | landed | Instrument 6: a Pillar's carriers listed in the Inspector before the cut; the cut already shipped | 0224 | — |
| 2026-09-11 | C0 | landed | Instrument 4: a word in Names and terms renamed in every document of the job, with the where-list | 0225 | — |
| 2026-09-11 | C0 | landed | Instrument 5: a wording rule with its reason, on the job, fires in every document; the campaign seeds one | 0227 | — |
| 2026-09-11 | C0 | landed | Instrument 1: the brief struck to one of three aims, pinned; the read-back page with its confirmed date | 0226 | — |
| 2026-09-11 | C0 | landed | Instrument 2, piece one: a passage in a material carries a keyword before any draft; the picker is the shipped keyword field | 0228 | — |
| 2026-09-11 | C0 | landed | Instrument 2, piece two: the Keywords board over the job, every place under each keyword; a keyword renamed, or merged into another, in every document | 0229 | — |
| 2026-09-12 | C0 | landed | Instrument 2, piece three: a source passage inserted into the writing from the reader, verbatim, already linked to its source, one undo step; instrument 2 whole | 0230 | — |
| 2026-09-12 | C0 | landed | Instrument 3, unit one: a second Message from the same brief, one named as the one in the hand-off, the others set aside and brought back; the skeleton verified shipped; ADR 0158 amended | 0231 | — |
| 2026-09-12 | C0 | landed | Instrument 3, unit two: Side by side, a seventh read lens; the job's Messages column by column, aligned by role, the one in the hand-off chosen at the column head with a line of why | 0232 | — |
| 2026-09-12 | C0 | landed | The studio around the copywriter: all six instruments met in a fresh tab; the row lands and NOW moves to C1 | 0223 | — |
| 2026-09-12 | C1 | landed | The result card and the feed card: each ad Format declares its frame as pack data and the Preview lens draws it from the first lines, the destination's choosing said under it; Google's caps read first-hand; ADR 0206 amended; the row lands | 0233 | — |
| 2026-09-17 | road-0b | ruled | The owner asked for the studio to be usable by several people on one project, login as an option, a link as the first step; A21 as it stood is answered | 0234 | — |
| 2026-09-17 | T0 road-0b T1 T2 | records | Working together planned as four rows from a record check, a code map and six discovery entries: two tabs lose nothing, a reader's link, a live session by link, a shared space with login; ADR 0011's adapter claim corrected; three calls in A21 | 0234 | — |
| 2026-09-17 | road-0b | ruled | The owner turned on the Cloudflare paid plan; the processor agreement is part of the self-serve terms; R2's own checkout and the privacy policy's name are what is left before the link goes live | 0234 | — |
| 2026-09-17 | road-0b | ruled | The owner accepted R2's checkout; nothing of the owner's holds up the link's build, and the privacy policy's name is decided in A21 unless a line overturns it | 0234 | — |
| 2026-09-17 | T1 | ruled | The owner ordered co-writing built now: whoever opens the link writes on the same page, live; the session had misread the order as the reader's link and had committed nothing of it; T1 active, C2 paused behind it | 0234 0235 | — |
| 2026-09-17 | T1 road-0b | ruled | Two links and nothing else, by the owner's word: no users, no levels of auth, no approval step, no passphrase; holding the link is the permission | 0234 | — |
| 2026-09-17 | T1 | landed | T1-1, the relay: a new app, apps/share, one session object per co-writing session that forwards sealed bytes it cannot read, five people at most, ends with the host; the link, the key after # and the sealing live in @katib/core/liveSession; a local smoke run caught senders hearing themselves, fixed and pinned | 0235 | — |
| 2026-09-17 | T1 | landed | T1-2, the public privacy page tells the truth about co-writing: a Writing together section (the sealed relay, what it keeps and for how long, who holds the data), and three sentences that said nothing is uploaded gained "unless you choose to share"; the relay is live at share.katibstudio.com, smoke-checked 8 of 8 | 0235 | — |
| 2026-09-17 | road-0b | landed | L-1, the reader's link, server side: a page by link, served as untrusted HTML under a nonce, with a banner and a comments layer; comments carry the studio's own anchor; take back is immediate; D1 and a private R2 bucket provisioned; a browser walk caught Send doing nothing once a name was typed, fixed | 0235 | — |
| 2026-09-17 | T1 | landed | T1-3, the co-writing engine and its wiring: prosemirror-collab with the writer's tab as authority, chosen from two spikes on the real canvas (the studio's undo works unchanged; Yjs corrupted concurrent moves); a guest's tree stores nothing, proven; a real-browser run caught the guest's screen discarding the relay's reason, fixed with a test on the real engine | 0235 | — |
| 2026-09-18 | T1 | landed | T1-4, the surfaces of writing together: File ▸ Write together…, the window with the invitation and the people, carets with name flags in the writer's colours, the guest's screens in the phone wall's look, a footer line while it is on, Help made true, `invitation` reserved; two walks in two tabs through the live relay found eight defects the tests missed, all fixed with tests | 0235 | — |
| 2026-09-18 | T1 | landed | T1-5 and the row: writing together walked on the deployed app, a writer and a guest in two tabs through the live relay, nine steps, nothing found; the guest's line survived the writer's Save and a reload; road-0b is the active row | 0235 | — |
| 2026-09-23 | road-0b | records | the L-2 brief put on disk at reference/readers-link-brief-l-2-2026-09-23.md and pointed from ADR 0235 §6; NOW §3 says what has landed and what is left; the builder of 2026-09-18 had written nothing, so L-2 is unstarted | 0235 | — |
| 2026-09-23 | T1 | fix | the relay's end reached nobody after the first already-closed socket in its list: the platform's send() throws on a closed socket and one throw aborted the fan-out, so two guests were never told the session ended; found by the live smoke on redeploy check, fixed with deliver/shut around every fan-out and a fake socket that throws after close like the platform does; relay redeployed | 0235 | — |
| 2026-09-23 | T1 | ruling | the owner, on seeing the build: "it should be the same studio. you shouldn't create a new template or view. that's how applications work"; the guest's own arrival screen, page and ended screen were the session's design, a separate data layer let become a separate view, drawn from the outsider's hosted-page pattern that belongs to the reader's link alone; ADR 0235 §5 rewritten, T1-6 added, T1 is the active row again and road-0b waits; the owner's order for the next session: say what it will do first, then wait | 0235 | — |
| 2026-09-23 | T1 | ruling | the owner, on the session's plan for T1-6: "it's not only the writing, it's everything ... all of the project"; the plan had shared the open document only and left comments, versions, takes and the rest with the writer, a limit carried over from the guest's separate tree; ADR 0235 §1, §4, §5 and §6 rewritten: the guest opens the writer's whole project in the same studio, the writer's tab holds it, T1-6 to T1-12 | 0235 | — |
| 2026-09-23 | T1 | landed | T1-6, the grounding: three read-only passes on disk as reference/co-writing-whole-project-grounding-2026-09-23.md, two research entries (a guest inside the host's whole project; records kept live by id, Figma's model); ADR 0235 §4 gains the mechanism: the writer's tab holds the live project, one step log per document with no canvas, records by id with the last value winning per property, undo sets back only your own, the project sent in pieces under the relay's 262,144-byte cap, Save saves on the writer's machine whoever presses it (Live Share); materials are text, so the units re-cut to T1-7 to T1-11 | 0235 | — |
| 2026-09-23 | T1 | fix | the research entry live-records-by-id.md, committed with T1-6, carried its source on the provenance line, which the provenance guard refuses, so the studio suite was red at 54f2b838; the source moved to its own line; T1-6 had run only the record guards before its commit, not the suite | 0235 | — |
| 2026-09-23 | T1 | landed | T1-7, the privacy page tells the truth about the whole project: whoever opens the link works in your project with you, every document and what is kept beside the writing; your project travels sealed, is saved only on your device, and the other person's browser keeps nothing after; last updated 23 September 2026; the evidence quotes on the home and help pages follow ADR 0235's new words, which the T1 ruling commit had left pointing at removed text; site gate green | 0235 | — |
| 2026-09-23 | T1 | landed | T1-8, one door to storage: every read and write the studio makes, preferences and the writer's view state included, goes through studioStorage.ts, handed in at boot; the writer's door is today's modules unchanged, the memory door holds everything in the tab; a guard fails the build on any storage touch around it, and a proof mounts the whole studio on the memory door and finds the browser's storage untouched; review sent the builder back once, because the .ktb archive still fell back to the real stores when a caller passed nothing, now required inputs with a guard; two departures from the brief, both kept: the door's members are function-typed properties so destructuring passes lint, and createBrowserStorage takes optional document and project stores so tests inject fakes as before | 0235 | — |
| 2026-09-23 | T1 | ruling | the owner, asking "who gave you the constraint that it should be served from the persons pc?" (nobody had: the host in the writer's tab was the 2026-09-17 session's call, carried forward), then "i want the full thing, no basic or generic or custom, people work together as a team in a lot of softwares this is not a new thing you can't just make things outside of the frame"; three calls answered: sign-in and members, a shared project saves as it changes, the server can read it like Docs'; Cloudflare accepted over Django; ADR 0236 written, superseding ADR 0235's co-writing link and ADR 0234's T1 and T2, amending ADR 0011; CLAUDE.md and HANDOFF's autosave line gain the exception; T2 absorbed; the T1-9 builder stopped, its work on the branch salvage/t1-9-engine-2026-09-23 | 0236 | — |
| 2026-09-23 | T1 | landed | S-1, the grounding for shared projects: four read-only passes kept whole in reference/shared-projects-grounding-2026-09-23.md, three research entries (the team shape in Docs, Figma and Notion; sign-in on Cloudflare; a project server on Durable Objects); a test of long offline work with prosemirror-collab lost edits three ways, one new: a section move carries a frozen copy and overwrites a concurrent edit, so moves go as intents and offline work is kept as a version with a notice; Better Auth's Vercel ownership checked first-hand; about $0.15 a shared project a month at 10,000; a lawyer's read asked as A25; three long rows of research/INDEX moved to reference/research-index-archive-2026-09.md to make room | 0236 | — |
| 2026-09-23 | T1 | ruling | the owner, leaving for a long stretch: "you can use opus 5.5 for harder things, and sonnet for easier things, so orchestrate, don't invent shit unneceserily, you're not solving new problems so please, and don't stop and keep going untill finished"; the checkpoint of ADR 0236 passed with no correction to its fourteen screens, @mentions and Transfer ownership included as Docs has them; the harness refused the session's edit to CLAUDE.md's agent line, so that line and ADR 0222 §9 still read Opus 4.8 and wait on the owner's hand (A26) | 0236 | — |
| 2026-09-23 | T1 | landed | S-2, accounts on the server in apps/share: Better Auth 1.7.5 on D1, a code by email and Google when its secrets are set, a session shared by app. and share.katibstudio.com, rate limits in D1, the allow-list switch answered like a wrong code, the code email in English and Arabic, the project, member, invitation and access-request tables, the four roles as data, account deletion refused while the person owns a project others are in; built by an Opus 5.5 agent; two things only the owner can do asked as A27 (the email domain, the Google client) | 0236 | — |
| 2026-09-23 | T1 | landed | S-3, the project server: the canvas schema in @katib/core; @katib/core/sharedProject (frames, pieces, the salvaged records with two fixes, collections, roles, the client); a ProjectRoom Durable Object per shared project in apps/share (sockets by role, role checks on every change, one capped step log per document, server-made moves, records, every change stored before it is confirmed, a change log, history snapshots to R2); POST /api/projects; built by an Opus 5.5 agent, four steps past the brief accepted (an add-document frame, the two record fixes, shared CORS helpers, server-made ids) | 0236 | — |
| 2026-09-23 | T1 | landed | S-4, sign-in in the studio: the corner at the top right of the library and the editor, shown only when the switch is open or with ?preview=shared; the sign-in window with Google when offered or an emailed code, then the person's name the first time; the account menu and window (name, data download, delete); /api/switch says whether Google is offered, /api/account/export; review sent the Sonnet builder back once, for the missing name step and a wordy Help line | 0236 | — |
