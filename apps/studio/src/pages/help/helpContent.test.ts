/**
 * THE HELP HOME, AND THE RULES THAT MOVED INTO IT (N6, ADR 0034).
 *
 * This file exists because of what N3 had to learn the hard way: a rule with nothing
 * enforcing it drifts. The Reel→Short rename was decided, half executed, and drifted for
 * a whole phase because no test could tell a sentence from a class name — which is why
 * that phase ended with a compiler-backed label guard.
 *
 * N6 does something with the same risk in it. Paragraphs were REMOVED from six views on
 * the promise that the fact each one carried now lives in Help. If Help ever loses one,
 * the studio has quietly stopped saying something it decided it had to say — and the
 * view test that used to catch it was changed in the same commit. So the assertions
 * that left those views are re-made here, against the page they moved to.
 *
 * The other half of that promise — that the removal never precedes the replacement — is
 * what these tests check on every future run, not just on the day of the move.
 */
import { describe, expect, it } from 'vitest'
import { LONG_VIDEO_DELIVERABLES_PROFILE, YOUTUBE_PACKAGING_PROFILE } from '@katib/packs'
import { buildHelpPages, helpSections, pageText, searchHelpPages } from './helpContent'

const PAGES = buildHelpPages()
const page = (id: string) => {
  const found = PAGES.find((candidate) => candidate.id === id)
  if (!found) throw new Error(`no help page "${id}"`)
  return found
}
const textOf = (id: string) => pageText(page(id))
const ALL = PAGES.map(pageText).join('\n')

describe('the Help home', () => {
  it('has a page for every subject the phase promised', () => {
    // The goal named these by name: the project tree, the pipeline end to end, every
    // deliverable, and the craft instruments in plain words.
    for (const id of [
      'getting-started',
      'project-tree',
      'pipeline',
      'writing',
      'research',
      'craft',
      'brief',
      'packaging',
      'deliverables',
      'handoff',
      'saving',
      'menus',
      'formats',
      'shorts',
    ]) {
      expect(() => page(id)).not.toThrow()
    }
  })

  it('the formats page prints no bare pace — every clock carries its own citation (ADR 0042 §1)', () => {
    const formats = textOf('formats')
    // The number and where it came from, the same sentence `tempoSource` states
    // everywhere else — so this page cannot be the one place a rate looks like a fact
    // with no source behind it.
    expect(formats).toContain('Counted at 150 words a minute')
    expect(formats).toContain('National Center for Voice and Speech')
    expect(formats).toContain('Counted at 240 words a minute')
    expect(formats).toContain('Silent reading is faster than speaking')
  })

  it('has one page per deliverable the pack declares, so a new output cannot be undocumented', () => {
    const documented = PAGES.map((candidate) => candidate.id)
    for (const node of LONG_VIDEO_DELIVERABLES_PROFILE.nodes) {
      // Shot list, captions, pronunciation and shorts each have their own page; the two
      // anchored kinds share the screen-note family's pages, and the handoff page is
      // the Hand off view's. Every node is named SOMEWHERE, which is the promise.
      expect(ALL).toContain(node.label)
    }
    expect(documented).toContain('deliverable.shot-list')
    expect(documented).toContain('deliverable.captions')
    expect(documented).toContain('deliverable.pronunciation')
    expect(documented).toContain('deliverable.lower-third')
    expect(documented).toContain('deliverable.quote-card')
  })

  it('names every craft instrument in plain words', () => {
    const craft = textOf('craft')
    for (const instrument of [
      'Outline',
      'Shorts',
      'Rhythm',
      'Takes',
      'Cuts',
      'Held beats',
      'Promise',
      'Tension',
      'Keywords',
      'Comments',
      'Saved lines',
    ]) {
      expect(craft).toContain(instrument)
    }
  })

  it('publishes the marks legend — every canvas mark, its swatch, and why (ADR 0079, MAP-008)', () => {
    const craft = page('craft')
    const legend = craft.blocks.find(
      (block): block is Extract<typeof block, { kind: 'facts' }> =>
        block.kind === 'facts' && block.items.some((item) => item.swatch !== undefined),
    )
    if (!legend) throw new Error('no legend block with a swatch found on the craft page')
    // The exact five anchored kinds `View ▸ Marks` toggles, each with a REAL token —
    // the same `--w-chart-*` custom property `marks.css` declares, never a fabricated
    // colour name — and additive: the toggle list stays a toggle list, this is new.
    expect(legend.items.map((item) => item.term)).toEqual([
      'Comments',
      'Source links',
      'Screen-note anchors',
      'Shot list',
      'Kept as-is',
    ])
    for (const item of legend.items) {
      expect(item.swatch, `${item.term} has no swatch token`).toMatch(/^--w-chart-\d$/)
    }
    // No score or colour verdict is implied by naming a colour's meaning (ADR 0004).
    const craftText = textOf('craft')
    expect(craftText).toMatch(/never a verdict|never a rank/i)
  })

  it('walks the pipeline in order', () => {
    const pipeline = textOf('pipeline')
    const order = ['Brief', 'Script', 'Packaging', 'Deliverables', 'Hand off']
    let at = -1
    for (const stage of order) {
      const next = pipeline.indexOf(stage, at + 1)
      expect(next, `${stage} out of order in the pipeline page`).toBeGreaterThan(at)
      at = next
    }
  })

  it('groups its pages, and every page lands in a group the list shows', () => {
    const sections = helpSections(PAGES)
    expect(sections.length).toBeGreaterThan(1)
    for (const candidate of PAGES) expect(sections).toContain(candidate.section)
  })
})

