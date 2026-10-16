# The animals Lucide draws, for a link visitor's face

**Provenance:** Claude Opus 5.5 · subagent · 2026-10-16

**The question.** A visitor in a shared project by its link alone shows as an animal
(`reference/patterns/a-link-visitor-without-an-account.md` rows 6 and 7; Google's list of 73 is
in that record). The studio draws its glyphs from Lucide (`icon-systems.md`). Which of Google's
animals does Lucide draw? Asked for ADR 0236's unit S-13.

**Verdict: confirmed, four.** Of Google's 73, Lucide draws Panda, Rabbit, Squirrel and Turtle.
The other studio-grade sets named in `icon-systems.md` add none the studio could use beside
them: Tabler draws a bat, Phosphor a rabbit.

**Method.** The file list of `lucide-static` 1.57.0 was read from jsDelivr's package listing
(https://data.jsdelivr.com/v1/packages/npm/lucide-static@1.57.0), and each of Google's 73 names
looked for in `icons/`. The four files were then read whole
(https://cdn.jsdelivr.net/npm/lucide-static@1.57.0/icons/panda.svg, `rabbit.svg`,
`squirrel.svg`, `turtle.svg`), each headed `@license lucide-static v1.57.0 - ISC`. Their path
data is in `apps/studio/src/shared/animalIcons.tsx` as published. Read 2026-10-16.

**What it means for the studio.** Four animals, given in turn to the visitors in a project; a
fifth visitor at once repeats the first. Google says it would not "double up on any animal"; with
four, a project with more than four visitors at once repeats one. That is the record's
Differences row, not a hidden limit.
