/**
 * THE TUTORIAL PROJECT (DATA; N6, ADR 0034; Feature Register `FR-U229`).
 *
 * Scrivener's pattern, and it is the one this studio's own values point at. Task 5
 * compared four ways real apps teach and found this the closest fit: Scrivener opens a
 * real, fully editable project from its Help menu, starting at a document called
 * "START HERE", and tells the writer to close it and begin a real one once they are
 * done. A guided modal tour was the alternative and is refused — ADR 0003 argues
 * against exactly that ceremony, and Task 5 reached the same conclusion independently.
 *
 * WHY IT IS ONLY DATA, AND WHY THAT MATTERS. There is no tutorial MODE. Nothing in the
 * studio can tell this project from one the writer made: it has the same records, the
 * same tree, the same undo, the same Save. That is the whole design. A writer types
 * over the lesson, marks a Short, deletes a section and puts it back — and every one of
 * those is the real action, not a simulation of it. When they are finished they delete
 * the project like any other.
 *
 * WHAT IT DELIBERATELY DOES NOT DO, AND WHY THIS REWRITE KEEPS THAT. It sets no
 * comments, no source links, no packaging and no deliverables, and that is not
 * laziness: those are the acts the lesson ASKS the writer to perform, and
 * pre-performing them would take away the only thing this way of teaching has over a
 * page of prose. Getting the writer to select a sentence and press the button that
 * appears is the lesson. It is also a hard boundary of the DATA SHAPE, not only a
 * choice: `ProjectTypeSeedContent` (this file) and `DocumentSeedContent`
 * (`@katib/core`'s `document.ts`) can seed exactly three things — sections
 * (title/body/role/reel), materials (title/source/body) and brief field values —
 * and nothing else `StudioDocument` can hold (comments, packaging, deliverables,
 * promises, held beats, takes, versions, translations, marks, threads) has a seed
 * path at all. See this repository's `CHANGES.md` for the full, file-and-line
 * accounting of what was and was not reachable from here.
 *
 * WHAT THIS REWRITE CHANGES. The 2026-08 draft used three of the Video script Format's
 * six section roles and one thin Material. This one uses all six roles the Format
 * declares (`format.long-video.structureTemplate`) across nine sections, keeps the
 * Format's own caps (Hook and CTA, one each), deepens the single Material and the
 * single Short mark the test below still holds at exactly one, and widens the prose
 * itself to walk the reader to every command a real script would use — comments,
 * on-screen text, quote cards, shot rows, pronunciation guides, do-not-translate,
 * breath marks, emphasis, takes, cuts, held beats, promises, packaging, deliverables,
 * version history and hand-off — even where the command's OWN record cannot be
 * pre-seeded. Every command name quoted in the prose below is checked against
 * `apps/studio/src/app/commands.ts`.
 *
 * The prose is English, like the rest of the studio's chrome, and one section is Arabic
 * on purpose — so a writer meets a right-to-left paragraph, an Arabic section title and
 * the bidi behaviour of the whole studio on their first day rather than on a deadline.
 * That section's Arabic is a first pass: professional Modern Standard Arabic, written
 * to the same house register the English keeps, but not yet checked by a native
 * speaker. It is flagged here per house convention (see `docs/studio/CLAUDE.md`'s
 * research-corpus rule and the vocabulary files' own first-pass flags) rather than
 * presented as verified.
 */
import { type ProjectType } from './projectTypes'

/**
 * The seeded script. Section titles are what the tree and the outline show, so they are
 * the lesson's own chapter headings; the roles are the Video script Format's own ids —
 * all six the Format declares (`hook`, `context`, `payoff`, `section`, `sponsor`,
 * `cta`), so a writer meets the full range on day one, not three of six.
 */