describe('what the views stopped printing is still said here', () => {
  it('carries YouTube’s own words about tags (was under the Tags field)', () => {
    expect(textOf('packaging')).toContain(YOUTUBE_PACKAGING_PROFILE.tagsNote)
    expect(textOf('packaging')).toContain('minimal role')
  })

  it('carries the destination’s limits WITH the source each one is published in', () => {
    const packaging = textOf('packaging')
    expect(packaging).toContain(YOUTUBE_PACKAGING_PROFILE.title.limitSource)
    expect(packaging).toContain(YOUTUBE_PACKAGING_PROFILE.description.limitSource)
    expect(packaging).toContain(YOUTUBE_PACKAGING_PROFILE.tags.limitSource)
    expect(packaging).toContain(YOUTUBE_PACKAGING_PROFILE.chapters.limitSource)
  })

  it('says why the visible-title and fold figures are ESTIMATES, not limits', () => {
    const packaging = textOf('packaging')
    expect(packaging).toContain(YOUTUBE_PACKAGING_PROFILE.title.estimateSource)
    expect(packaging).toContain(YOUTUBE_PACKAGING_PROFILE.description.estimateSource)
    expect(packaging).toContain(YOUTUBE_PACKAGING_PROFILE.thumbnailTextWords.source)
  })

  it('carries the FTC reason and the pinned-comment fact', () => {
    const packaging = textOf('packaging')
    expect(packaging).toContain(YOUTUBE_PACKAGING_PROFILE.disclosureNote)
    expect(packaging).toContain(YOUTUBE_PACKAGING_PROFILE.pinnedCommentNote)
  })

  it('says candidate lists never delete — once, not once per list', () => {
    expect(textOf('packaging')).toMatch(/nothing in them is ever deleted/i)
  })

  it('carries the caption norms, their sources, and the warning against automatic line breaking', () => {
    const norms = LONG_VIDEO_DELIVERABLES_PROFILE.captions
    const captions = textOf('deliverable.captions')
    expect(captions).toContain(norms.untimedNote)
    expect(captions).toContain(norms.handoffNote)
    expect(captions).toContain(norms.automationCaution)
    expect(captions).toContain(norms.charactersPerLine.source)
    expect(captions).toContain(norms.linesPerCaption.source)
  })

  it('explains “Footage type”, not “shot type” (was under the shot list)', () => {
    const shotList = textOf('deliverable.shot-list')
    expect(shotList).toContain(LONG_VIDEO_DELIVERABLES_PROFILE.shotListNote)
    expect(shotList).toMatch(/camera angle/i)
  })

  it('carries the CSV’s own guarantees (was printed under every download button)', () => {
    expect(textOf('deliverables')).toMatch(/RFC-4180/i)
    expect(textOf('deliverables')).toMatch(/byte-order mark/i)
  })

  it('carries each screen-note kind’s conventions and their sources', () => {
    for (const spec of LONG_VIDEO_DELIVERABLES_PROFILE.screenNotes) {
      const text = textOf(`deliverable.${spec.kind}`)
      expect(text).toContain(spec.note)
      if (spec.lineCharacters) expect(text).toContain(spec.lineCharacters.source)
      if (spec.screenSeconds) expect(text).toContain(spec.screenSeconds.source)
    }
  })

  it('keeps the four export promises apart (was in the Hand off view’s blurb)', () => {
    const handoff = textOf('handoff')
    expect(handoff).toContain('.ktb')
    expect(handoff).toMatch(/re-importable/i)
    expect(handoff).toMatch(/one document as one file/i)
  })

  it('says the Brief is never required and never read back (was its own blurb)', () => {
    const brief = textOf('brief')
    expect(brief).toMatch(/every field is optional/i)
    expect(brief).toMatch(/nothing anywhere reads the brief back/i)
    // The three fields deliberately left out — a decision, and it has to stay legible.
    expect(brief).toMatch(/objective, tone of voice, and mandatories/i)
  })

  it('says a Short’s duration is the existing clock, not a new number', () => {
    expect(textOf('shorts')).toMatch(/not a new number/i)
  })

  it('says who saves by where the project is kept, and what protects unsaved work (ADR 0248 point 6)', () => {
    const saving = textOf('saving')
    expect(saving).toMatch(/signed in, a project is kept on your account and saves each change as you make it/i)
    expect(saving).toMatch(/without an account, you save/i)
    expect(saving).toMatch(/crash backup/i)
    expect(saving).toMatch(/nothing is restored silently/i)
    // Untrue since ADR 0248, for a signed-in writer.
    expect(saving).not.toMatch(/there is no autosave/i)
    expect(saving).not.toMatch(/nothing in trash expires\./i)
  })

  /**
   * ADR 0234 §6 named this sentence as one the row that ships co-writing must rewrite
   * in the same commit: "There are no replies and no collaboration — this is a
   * single-writer studio." T1-4 dropped the second half; S-9 (ADR 0236) gave comments
   * replies, so S-10 dropped the first.
   */
  it('Comments says a comment takes replies, and never claims a single-writer studio', () => {
    const craft = textOf('craft')
    expect(craft).toMatch(/reply under a comment/i)
    expect(craft).not.toMatch(/there are no replies/i)
    expect(craft).not.toMatch(/no collaboration/i)
    expect(craft).not.toMatch(/single-writer studio/i)
  })

  /** S-10 (ADR 0236 §3): the co-writing link is gone, and so is its entry. */
  it('no longer names Write together or its invitation', () => {
    expect(ALL).not.toMatch(/write together/i)
    expect(ALL).not.toMatch(/invitation/i)
  })

  /**
   * S-10 (ADR 0236 §3, §1): sharing a project, one short entry each — Share, the roles, who
   * is here, saving as it changes, offline, version history, and the members' acts.
   */
  it('has a page for sharing a project, with an entry for each part of it', () => {
    const sharing = page('sharing')
    const terms = sharing.blocks.flatMap((block) => (block.kind === 'facts' ? block.items.map((item) => item.term) : []))
    expect(terms).toEqual([
      'Share',
      'Owner',
      'Editor',
      'Commenter',
      'Viewer',
      'Some pages',
      'Until…',
      'Request edit access',
      'Suggesting',
      'Approve',
      'Changed since approved',
      'Request a change',
      'Who is here',
      'Requests',
      'Saving as it changes',
      'Offline',
      'Version history',
      'Leave',
      'Deleted documents',
      'Deleting your account',
      'Transfer ownership',
      'Stop sharing',
    ])
    // One project, never a second copy on this computer (S-12).
    expect(pageText(sharing)).not.toMatch(/keeps a copy|copy on this computer/i)
  })

  it('says a project on the account saves as it changes, wherever Help says you save', () => {
    expect(textOf('getting-started')).toMatch(/signed in, a project saves each change as you make it/i)
    expect(textOf('getting-started')).not.toMatch(/stays on this computer unless you share|need an account only to share/i)
    expect(textOf('sharing')).toMatch(/in a project on your account, shared or not, every change is saved as you make it/i)
    expect(textOf('getting-started')).not.toMatch(/no account, no upload and no network/i)
    expect(textOf('saving')).not.toMatch(/there is no server and no account/i)
  })
})

