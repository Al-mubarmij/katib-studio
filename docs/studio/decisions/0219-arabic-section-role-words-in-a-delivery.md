# ADR 0219 — A delivery's section headings are in the delivery's language

- **Status:** Accepted; landed whole (2026-09-05). §4 is as of that day. C9-13 (2026-12-28) mends its Proposition, which is «الرسالة الرئيسية», and gives Proof, a newsletter's Dek, P.S., Closing ask and a thread's three posts their words, and so every part of a Campaign's documents, from `research/arabic-campaign-document-parts.md` (ADR 0243 §2). In the keyed strings, a part an Arabic page started has the English part's key, and a strings sheet's «القسم» column is in Arabic; a heading the writer typed in Arabic still gives `untitled` (§6). Since 2026-12-30 the same titles go into every file that names a part, a list on its own and Export too, by the writing's language (ADR 0243 §7)
- **Date:** 2026-09-05
- **Extends:** ADR 0101 (the hand-off packet has its own delivery language, and the studio's
  own words in it are catalogued per language), ADR 0102 (the delivery-language control),
  ADR 0002 (a capability that varies by project type is pack DATA), ADR 0195 (the copy
  deck's keyed strings), ADR 0004 (the studio states what it holds and nothing else).
  Nothing about FR-U216 changes: the studio's own chrome, on screen, is still English only
  and still an owner decision. This is about a FILE the writer hands to somebody else.
- **Found by:** the C4 unit's walkthrough, recorded as ADR 0212 §5 item 3 — "the Section
  column's values stay English in an Arabic delivery".
- **Numbering:** 0219, claimed on the `adr-numbers` ledger before this ADR was written
  (ADR 0185), so no other branch can hold it.

## The three questions

**Does it augment the writer?** Yes, and the case is one a writer meets on the day they
use the studio for real. A copywriter writes an Arabic campaign, sets the delivery
language to Arabic, and hands the folder to a client or a developer. Every word the studio
itself wrote is Arabic — the column headers, the index page, the standing sentences — and
then the Section column reads `Proposition`, `Pillar`, in Latin letters, in the middle of
a right-to-left table. The writer's only way out today is to rename every section by hand
before every hand-off, and to remember to do it again next time. The studio put those
English words in the document; the studio should take them back out.

**Does it follow the studio's soul and purpose?** Yes, and it is the seventh law read
plainly: neither language is the original. It is also the line ADR 0101 already drew, kept
exactly where it was — the studio translates its OWN words and never the writer's. What
this ADR adds is the observation that a seeded section title was on the wrong side of that
line. `packs/formats.ts` types the string `Proposition`; `createDocument` copies it into
the new document; nobody has written anything. It was being delivered as the writer's word
because it sits in a field the writer may edit, not because a writer ever wrote it.

**Is it verified and grounded?** The defect was reproduced before anything was designed,
on a local build of `main`, and the two files it appears in are printed in §1. Every
Arabic word this unit ships is transcribed from a named source with a date, in the corpus
entry `research/arabic-section-role-words.md`, and a guard fails the build if a label in
the data does not appear in that entry. The roles no source could answer ship no Arabic at
all and are listed in §4 — the studio delivers them under their English label rather than
under a word it made up.

## 1. What was wrong, reproduced

On `main` at `24a8148`, a Campaign Message with Arabic in every section and the delivery
language set to Arabic:

```
----- copy-strings.csv (delivery language: ar) -----
"المفتاح","القسم","النص","ملاحظة"
"untitled.proposition","Proposition","نحن نكتب باللغة العربية هنا.",""
"untitled.pillar","Pillar","نحن نكتب باللغة العربية هنا.",""

----- master.md (delivery language: ar) -----
# حملة الإطلاق

## Proposition

نحن نكتب باللغة العربية هنا.
```

Two files, not one. ADR 0212 §5 found it in the copy deck's Section column; `master.md`
carries the same words as its own headings, and for a Campaign that file IS the hand-off
(`packs/publishRecipes.ts`, `CAMPAIGN_PUBLISH_RECIPE`'s `copy` item). The editor hand-off
page (`deliverableExports.ts`) prints them a third time, in its `<h2>`. One cause, three
places, which is why the fix is a seam and not three edits.

## 2. The rule

`deliverySectionTitle` (`packages/core/src/publishChrome.ts`) is the whole mechanism:

> A section title is the studio's own word only while it is still, character for
> character, the Format's English label for that section's role.

It returns a translation only when four things hold at once — the section carries a role,
the Format declares a slot for that role, the title still equals that slot's English
`label`, and the slot declares a form for the delivery's language. In every other case it
returns the writer's own title untouched. The moment a writer types anything into that
field it is theirs, in any language, and no delivery ever reads it again.

Three consequences worth stating, because each is a thing this could have got wrong:

- **An English packet is byte-identical.** The function returns early on `'en'`, so every
  packet the studio has ever produced still produces the same bytes. All 1,595 core tests
  passed unchanged before a single new test was added, which is the evidence for that.
- **The KEY never moves.** `copy-strings.csv`'s key is still built from the English title,
  because the chrome catalog already says a key is an identifier somebody types into their
  own code and is not translated in any language (`publishChrome.ts`, `copyStrings`). An
  Arabic delivery and an English one of the same document carry the same keys and differ
  only in the column a person reads.
- **A renamed section is never "helped".** There is no fuzzy match, no case-insensitive
  compare, no stripping of a trailing number. `Proposition 2` is the writer's, and stays.

## 3. Where the second word lives

`SectionSlot.labels?: Record<string, string>` — beside `label`, in the same pack record,
keyed by BCP 47 code. This is the shape ADR 0101's own remaining-work list named for this
exact class of English-only pack data, and the same "English default, language overlay"
posture `packs/publishChrome.ts` and `packs/deliverablesVocab.ts` already take: absent
means English, unchanged.

It is a field on the slot rather than a parallel overlay file, and that is a deliberate
divergence from `deliverablesVocab.ts`. That file exists because `DeliverableExportLabels`
is a bridge core cannot cross — core imports no pack, so a `DeliverablesProfile`'s words
have to be handed in by the app. A Format does not need the bridge: `PublishContext.format`
already carries the whole record into core, so a second label beside the first is read
where the first is read, and a parallel file would only be a second place to keep in step
with a one-field addition.

The delivery writers read it through one function each:

- `publish.ts`'s `copy-strings.csv` — `copyStringRows` takes a title resolver.
- `publish.ts`'s `master.md` — `toMarkdown` takes `options.sectionTitle`, passed in the
  same way and for the same reason `options.sectionNote` (ADR 0195) is: never read off the
  document unasked, so `File ▸ Export ▸ Markdown` is unchanged.
- `deliverableExports.ts`'s editor hand-off page — `handoffSectionHtml` gains the `format`
  its caller has held since ADR 0156.

## 4. The roles that ship no Arabic, and why that is the answer

Twenty role words went to a research pass; the whole landscape, per-term, with sources and
dates, is `research/arabic-section-role-words.md`. **Eight ship.** They are the ones a
named source actually uses for that thing:

| Slot | Ships | Where it was read |
|---|---|---|
| Section (video script, newsletter, article) | القسم | Settled MSA in the corpus, and the studio already ships this exact word (`packs/deliverablesVocab.ts`, `shotColumns.section`) |
| CTA (video script, Short) | دعوة لاتخاذ إجراء | HBR Arabic's own glossary and TikTok's own Arabic Ads-help UI |
| Turn (Short) | نقطة التحول | An Arabic scriptwriting-fundamentals textbook, as classical drama's own turning point |
| Subject (newsletter) | سطر الموضوع | Uniform across five independent Arabic email-marketing sources |
| Headline (article) | عنوان المقال | Arabic journalism-studies and journalism-training material |
| Proposition (Message) | عرض البيع الفريد | HBR Arabic's glossary and Arabic Wikipedia's own article title |
| Pillar (Message) | ركيزة | HBR Arabic's own use of ركائز for a strategy's pillars |
| Boilerplate (Message) | نبذة عن الشركة | Eight live Arabic press releases on PRNewswire's Arabic wire, plus trade guidance describing the same reuse-unchanged convention |

**Eleven ship nothing, and the reason is written down for each**, so the next session does
not re-buy the search:

- **Cold open, Point, Proof, and an article's Dek** came back with nothing at all. Arabic
  film vocabulary names the POSITION before the credits but not the cold-open technique;
  every Arabic thread guide calls each post تغريدة and none names a point-carrying one;
  no Arabic marketing source names a reason-to-believe as a category; and Arabic
  journalism's الاستهلال is the news lead embedded in the body, a genuinely different
  object from a standfirst set between headline and text. Each of those is a real negative
  result rather than a search that stopped early.
- **Context, Payoff beat, Sponsor read, a newsletter's Dek, P.S., Closing post and
  Closing ask** came back as descriptions or as the pass's own compositions. Arabic
  script guidance frames the beats as المشكلة and الحل, which name the CONTENT rather
  than the craft term; YouTube's official Arabic has three real words for sponsorship
  (المحتوى المرتبط بعلامة تجارية, عروض الرعاية المالية, الترويج المدفوع) and none of them
  is the presenter's read; the preheader's two candidate forms both sat behind blocked
  fetches. Composing one anyway is the thing this studio does not do.
- **Hook is the one that ships nothing for a different reason, and it is worth saying
  plainly.** Its Arabic is not missing — there are three live forms, all real: الخطاف, the
  calque; الهوك, the transliteration; and جملة الجذب, which the studio ITSELF already
  ships as the Short's shot-list hook column (`packs/deliverablesVocab.ts`). Declaring a
  fourth reading here would print two different Arabic words for "Hook" inside one packet,
  which is exactly what one word, one thing exists to stop (ADR 0039). Choosing among the
  three is a decision about the studio's whole Arabic register, it changes another ADR's
  data, and it is not this unit's cause. So Hook keeps its English label until that
  decision is taken, and this paragraph is the brief for it.

An undeclared slot delivers its English label, which is the honest state: the reader can
see the studio had no Arabic for it. A slot with a made-up label would look exactly like a
slot with a sourced one.

## 5. Guards

- `packages/core/src/deliverySectionTitle.test.ts` — the rule from both sides: what a
  translated packet prints, and the five ways a title stays the writer's.
- `apps/studio/src/app/arabicSectionRoleWords.test.ts` — the citation, as a test. Every
  Arabic label declared in `packs/formats.ts` must appear verbatim in
  `research/arabic-section-role-words.md`. It deliberately does NOT require every slot to
  carry an Arabic form: requiring one is exactly the pressure that would invent one.

**The stated limit**, and it is the same one ADR 0101 and every `Precedent:` line carry:
this proves the word is written down and points at the source that recorded it. Only a
reader who speaks Arabic, holding that source beside the shipped label, proves it right.
ADR 0101's standing note — every Arabic string in this studio waits for the owner's own
reading before a real delivery goes out on it — applies to every word here.

## 6. The walkthrough

Done on a local build, on the reproduction in §1 and on the Arabic Campaign the studio
seeds. Read as a writer would read it, not as a diff:

1. **A campaign written in Arabic, delivered in Arabic.** `copy-strings.csv` reads
   `"المفتاح","القسم","النص","ملاحظة"` and then `"untitled.proposition","عرض البيع
   الفريد",…` — the Section column is now in the same language and the same direction as
   the table around it. `master.md`'s headings read `## عرض البيع الفريد` and `## ركيزة`.
2. **The same document, delivered in English.** Byte-identical to before: `## Proposition`,
   `## Pillar`. This was checked by printing both from one document in one run.
3. **A section the writer renamed.** Typing anything over the seeded label — Arabic,
   English, or the same word with a number after it — and the delivery prints exactly what
   was typed. There is no case where the studio's word comes back over the writer's.
4. **A role with no Arabic.** A Message's Proof section delivers as `Proof`, and a video
   script's Hook as `Hook`. An English word in an Arabic file is visibly a gap; that is the
   point, and §4 is the list.
5. **The key column.** `untitled.proposition` in both languages. A developer given the
   Arabic deck and the English one wires the same keys.

**What the walkthrough did not close, and one of the two is worse than it looks.**

`slugify` (`export.ts`) drops every character outside `[a-z0-9-]` and returns `'untitled'`
when nothing is left, so **an Arabic writer's entire copy deck is keyed `untitled`**. The
walkthrough printed it: a document titled `حملة` with a section the writer named
`وعدنا للسوق` produces the key `untitled.untitled`, and a second Arabic-titled section in
the same document would produce `untitled.untitled-2`. The key is meant to be readable and
derived from the writing (ADR 0195's own reasoning: "a UUID is stable and unreadable, and
nobody types one into a template") — for Arabic it is neither, and two different sections
collide onto one stem. That is a second, larger defect in the same file, with a different
cause: it is `slugify`, not the delivery language, and answering it means deciding what a
key made from Arabic should BE (a transliteration to a named standard, the role id, or
something else), which needs its own grounding. It is NOT fixed here, on the one-change-
per-unit rule, and it is recorded here rather than anywhere else because this is the ADR
that found it.

The second is smaller: the in-app Navigator still shows `Proposition` while the delivery
says عرض البيع الفريد. That is FR-U216, the studio's own chrome, still the owner's decision
and deliberately untouched.
