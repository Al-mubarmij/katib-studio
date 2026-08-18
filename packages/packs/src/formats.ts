/**
 * First-party Format records (DATA, ADR 0002). Ported from the `tableread`
 * prototype's cluster. Three peers to start (ADR 0007 — every format is a
 * first-class starting point, none is THE source you must go through):
 * Video script, Short, Newsletter.
 *
 * A Format is a document's WRITING SURFACE. The production kind of a whole project
 * is a project type (`projectTypes.ts`) — "Long video" is one of those, and it
 * contains a Script document written in the "Video script" format (ADR 0023).
 *
 * Leaf-pack ids referenced here (previewLenses / shipPresets / repurposeTargets)
 * are seeded now and wired as those surfaces land; dangling ids stay inert.
 */
import { type Format } from '@katib/core'

export const LONG_VIDEO_FORMAT: Format = {
  // The stored id and family stay `long-video` on purpose: every document already on
  // disk carries this `formatId`, and renaming it would silently fall every one of
  // them through `formatFor`'s fallback. Only the writer-facing label changes here
  // (ADR 0023) — the rename is data-only and nothing on disk is rewritten.
  id: 'format.long-video',
  family: 'long-video',
  label: 'Video script',
  lengthUnit: 'run-min',
  tempoWpm: 150, // spoken tempo, slower than the 240-wpm reading default
  editorSurface: 'teleprompter',
  structureTemplate: [
    { role: 'hook', label: 'Hook', max: 1, hint: 'Earn the next 30 seconds.' },
    { role: 'context', label: 'Context' },
    { role: 'payoff', label: 'Payoff beat' },
    // A sponsor read is a real kind of beat in a video script and is marked as one in
    // trade practice, so it is a ROLE here rather than a section the writer has to
    // remember to label by hand. `seed: false` keeps it out of a new script: most
    // videos have no sponsor, and starting every one with an empty "Sponsor read"
    // would be the studio assuming something about the writer's video.
    //
    // Marking it is what makes it visible in the outline and in the shot list; the
    // DISCLOSURE itself is a separate promise the Packaging node already carries
    // (ADR 0024's FTC line), because a description alone is not a disclosure.
    {
      role: 'sponsor',
      label: 'Sponsor read',
      seed: false,
      hint: 'A paid read. Say it in the video itself, not only in the description.',
    },
    { role: 'cta', label: 'CTA', max: 1 },
  ],
  /**
   * THE SHELF'S LANES — what the bottom dock shows that nothing else does (revised N5,
   * design audit §C, cited there as DA-C).
   *
   * Two lanes came off, both because they were a THIRD rendering of data that already
   * had two homes:
   *  · `sections` duplicated the Navigator tree (every section, in order) AND the Skim
   *    lens (title + opening line + count for every section). Its card even derived the
   *    same opening line Skim does.
   *  · `reels` duplicated the Shorts lens — a whole centre-pane view of exactly this —
   *    and the Inspector's own "Mark as a Short" control. Three places for one mark.
   *
   * One lane went on: `takes`. It is the mirror-image case, and the reason the audit
   * asked for it — every other per-section instrument (threads, promises, held beats,
   * the Short mark) already had a document-wide view, and takes had none at all. The
   * shelf's job is precisely the readings that exist nowhere else.
   *
   * Threads, promises and held beats stay for the same reason: the Inspector only ever
   * shows the CURRENT section's, so these lanes are the only way to see them across the
   * whole script. Curves stays as the one genuinely positional strip.
   *
   * Net: six lanes to five, none of them a duplicate. ADR 0013's two-tab budget for the
   * shelf is untouched — this is what a tab HOLDS, not a new tab.
   */
  timelineLanes: ['threads', 'promises', 'held-beats', 'curves', 'takes'],
  previewLenses: ['preview.teleprompter', 'preview.skim'],
  shipPresets: ['export.autocue', 'export.captions-srt', 'export.plaintext'],
  repurposeTargets: ['format.short-video', 'format.newsletter'],
  // The FIRST real deliverable set (ADR 0021 shipped the engine with none). It names
  // the long-video publish recipe, which is what File ▸ Publish assembles — the
  // engine refuses to assemble a set the Format has not declared, so this line is
  // what makes the recipe legitimate rather than merely present (ADR 0027).
  deliverableSetIds: ['publish.long-video'],
  methodTags: ['long-video'],
}

export const SHORT_VIDEO_FORMAT: Format = {
  id: 'format.short-video',
  family: 'short-video',
  label: 'Short',
  lengthUnit: 'sec',
  tempoWpm: 150, // same spoken tempo as long-video — a Short is a cut, not a re-read
  hardCap: { unit: 'sec', value: 45 },
  editorSurface: 'teleprompter',
  structureTemplate: [
    { role: 'cold-open', label: 'Cold open', max: 1, hint: 'Earn the scroll in the first second.' },
    { role: 'turn', label: 'Turn' },
    { role: 'cta', label: 'CTA', max: 1 },
  ],
  // Same de-duplication as the Video script above (DA-C): the tree and the Shorts lens
  // already carry `sections` and `reels`. A Short is one cut, so its whole shelf is the
  // two readings that have no other home.
  timelineLanes: ['promises', 'held-beats', 'takes'],
  previewLenses: ['preview.teleprompter', 'preview.skim'],
  shipPresets: ['export.autocue', 'export.captions-srt', 'export.plaintext'],
  repurposeTargets: [],
  // A Short cut from a video's script is part of that video's JOB, and a job hands off
  // under ONE recipe named by its project type (ADR 0027, ADR 0037 §3). The engine
  // requires the document's Format to vouch for the set being assembled (ADR 0021), so
  // a Format a Long-video job may hold has to declare that job's set — otherwise Hand
  // off refuses the whole folder the moment a Short is ticked, which is exactly what the
  // N8 walkthrough found. It is not a fiction: a Short document has its own sections,
  // its own packaging and its own deliverables, and it really does produce these files.
  deliverableSetIds: ['publish.long-video'],
  methodTags: ['short-video'],
}

export const NEWSLETTER_FORMAT: Format = {
  id: 'format.newsletter',
  family: 'newsletter',
  label: 'Newsletter',
  lengthUnit: 'read-min',
  tempoWpm: 240,
  editorSurface: 'prose',
  structureTemplate: [
    { role: 'subject', label: 'Subject', max: 1 },
    { role: 'dek', label: 'Dek', max: 1 },
    { role: 'section', label: 'Section' },
    { role: 'ps', label: 'P.S.', max: 1 },
  ],
  // The same de-duplication as the two video Formats (DA-C): the tree and the Skim lens
  // already carry `sections`. `reels` goes too — a newsletter is not cut into Shorts,
  // so the lane was declaring a mark this Format's writer never makes. `takes` joins
  // for the same reason it joins the others: alternates had no document-wide view.
  timelineLanes: ['threads', 'promises', 'takes'],
  previewLenses: ['preview.paginated', 'preview.skim'],
  shipPresets: ['export.email-html', 'export.plaintext'],
  repurposeTargets: [],
  // The same reason the Short Format declares it above: a newsletter version of a video
  // belongs to that video's job, and a job hands off under one recipe (ADR 0037 §3).
  // It produces fewer files than the script does, because `buildPublishRegistry` leaves
  // an empty artifact out — which is the shape that keeps one empty list from costing
  // the writer the rest.
  deliverableSetIds: ['publish.long-video'],
  methodTags: ['newsletter'],
}