const TUTORIAL_SECTIONS = [
  {
    role: 'hook',
    title: 'Start here',
    body: [
      'This project is real. Every part of it is the record you would make yourself: the same sections, the same tree, the same undo. Change anything. Break something. When you are done, delete this project from the Library like any other one.',
      '',
      'You are looking at the manuscript now: one continuous page, split into sections. The list on the left is the project tree, and it is how you move around. Click a section there and this page jumps to it and pulses. Click Packaging or Deliverables and the middle of the screen changes to show that instead. Nothing here ever unloads, so your cursor and your undo history stay exactly where you left them.',
      '',
      'Try this now. Put your cursor at the end of this sentence and type a word. Then press ⌘Z. That single command undoes typing, a Short mark, a removed section, or a packaging edit, whichever you did last.',
    ].join('\n'),
  },
  {
    role: 'context',
    title: 'Find your way around',
    body: [
      'The tree on the left lists three things for this project: Brief, the documents, and Materials. Open Brief and you will find the four lines this project is decided by: the one idea, who it is for, what they should do, and the angle. None of it is required, and nothing here checks the script against it. It exists so a plan sits in one place before the writing starts.',
      '',
      'Each document, like this one, carries its own Packaging and Deliverables underneath it in the tree, not under the project, because a real job can hold more than one document and each needs its own set. Open Packaging once you have written something, and its numbers will already be counting your title and description against this destination\'s real limits.',
      '',
      'Two menus hold the writer\'s marking commands. Insert adds a note to a selected passage: a comment, an on-screen text line, a quote card, a shot, a pronunciation guide. Markers marks something you already wrote: a Short, a setup, a payoff. Both work the same way: select words first, then choose the command.',
    ].join('\n'),
  },
  {
    role: 'context',
    title: 'Mark up a passage',
    body: [
      'Select this sentence and choose Insert > Add comment. A composer opens in the panel on the right, and the words you selected are quoted inside it. The comment holds onto those exact words as you edit around them. If they are ever edited away underneath it, it says so plainly instead of pointing at the wrong line.',
      '',
      'The rest of the Insert menu works the same way, starting from a selection. Add on-screen text writes the words that will appear over this moment in the edit. Add quote card marks a line worth putting on its own frame. Add to shot list records what the camera needs to cover this passage. Add pronunciation guide places a respelling next to a word at its first mention, so nobody reading this out loud has to guess at it. Keep as-is (do not translate) protects a name or a phrase from ever being changed by someone working from this script in another language. Add breath mark drops a marked pause at your cursor on a script meant to be read aloud, and it counts into the speaking clock the same way a written pause would. The formatting bar carries one more: Emphasis mark, which stresses a single word on the read, the same plain underline a presenter\'s own script would carry.',
      '',
      'One rule to know: a selection that crosses a section break greys every one of these, with a line saying why. None of them can span two sections.',
    ].join('\n'),
  },
  {
    role: 'payoff',
    title: 'This section is marked to become a Short',
    body: [
      'Look at the tree: this section now sits under "Shorts to cut", and the chip beside its heading here says the same thing. That mark is all a Short is. You decide which moment could stand on its own, and nothing here suggests one for you.',
      '',
      'Open View > Shorts to read only the marked sections, in order, each with its own estimated length. That length is not a new number: it is the same speaking clock the whole script is counted at, scoped down to this one section, so the parts add up to the whole.',
      '',
      'Open Deliverables once you have written something, and its Shorts export holds four lines for a marked section like this one: the short\'s own title, which is not the video\'s title; its hook, meaning how it opens in its first seconds; its cover line, meaning which moment is the cover in words, never a picture; and its caption, the line it is posted with. Hashtags belong in the caption too, because every platform folds them in there.',
      '',
      'Open Markers and choose Remove Short mark, and watch the tree row and the chip disappear together.',
    ].join('\n'),
    reel: true,
  },
  {
    role: 'section',
    title: 'An ordinary section',
    body: [
      'This section carries the plain role Section, not a Hook and not a CTA, nothing that stands out in the outline. Most of a real script is written like this: the ordinary stretches between the moments worth marking.',
      '',
      'The Video script Format declares six roles, and every one of them is a role you choose, never one the studio infers. Hook and CTA cap at one each, because a script has exactly one first thirty seconds and exactly one close. Context, Payoff beat and Section carry no cap. Sponsor read is the sixth: a script does not start with one, but the role exists because a paid segment is a real kind of beat in trade practice. Naming it here is what puts it in the outline and the shot list on its own, so nobody has to remember it by hand.',
      '',
      'Put your cursor in any section and open the Inspector on the right. Its role picker lists all six. Changing a role never changes a word of the writing, only which word shows here in the tree.',
    ].join('\n'),
  },
  {
    role: 'sponsor',
    title: 'What a sponsor read looks like',
    body: [
      'This section carries the Sponsor read role, so it shows under its own heading in the outline and in the shot list, the way a producer expects to find the paid segment without hunting for it.',
      '',
      'A sponsor read is not a line in the description and not a tag. Trade practice says it out loud, in the video itself, and Packaging carries a second, separate promise: its own disclosure line, built from the destination\'s own rule for the platform you are publishing to.',
      '',
      'If you never take a paid segment, delete this section. If you do, write the read here, in your own voice, the same as any other section. A sponsor read is still a piece of the script, not an attachment to it.',
    ].join('\n'),
  },
  {
    role: 'context',
    title: 'Keep the pace honest',
    body: [
      'Open Preferences (⌘,) and set your own words-per-minute. Every clock in this project, from the section length under Shorts to the runtime target on Packaging, reads off that one number. The default is a published English speaking rate; Arabic reads at its own separate rate, because the two languages are not spoken at the same pace.',
      '',
      'Three more instruments live under Insert and Markers, all optional and all writer-authored. Add take keeps the current words as a filed alternate and opens a fresh one to write over. Nothing is lost, and stepping back is Previous and Next, not retyping. A removed section is never destroyed: it goes to Cuts, its own section of the Navigator dock, and comes back in place. Add Held Beat records a measured silence in seconds, on a section, and that silence counts into the speaking clock exactly as a written pause would.',
      '',
      'Mark as setup and Mark as the payoff, both on the Markers menu, are a pair: mark the section that promises something, and later mark the one that pays it off. An open promise, marked but not yet paid off, is a jumpable row in Findings, so nothing you set up is left hanging by the time you reach the end.',
    ].join('\n'),
  },
  {
    role: 'context',
    title: 'الكتابة بالعربية',
    body: [
      'هذا القسم مكتوب بالعربية عن قصد. يكتب الاستوديو من اليمين إلى اليسار حين تكون الكلمات عربية، ومن اليسار إلى اليمين حين تكون إنجليزية، في الصفحة نفسها ودون أي إعداد يدوي.',
      '',
      'جرّب الآن: ظلّل هذه الجملة، ثم اختر الأمر Insert > Add comment. سيظهر الشريط في الجهة الصحيحة من الشاشة، وسيُعرض النص المقتبس في اللوحة اليمنى تمامًا كما كتبته.',
      '',
      'الأرقام والوقت تبقيان من اليسار إلى اليمين، لأن هذا ما تفعله العربية الفصحى نفسها. واسم المنتج بالإنجليزية، Katib Studio، يبقى بحروفه اللاتينية متجهًا من اليسار إلى اليمين وسط الجملة العربية المحيطة به، من دون أن ينكسر اتجاه القراءة العام من اليمين إلى اليسار.',
      '',
      'أسماء الملفات التي يصدّرها الاستوديو تبقى بالإنجليزية داخل الأرشيف المضغوط، أما اسم الملف نفسه فيحتفظ بالكلمات العربية التي كتبتها.',
    ].join('\n'),
  },
  {
    role: 'cta',
    title: 'Where to go next',
    body: [
      'Everything after the writing is derived from it, so nothing here is re-typed. Packaging counts your title and description against this destination\'s real limits, and it can add the chapter list it derives from these very sections, in your own words if you relabel one. Deliverables turns the same sections into a shot list, on-screen text, quote cards, an untimed caption draft, a pronunciation list and a plain page for whoever edits this without using the studio.',
      '',
      'File > Version history keeps a snapshot every time you save, so a chain of choices stays visible and any one of them is one click to compare or restore. File > Hand off writes all of it into one folder for somebody who does not use this studio: your brief, your research and your comments stay out of it unless you choose to include them.',
      '',
      'Two places worth a visit before you start your own project. Preferences (⌘,) sets how fast you actually speak, in both languages. Help > Studio help has a page on everything above, written the same plain way this project is.',
      '',
      'When you are done here, choose File > New project > YouTube video, and write something real.',
    ].join('\n'),
  },
] as const

