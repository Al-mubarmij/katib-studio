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
 * WHAT IT DELIBERATELY DOES NOT DO. It sets no comments, no source links, no packaging
 * and no deliverables, and that is not laziness: those are the acts the lesson ASKS the
 * writer to perform, and pre-performing them would take away the only thing this way of
 * teaching has over a page of prose. Getting the writer to select a sentence and press
 * the button that appears is the lesson.
 *
 * The prose is English, like the rest of the studio's chrome, and one section is Arabic
 * on purpose — so a writer meets a right-to-left paragraph, an Arabic section title and
 * the bidi behaviour of the whole studio on their first day rather than on a deadline.
 */
import { type ProjectType } from './projectTypes'

/**
 * The seeded script. Section titles are what the tree and the outline show, so they are
 * the lesson's own chapter headings; the roles are the Video script Format's own ids.
 */
const TUTORIAL_SECTIONS = [
  {
    role: 'hook',
    title: 'Start here',
    body: [
      'This is a real project. Nothing in it is a demonstration — every part of it is the same record you would make yourself, so change anything you like. When you have finished with it, delete it from the Library like any other project.',
      '',
      'You are looking at the manuscript: one continuous page, broken into sections. The list down the left is the project tree, and it is how you move around. Click a Section row there and it jumps here and pulses; click Packaging or Deliverables and the middle of the screen changes to show that instead. Your writing is never unloaded, so your caret and your undo history are exactly where you left them when you come back.',
      '',
      'Try this now: put the caret at the end of this sentence and type a word. Then press ⌘Z. That is the only undo in the studio — it undoes typing, and it also undoes a marked Short, a removed section or a packaging edit, whichever you did last.',
    ].join('\n'),
  },
  {
    role: 'context',
    title: 'Select some words',
    body: [
      'Three things attach to a range of your words, and all three start the same way: select the words and a small bar appears over them.',
      '',
      'Select this sentence and press "Add comment". A composer opens in the panel on the right and the words you chose are quoted in it. The comment sticks to those words as you edit around them, and if it ever comes loose it says so plainly rather than pointing at the wrong sentence.',
      '',
      'The other two do the same thing for different reasons: "On-screen text" writes the words that will appear over this moment in the edit, and "Link source passage" records that this line rests on a particular passage in one of your sources. Try one. Nothing here can be broken.',
      '',
      'One rule to know: a selection that crosses a section break shows the bar with everything greyed out and one line saying why. None of the three can span two sections.',
    ].join('\n'),
  },
  {
    role: 'payoff',
    title: 'This section is marked to become a Short',
    body: [
      'Look at the tree: this section appears under "Shorts to cut", and there is a chip beside its heading here. That mark is all a Short is — you decide which moment is worth cutting, and nothing suggests one for you.',
      '',
      'Open View ▸ Shorts to read only the marked sections, each with its own estimated length. That length is not a new number: it is the same speaking clock the whole script is counted at, scoped to this one section, so the parts add up to the whole.',
      '',
      'Deliverables ▸ Shorts export is where you write what goes WITH it — a title, the hook, a cover line and a caption. Hashtags go in the caption; every platform folds them in there, so there is no separate field.',
      '',
      'Take the mark off from the Inspector on the right, and watch the tree row and the chip go together.',
    ].join('\n'),
    reel: true,
  },
  {
    role: 'context',
    title: 'الكتابة بالعربية',
    body: [
      'هذا القسم مكتوب بالعربية عن قصد. الاستوديو يكتب من اليمين إلى اليسار حين تكون الكلمات عربية، ومن اليسار إلى اليمين حين تكون إنجليزية، في الصفحة نفسها ودون أي إعداد.',
      '',
      'جرّب الآن: ظلّل هذه الجملة وأضف تعليقًا. سترى أن الشريط يظهر في الجهة الصحيحة، وأن النص المقتبس في اللوحة اليمنى يقرأ كما كتبته.',
      '',
      'الأرقام والوقت تبقى من اليسار إلى اليمين، لأن هذا ما تفعله العربية نفسها. أسماء الملفات التي يصدّرها الاستوديو تبقى بالإنجليزية داخل الأرشيف، أما اسم الملف نفسه فيحتفظ بكلماتك العربية.',
    ].join('\n'),
  },
  {
    role: 'cta',
    title: 'Where to go next',
    body: [
      'Everything after the writing is derived from it, so there is nothing to re-type.',
      '',
      'Packaging counts your title and description against the destination\'s real published limits, and can append the chapters it derives from these very sections. Deliverables turns the same sections into a shot list, on-screen text, quote cards, an untimed caption draft and a read-only page for your editor. File ▸ Hand off writes all of it into one .zip for somebody who does not have this studio — holding your brief, your research and your comments back unless you tick them.',
      '',
      'Two places worth visiting once: Preferences (⌘,) to tell the studio how fast you actually speak, and Help ▸ Studio help, which has a page on each of the above.',
      '',
      'When you are done here: File ▸ New project ▸ YouTube video, and write something real.',
    ].join('\n'),
  },
] as const

/** One source, so Materials is not empty and the lesson has something to link to. */
const TUTORIAL_MATERIALS = [
  {
    title: 'A source, so you have something to link to',
    source: 'Katib Studio — the tutorial project',
    body: [
      'This is a research material. A source has a title, where it came from, and a body you can paste as much into as you like — a whole paper if you have one.',
      '',
      'Click this source\'s row under Materials in the tree and it opens at full size in the middle of the screen. Or use View ▸ Read beside to put it in a pane beside the script, which is what you want when you are writing from it.',
      '',
      'To link the script to it: select some words in the script, start Edit ▸ Link to source ▸ Link source passage, then select the words here that they rest on. Both ends survive editing on their own. It is attribution — a record of what you drew on — and never a fact check.',
      '',
      'Once one link exists, the Materials panel will say "1 used · 0 unused", and View ▸ Coverage will show which parts of the page rest on a source. Unused is not a fault; it is a fact about this draft.',
    ].join('\n'),
    quotation:
      'A direct quotation is the source\'s own words, kept exactly as they were and separate from your notes above. It is never tidied, and the studio makes no claim that it is correct — only that this is what was said.',
    rights: 'Free text: a licence, a permission, an embargo, or "asked and waiting". Nothing reads this field to permit or refuse anything.',
  },
] as const

/** The four brief fields, filled in so the Brief node reads as a worked example. */
const TUTORIAL_BRIEF: Record<string, string> = {
  'key-message': 'You can learn this studio by using it, in about ten minutes.',
  audience: 'Someone who has just opened Katib Studio for the first time.',
  'call-to-action': 'Close this project and start a real one.',
  angle: 'Not a manual — a project that explains itself while you edit it.',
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
  rootNodes: ['brief', 'documents', 'materials', 'transcript'],
  documentNodes: ['packaging', 'deliverables'],
  deliverableSetIds: [],
  packagingProfileId: 'packaging.youtube',
  briefProfileId: 'brief.long-video',
  deliverablesProfileId: 'deliverables.long-video',
  publishRecipeId: 'publish.long-video',
}