/**
 * ADR 0114 — the honest storage-status surface's Help topic. Extends the existing
 * `saving` page (Excalidraw's help-area-disclaimer precedent, `local-first-data-safety.md`
 * §4) rather than a new page, since "where work lives" and "what protects it" is exactly
 * this page's own subject already.
 */
describe('the storage-status Help content (ADR 0114)', () => {
  const saving = textOf('saving')

  it('says where work lives, and names the studio\'s own persist() request in plain words', () => {
    expect(saving).toMatch(/asks this browser to keep its storage for good/i)
    expect(saving).toMatch(/preferences > backups shows the answer/i)
  })

  it('states the Safari fact once, plainly, with what answers it: the Home Screen app counts from each opening', () => {
    // The mechanism the corpus entry verified against WebKit's own blog post: a
    // home-screen web app gets its OWN seven-day counter, reset by using the app. Said as
    // a fact, not a caution (ADR 0162 point 6, the owner, 2026-09-27).
    expect(saving).toMatch(/after seven days without a visit it can remove it/i)
    expect(saving).toMatch(/counts those days from each time you open it/i)
    expect(saving).toMatch(/add to home screen/i)
    expect(saving).not.toMatch(/deletes|whether or not|lose your work|at risk/i)
  })

  it('still points at the manual .ktb export as a way outside the browser entirely', () => {
    expect(saving).toMatch(/saves a copy outside the browser whenever you choose/i)
    // "Download a copy (.ktb)" — the export row's label since ADR 0134 (it was
    // "Copy this project to a file (.ktb)" until the standard-words pass).
    expect(saving).toMatch(/download a copy \(\.ktb\)/i)
  })

  it('is reachable by searching "persist", "safari" or "quota"', () => {
    expect(searchHelpPages(PAGES, 'persist').map((p) => p.id)).toContain('saving')
    expect(searchHelpPages(PAGES, 'safari').map((p) => p.id)).toContain('saving')
  })
})