/**
 * One source, so Materials is not empty and the lesson has something to link to. Held
 * at exactly one on purpose: `apps/studio/src/app/helpAndPreferences.test.ts` asserts
 * `doc.materials` has length 1, the same "pre-performs nothing" boundary the file's own
 * header explains. Depth here comes from the writing, not the count.
 */
const TUTORIAL_MATERIALS = [
  {
    title: 'A source, so Materials starts with something to link to',
    source: 'A note written for this project, not an external citation.',
    body: [
      'A Material is a source: a title, where it came from, and a body you can paste as much into as you like, a whole paper if you have one. This one is short because it only has one job: to give you something real to link the script to.',
      '',
      'Click this row under Materials in the tree, and it opens at full size in the middle of the screen. Or choose View > Read beside to put it in a pane next to the script, which is what you want while you are actually writing from it.',
      '',
      'To link the script to it: select some words in the script, choose Edit > Link to source > Link source passage, then select the matching words here. Both ends survive editing on their own. If one drifts too far from what it once pointed at, the studio says so in plain words instead of pointing quietly at the wrong ones. It is attribution, a record of what you drew on, and never a fact check.',
      '',
      'Once one link exists, this panel will show it as used, and View > Coverage will show which parts of the page rest on a source. An unused source is not a fault. It is a fact about this draft.',
      '',
      'A real Material also holds how you got it, any limit on using it again, and what you do not yet know about it. This one leaves those blank on purpose: filling them in is your own next step, not this project\'s.',
    ].join('\n'),
  },
] as const

