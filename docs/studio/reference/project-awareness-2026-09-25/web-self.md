# The main pass's own web checks

**Provenance:** Opus 5.5 (claude-opus-5-5) · subagent · 2026-09-25

## Words on screen while a voice speaks (for candidate 9's new side)

- University of Hartford, Faculty Center for Learning Development, "12 Principles of Multimedia Learning", summarising Richard E. Mayer, *Multimedia Learning* (Cambridge, 2001): "Redundancy Principle – People learn better from graphics and narration than from graphics, narration and on-screen text." And: "Temporal Contiguity Principle – People learn better when corresponding words and pictures are presented simultaneously rather than successively." And: "Pre-training Principle – People learn better from a multimedia lesson when they know the names and characteristics of the main concepts." https://www.hartford.edu/faculty-staff/faculty/fcld/_files/12%20Principles%20of%20Multimedia%20Learning.pdf (read 2026-09-25; secondary, read).
- The principle is contested for short keyword text: a search summary of Articulate's E-Learning Heroes article and a 2026 Educational Psychology paper titled "A redundant redundancy principle?" (https://community.articulate.com/blog/articles/redundancy-principle-should-you-duplicate-narrated-text-on-screen/1144276; https://www.tandfonline.com/doi/full/10.1080/01443410.2026.2678483) report exceptions when the on-screen text is a few keywords or the viewer controls the pace (search summary only).
- Verdict: mixed. The trade of instructional video agrees on-screen words and a voice interact; it does not agree on a rule. The studio can show the fact (the words on screen, the words spoken over the same seconds, the seconds needed to read them) and must not state a rule.

## Chapters as places a viewer enters (for candidate 7's new side)

- YouTube Help, "Video chapters": chapters "add info and context to each portion of the video and let you easily rewatch different parts of the video"; "Make sure that the first timestamp you list starts with 00:00"; "at least three timestamps"; "The minimum length for video chapters is 10 seconds." https://support.google.com/youtube/answer/9884579 (read 2026-09-25; first-party, read). The page says rewatch, not "jump in"; that a chapter start is a place a viewer arrives cold is this pass's inference from the mechanism, not the page's words.

## The script's words and the package's slots (for the new item "what the script promises the package")

- YouTube Help, "Add end screens to videos": end screens appear in "the last 5–20 seconds of a video"; a video must be "at least 25 seconds long to have an end screen"; "Make sure you leave enough space and time at the end of the video for an end screen. Make sure you consider the video's last 20 seconds when editing it." https://support.google.com/youtube/answer/6388789 (read 2026-09-25; first-party, read). The page does not tell creators to say anything about the end screen aloud.
- Creator upload checklists (Descript, TubeBuddy, CollabPals; search summary only, pages not opened) list title, thumbnail, description, chapters, end screen and pinned comment as things to check before publishing, and one summary says to put a related video's link "in the end card, as a card, in the description, and in the pinned comment". No source found that checks the spoken script against the package ("link in the description" said, no link there). Verdict: the pairing of spoken promise and package slot is this pass's inference; no tool found does it. Not found as a practice.

## Arabic pauses sit at commas more than at full stops (for C8's breath measure)

- Jamal Alqinai (Kuwait University), "Mediating punctuation in English Arabic translation", on the University of New Brunswick journals site under the path `la` (the pages read do not name the journal or the year): "the full stop is not the only mark that signals the end of a sentence; a comma is more frequently opted for" and "some Arab writers tend to write very long sentences, some of which could be a paragraph long with one full stop at the end and several commas and conjunctive devices in between (Othman 2004: 18)." https://journals.lib.unb.ca/index.php/la/article/download/22521/26177/34072 (read 2026-09-25; first-party, read, the paper itself).
- Verdict: supports. A breath measure that counts only full stops would call a normal Arabic paragraph one sentence; in Arabic the comma (،) and the conjunction are where a reader pauses, so the measure must break at ، and ؛ as well, in both languages.

## An Arabic source for words that point back (for C7's openers, under AR2's rule)

The studio's own rule for Arabic word lists: "Fill this only from a real Arabic source, never by translating" the English list (`packages/core/src/checks.ts:400-406`, ADR 0171). So C7's Arabic openers need a named Arabic category, not a translation of "But" and "That's why".

- عبد الحق قاسمي, «الاتساق في التعبير الكتابي», *Aleph* 3(2), 2016: الإحالة القبلية «تربط عنصرا لاحقا بآخر سابق» (anaphoric reference ties a later element to an earlier one); its tools are الضمائر، أسماء الإشارة، الأسماء الموصولة (pronouns, demonstratives, relative nouns); citing Halliday and Hasan 1976 and محمد الخطابي، *لسانيات النص: مدخل إلى انسجام الخطاب* (1991). https://aleph.edinum.org/899?lang=ar (read 2026-09-25; first-party, read, the article).
- Verdict: supports a sourced Arabic list for C7: a chapter, Short or cut that opens on a pronoun or a demonstrative (هذا، هذه، ذلك، هو، هي، هم) opens on a إحالة قبلية whose antecedent the viewer may not have heard. Connectives (لكنّ، ولذلك) are not among the tools this page lists for الإحالة; they stay out until an Arabic source lists them.