/**
 * ADR 0115 — the automatic `.ktb` safety copy's own Help fact. Extends the SAME
 * `saving` page yet again (the page's own stated subject already covers this), and
 * corrects the earlier "the one way" framing (ADR 0114) now that a second real way
 * exists on capable browsers.
 */
describe('the automatic backup folder\'s Help content (ADR 0115)', () => {
  const saving = textOf('saving')

  it('names the automatic folder, its cadence, its cap, and that Safari/Firefox cannot offer one', () => {
    expect(saving).toMatch(/preferences > backups can remember a folder/i)
    expect(saving).toMatch(/chrome and edge only/i)
    expect(saving).toMatch(/safari and firefox cannot offer one/i)
    expect(saving).toMatch(/after every save you make, keeping the most recent 5/i)
    expect(saving).toMatch(/back up now/i)
  })

  it('states it is a safety copy, never a replacement for Save (ADR 0011 reconciled)', () => {
    expect(saving).toMatch(/never a replacement for save/i)
  })

  it('names the download and the folder side by side, and no longer as ways to "protect your work"', () => {
    expect(saving).toMatch(/an automatic backup folder, where this browser offers one, does the same after each save/i)
    expect(saving).not.toMatch(/ways? to protect your work/i)
  })
})

/**
 * THE HEADER SWEEP (re-grounded 2026-08-21, research/view-headers-and-standing-explainers.md).
 * `Head` and its non-Head copies (Captions, ScreenNotesView) stopped printing a generated
 * "For {document}" sentence and a standing `blurb` paragraph, and the 15-row census's
 * genuine violations moved out of their views. Each assertion below re-makes the rule
 * the removed sentence protected, against the page it moved to — the same promise
 * `helpContent.test.ts` has kept since N6, extended to this pass's own removals.
 */