/** The four brief fields, filled in so the Brief node reads as a worked example. */
const TUTORIAL_BRIEF: Record<string, string> = {
  'key-message': 'This project explains itself while you edit it.',
  audience: 'Someone opening Katib Studio for the first time.',
  'call-to-action': 'Close this project and start a real one.',
  angle: 'A working project, not a set of instructions to read first.',
}

/**
 * The tutorial as a project TYPE. It is a YouTube video in every respect — same tree, same
 * Packaging destination, same Deliverables, same handoff recipe — because a tutorial
 * that showed a reduced studio would teach a studio that does not exist.
 *
 * `hidden` keeps it out of `File ▸ New project`: it is offered from Help, which is where
 * Scrivener offers its own, and it is not a kind of work a writer chooses between.
 */
export const TUTORIAL_PROJECT_TYPE: ProjectType = {
  id: 'project.tutorial',
  label: 'Tutorial project',
  blurb: 'A real project that explains itself. Change it, break it, delete it when you are done.',
  hidden: true,
  documents: [
    {
      title: 'Start here',
      formatId: 'format.long-video',
      landing: true,
      content: {
        sections: TUTORIAL_SECTIONS,
        materials: TUTORIAL_MATERIALS,
        brief: TUTORIAL_BRIEF,
      },
    },
  ],
  // The same cap as a real YouTube video project: one job, one script (ADR 0029).
  singleDocumentFormatIds: ['format.long-video'],
  // The same shape as a real YouTube video project: Packaging and Deliverables hang under
  // the DOCUMENT they act on, not under the project (ADR 0037).
  rootNodes: ['brief', 'documents', 'materials'],
  documentNodes: ['packaging', 'deliverables'],
  deliverableSetIds: [],
  packagingProfileId: 'packaging.youtube',
  briefProfileId: 'brief.long-video',
  deliverablesProfileId: 'deliverables.long-video',
  publishRecipeId: 'publish.long-video',
}