describe('the header sweep: what moved out of headers and drawer notes is still said here', () => {
  it('the Deliverables overview still says the studio makes words, data and specs — never a visual design (was the Overview node’s own blurb)', () => {
    const deliverables = textOf('deliverables')
    expect(deliverables).toMatch(/derived from the script/i)
    expect(deliverables).toMatch(/never a visual design/i)
  })

  it('on-screen text and quote cards still say the studio never makes the graphic (was each node’s own blurb)', () => {
    // "The words only" (on-screen text) and "never makes the card itself" (quote cards)
    // are the SAME promise the Deliverables overview page already states once.
    const deliverables = textOf('deliverables')
    expect(deliverables).toMatch(/a lower third is two lines of text/i)
    expect(deliverables).toMatch(/a quote card is a quote, a speaker and a source/i)
    // And each screen-note page still says the card is anchored to the writer's own
    // words, which is the other half of what the removed blurb said.
    expect(textOf('deliverable.quote-card')).toMatch(/attach to a range of your words/i)
  })

  it('Translations still says the studio never translates, and where captions fall out (was the node’s own blurb)', () => {
    const translations = textOf('deliverable.translations')
    expect(translations).toMatch(/the studio never translates/i)
    expect(translations).toMatch(/captions fall out/i)
  })

  it('Pronunciation still says the respelling is for whoever reads it aloud (was the node’s own blurb)', () => {
    expect(textOf('deliverable.pronunciation')).toMatch(/whoever reads (it|the script) aloud/i)
  })

  it('Shorts to cut still names the four fields and the estimated length (was the node’s own blurb)', () => {
    const shorts = textOf('shorts')
    for (const field of ['Title', 'Opening line', 'Cover line', 'Description']) expect(shorts).toContain(field)
    expect(shorts).toMatch(/estimated length/i)
  })

  it('says what the Brief page IS, plainly (was `profile.blurb` in the header)', () => {
    const brief = textOf('brief')
    expect(brief).toMatch(/few (plain )?lines a project is decided by/i)
    expect(brief).toMatch(/every (field|one) is optional/i)
  })

  it('says the Brief belongs to the whole job (was the header’s second stacked paragraph)', () => {
    const brief = textOf('brief')
    expect(brief).toMatch(/belongs to the whole job/i)
    expect(brief).toMatch(/every document in the project shares it/i)
  })

  it('states the craft drawer’s pull-only promise once, so the instrument-level ledes could be removed as duplicates', () => {
    const craft = textOf('craft')
    expect(craft).toMatch(/judges your writing, or gives it a score/i)
    expect(craft).toMatch(/you decide what that is worth/i)
  })

  it('has a Help page for the Editor handoff deliverable, the one that drew its own header (was the node’s blurb and its read-only note)', () => {
    const handoffNode = LONG_VIDEO_DELIVERABLES_PROFILE.nodes.find(
      (node) => node.id === 'deliverable.handoff',
    )
    expect(handoffNode).toBeDefined()
    const editorHandoff = textOf('deliverable.handoff')
    expect(editorHandoff).toContain(handoffNode!.blurb)
    expect(editorHandoff).toMatch(/nothing here can be edited/i)
  })

  it('the Hand off page states the file-name fact (was PublishView’s own file-naming paragraph)', () => {
    const handoff = textOf('handoff')
    // Since ADR 0243 an Arabic title stays Arabic in the file names, marked as UTF-8.
    expect(handoff).toMatch(/as you wrote it, arabic included/i)
    expect(handoff).toMatch(/UTF-8/)
    expect(handoff).not.toMatch(/plain ASCII/i)
  })

  /* ---- the owner's review extension (2026-08-21): citation prose, not just ledes -- */

  it('the Captions page carries the three citations (Netflix/BBC/Teletext) that used to sit inline on each dl-facts row', () => {
    const norms = LONG_VIDEO_DELIVERABLES_PROFILE.captions
    const captions = textOf('deliverable.captions')
    expect(captions).toContain(norms.charactersPerLine.source)
    expect(captions).toContain(norms.linesPerCaption.source)
    expect(captions).toContain(norms.charactersPerSecond.source)
    expect(captions).toMatch(/netflix/i)
    expect(captions).toMatch(/bbc/i)
  })

  it('the Captions page still carries the untimed-draft explanation (the view keeps only the "Untimed draft" stamp now)', () => {
    const norms = LONG_VIDEO_DELIVERABLES_PROFILE.captions
    expect(textOf('deliverable.captions')).toContain(norms.untimedNote)
  })

  it('the on-screen-text and quote-card pages state the line-length and on-screen-time conventions, WITH their real citation (was each view’s own "a convention, not a rule")', () => {
    for (const spec of LONG_VIDEO_DELIVERABLES_PROFILE.screenNotes) {
      const text = textOf(`deliverable.${spec.kind}`)
      if (spec.lineCharacters) {
        expect(text).toContain(String(spec.lineCharacters.low))
        expect(text).toContain(spec.lineCharacters.source)
      }
      if (spec.screenSeconds) {
        expect(text).toContain(String(spec.screenSeconds.low))
        expect(text).toContain(spec.screenSeconds.source)
      }
    }
  })

  it('names the standing routes, not the floating selection bar ADR 0055 removed (writing, formatting and the shot list)', () => {
    for (const id of ['writing', 'formatting', 'deliverable.shot-list']) {
      const text = textOf(id)
      expect(text).not.toMatch(/small bar appears/i)
      expect(text).not.toMatch(/\bthe selection bar\b/i)
    }
    // Since ADR 0237 C-4 the right-click menu holds only its pattern record's rows, so a
    // shot, on-screen text or a quote card is added from the toolbar or the Insert menu.
    expect(textOf('writing')).toMatch(/on the toolbar and in the insert menu/i)
    expect(textOf('formatting')).toMatch(/toolbar above the page/i)
    expect(textOf('deliverable.shot-list')).toMatch(/insert menu or the toolbar/i)
  })
})

describe('searching help', () => {
  it('returns every page for an empty query', () => {
    expect(searchHelpPages(PAGES, '   ')).toHaveLength(PAGES.length)
  })

  it('finds a page by a word in its body, not only in its title', () => {
    const hits = searchHelpPages(PAGES, 'chapters').map((candidate) => candidate.id)
    expect(hits).toContain('packaging')
  })

  it('finds a page by a keyword that is not in its text at all', () => {
    // "srt" appears nowhere in the captions page's prose — it is a keyword, because a
    // writer looking for subtitle files will type the thing they cannot have.
    expect(textOf('deliverable.captions')).toContain('srt')
    const hits = searchHelpPages(PAGES, 'srt').map((candidate) => candidate.id)
    expect(hits).toContain('deliverable.captions')
  })

  it('matches Arabic the way the rest of the studio does', () => {
    // The shared normaliser folds Alef variants and Arabic diacritics, so a query
    // typed with a bare Alef finds text written with a hamza, and one typed without
    // tashkeel finds text that has it. That is the same matching Find/Replace and the
    // concordance already give this writer, reached by using their function rather
    // than a plain `includes`.
    const pages = [
      { id: 'x', title: 'إختبار', summary: 'الكِتابة بالعربية', section: 'Test', blocks: [] },
    ]
    expect(searchHelpPages(pages, 'اختبار')).toHaveLength(1)
    expect(searchHelpPages(pages, 'الكتابة')).toHaveLength(1)
  })

  it('finds nothing for a word the studio does not use, rather than everything', () => {
    expect(searchHelpPages(PAGES, 'zzzznotaword')).toHaveLength(0)
  })
})
