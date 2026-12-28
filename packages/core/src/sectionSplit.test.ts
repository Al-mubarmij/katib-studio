import { describe, expect, it } from 'vitest'
import {
  addHeldBeat,
  addPromiseSetup,
  addRangeComment,
  createBreathMark,
  createDoNotTranslate,
  createPronunciationAnchor,
  createScreenNote,
  createShotRow,
  updateSection,
  withTranslations,
  withTranslatorNotes,
  type StudioDocument,
} from './document'
import { addMaterial, addMaterialPassageLink } from './materialActs'
import { deliverablesOf } from './documentDeliverables'
import { linkMaterialToSection, documentLinks } from './lineage'
import { translationStaleness } from './translations'
import { joinSectionWithNext } from './sectionJoin'
import { canJoinSectionWithNext, canSplitSectionAt, isSplittableOffset, splitSectionAt } from './sectionSplit'

const NOW = '2026-09-03T00:00:00.000Z'

/**
 * 'Alpha bravo charlie. Delta echo foxtrot.'
 *  0         1         2         3
 *  0123456789012345678901234567890123456789
 * The cut is at 21 — right after "charlie. " and right before "Delta".
 */
const BODY = 'Alpha bravo charlie. Delta echo foxtrot.'
const AT = BODY.indexOf('Delta')
const FIRST = BODY.slice(0, AT)
const SECOND = BODY.slice(AT)

const base = (body = BODY): StudioDocument => ({
  id: 'doc',
  title: 'Script',
  formatId: 'long',
  status: 'draft',
  sections: [
    { id: 'one', title: 'One', body },
    { id: 'two', title: 'Two', body: 'The section after.' },
  ],
  createdAt: NOW,
  updatedAt: NOW,
})

/** A fresh id source, so every test reads the ids it will assert on. */
const minter = (prefix = 'new') => {
  let n = 0
  return { mintId: () => `${prefix}-${(n += 1)}` }
}

describe('splitSectionAt — the body divides, the first half keeps the identity', () => {
  it('puts the new section immediately after, with the words after the cut and no title', () => {
    const next = splitSectionAt(base(), 'one', AT, minter())
    expect(next.sections.map((section) => section.id)).toEqual(['one', 'new-1', 'two'])
    expect(next.sections[0]).toEqual({ id: 'one', title: 'One', body: FIRST })
    expect(next.sections[1]).toEqual({ id: 'new-1', title: '', body: SECOND })
  })

  it('splits at the very start and at the very end rather than refusing', () => {
    const atStart = splitSectionAt(base(), 'one', 0, minter())
    expect(atStart.sections[0]!.body).toBe('')
    expect(atStart.sections[1]!.body).toBe(BODY)

    const atEnd = splitSectionAt(base(), 'one', BODY.length, minter())
    expect(atEnd.sections[0]!.body).toBe(BODY)
    expect(atEnd.sections[1]!.body).toBe('')
  })

  it('refuses an unknown section, an offset that is not a real place, and a clashing minted id', () => {
    const doc = base()
    expect(splitSectionAt(doc, 'no-such-section', 3, minter())).toBe(doc)
    expect(splitSectionAt(doc, 'one', -1, minter())).toBe(doc)
    expect(splitSectionAt(doc, 'one', BODY.length + 1, minter())).toBe(doc)
    expect(splitSectionAt(doc, 'one', 2.5, minter())).toBe(doc)
    expect(splitSectionAt(doc, 'one', 3, { mintId: () => '' })).toBe(doc)
    expect(splitSectionAt(doc, 'one', 3, { mintId: () => 'two' })).toBe(doc)
  })

  it('refuses a cut inside a grapheme cluster, in Arabic and in an emoji alike', () => {
    // An Arabic letter carrying a diacritic is ONE cluster over two code units.
    const arabic = 'مَرحبا'
    expect(isSplittableOffset(arabic, 1)).toBe(false) // between م and its fatha
    expect(isSplittableOffset(arabic, 2)).toBe(true)
    const emoji = 'a👩🏽‍💻b'
    expect(isSplittableOffset(emoji, 2)).toBe(false)
    expect(isSplittableOffset(emoji, 1)).toBe(true)
    const doc = base(arabic)
    expect(splitSectionAt(doc, 'one', 1, minter())).toBe(doc)
    expect(canSplitSectionAt(doc, 'one', 1)).toBe(false)
    expect(canSplitSectionAt(doc, 'one', 2)).toBe(true)
  })

  it('divides an Arabic body and a mixed-direction one at their own boundaries', () => {
    const arabic = 'مرحبا بالعالم. هذا نص عربي.'
    const cut = arabic.indexOf('هذا')
    const split = splitSectionAt(base(arabic), 'one', cut, minter())
    expect(split.sections[0]!.body).toBe('مرحبا بالعالم. ')
    expect(split.sections[1]!.body).toBe('هذا نص عربي.')
    expect(split.sections[0]!.body + split.sections[1]!.body).toBe(arabic)

    const mixed = 'Intro مرحبا bye. Then نص more.'
    const mixedCut = mixed.indexOf('Then')
    const mixedSplit = splitSectionAt(base(mixed), 'one', mixedCut, minter())
    expect(mixedSplit.sections[0]!.body + mixedSplit.sections[1]!.body).toBe(mixed)
    expect(mixedSplit.sections[1]!.body).toBe('Then نص more.')
  })
})

describe('splitSectionAt — every anchored record goes where its own words went', () => {
  const anchored = (): StudioDocument => {
    let doc = base()
    doc = addRangeComment(doc, 'one', BODY.indexOf('bravo'), BODY.indexOf('bravo') + 5, 'before', {
      commentId: 'c-before', anchorId: 'a-before', now: NOW,
    })
    doc = addRangeComment(doc, 'one', BODY.indexOf('echo'), BODY.indexOf('echo') + 4, 'after', {
      commentId: 'c-after', anchorId: 'a-after', now: NOW,
    })
    doc = addRangeComment(doc, 'one', BODY.indexOf('charlie'), BODY.indexOf('Delta') + 5, 'across', {
      commentId: 'c-across', anchorId: 'a-across', now: NOW,
    })
    return doc
  }

  it('keeps a record that ends at or before the cut, and re-captures its context', () => {
    const next = splitSectionAt(anchored(), 'one', AT, minter())
    const before = next.comments!.find((comment) => comment.id === 'c-before')!
    expect(before.anchor.sectionId).toBe('one')
    expect(before.anchor.start).toBe(BODY.indexOf('bravo'))
    expect(before.anchor.state).toBe('attached')
    expect(FIRST.slice(before.anchor.start, before.anchor.end)).toBe('bravo')
  })

  it('moves a record that starts at or after the cut, shifting it onto the new section', () => {
    const next = splitSectionAt(anchored(), 'one', AT, minter())
    const after = next.comments!.find((comment) => comment.id === 'c-after')!
    expect(after.anchor.sectionId).toBe('new-1')
    expect(after.anchor.state).toBe('attached')
    expect(after.anchor.start).toBe(BODY.indexOf('echo') - AT)
    expect(SECOND.slice(after.anchor.start, after.anchor.end)).toBe('echo')
  })

  it('detaches a record that straddles the cut, and leaves it on the first half', () => {
    const next = splitSectionAt(anchored(), 'one', AT, minter())
    const across = next.comments!.find((comment) => comment.id === 'c-across')!
    expect(across.anchor.sectionId).toBe('one')
    expect(across.anchor.state).toBe('detached')
    expect(across.anchor.quote).toBe('charlie. Delta')
    expect(across.body).toBe('across') // the writer's words are untouched
  })

  it('places the shot rows, screen notes, do-not-translate marks and pronunciation anchors by the same rule', () => {
    let doc = base()
    doc = createShotRow(doc, 'one', BODY.indexOf('bravo'), BODY.indexOf('bravo') + 5, {
      rowId: 'row', anchorId: 'row-a', now: NOW,
    })
    doc = createScreenNote(doc, 'one', BODY.indexOf('echo'), BODY.indexOf('echo') + 4, 'lower-third', {
      noteId: 'note', anchorId: 'note-a', now: NOW,
    })
    doc = createDoNotTranslate(doc, 'one', BODY.indexOf('foxtrot'), BODY.indexOf('foxtrot') + 7, {
      markId: 'dnt', anchorId: 'dnt-a', now: NOW,
    })
    doc = createPronunciationAnchor(doc, 'one', BODY.indexOf('Alpha'), BODY.indexOf('Alpha') + 5, {
      termId: 'term', anchorId: 'term-a', now: NOW,
    })
    const next = deliverablesOf(splitSectionAt(doc, 'one', AT, minter()))
    expect(next.shots![0]!.anchor.sectionId).toBe('one')
    expect(next.terms![0]!.anchor!.sectionId).toBe('one')
    expect(next.screenNotes![0]!.anchor.sectionId).toBe('new-1')
    expect(next.screenNotes![0]!.anchor.start).toBe(BODY.indexOf('echo') - AT)
    expect(next.doNotTranslate![0]!.anchor.sectionId).toBe('new-1')
    expect(next.doNotTranslate![0]!.anchor.start).toBe(BODY.indexOf('foxtrot') - AT)
  })

  it('carries a Material passage link by its manuscript end, leaving the source end alone', () => {
    let doc = addMaterial(base(), { id: 'mat', title: 'Source', sources: [{ id: 'src', text: 'A book' }], body: 'echo lives here too.' })
    doc = addMaterialPassageLink(doc, 'mat', 0, 4, 'one', BODY.indexOf('echo'), BODY.indexOf('echo') + 4, {
      linkId: 'pl', materialAnchorId: 'pl-m', manuscriptAnchorId: 'pl-s', now: NOW,
    })
    expect(doc.passageLinks).toHaveLength(1)
    const next = splitSectionAt(doc, 'one', AT, minter())
    const link = next.passageLinks![0]!
    expect(link.manuscript.sectionId).toBe('new-1')
    expect(link.manuscript.start).toBe(BODY.indexOf('echo') - AT)
    expect(link.material).toEqual(doc.passageLinks![0]!.material)
  })

  it('moves a breath mark strictly after the cut, and leaves one sitting exactly on it', () => {
    let doc = createBreathMark(base(), 'one', BODY.indexOf('bravo'), { id: 'b-before' })
    doc = createBreathMark(doc, 'one', AT, { id: 'b-on' })
    doc = createBreathMark(doc, 'one', BODY.indexOf('echo'), { id: 'b-after' })
    const marks = splitSectionAt(doc, 'one', AT, minter()).breathMarks!
    expect(marks.find((mark) => mark.id === 'b-before')).toEqual({ id: 'b-before', sectionId: 'one', position: BODY.indexOf('bravo') })
    expect(marks.find((mark) => mark.id === 'b-on')).toEqual({ id: 'b-on', sectionId: 'one', position: AT })
    expect(marks.find((mark) => mark.id === 'b-after')).toEqual({ id: 'b-after', sectionId: 'new-1', position: BODY.indexOf('echo') - AT })
  })

  it('leaves a record that was already detached where it was', () => {
    const doc = addRangeComment(base(), 'one', BODY.indexOf('bravo'), BODY.indexOf('bravo') + 5, 'gone', {
      commentId: 'c', anchorId: 'a', now: NOW,
    })
    // Rewrite the words the comment held, so it detaches the ordinary way.
    const rewritten = updateSection(doc, 'one', { body: 'Nothing of the old words. Delta echo foxtrot.' })
    expect(rewritten.comments![0]!.anchor.state).toBe('detached')
    const next = splitSectionAt(rewritten, 'one', rewritten.sections[0]!.body.indexOf('Delta'), minter())
    expect(next.comments![0]!.anchor.sectionId).toBe('one')
    expect(next.comments![0]!.anchor.state).toBe('detached')
  })
})

describe('splitSectionAt — the words their own properties follow, and the section facts that stay', () => {
  it('splits a formatting run across the cut and keeps each half on its own section', () => {
    const doc = updateSection(base(), 'one', {
      body: BODY,
      marks: [{ kind: 'bold', start: BODY.indexOf('charlie'), end: BODY.indexOf('echo') }],
    })
    const next = splitSectionAt(doc, 'one', AT, minter())
    expect(next.sections[0]!.marks).toEqual([{ kind: 'bold', start: BODY.indexOf('charlie'), end: AT }])
    expect(next.sections[1]!.marks).toEqual([{ kind: 'bold', start: 0, end: BODY.indexOf('echo') - AT }])
  })

  it('leaves the section with no formatting carrying no marks key at all', () => {
    const next = splitSectionAt(base(), 'one', AT, minter())
    expect('marks' in next.sections[0]!).toBe(false)
    expect('marks' in next.sections[1]!).toBe(false)
  })

  it('copies the lanes onto the new section, because both halves are still that passage', () => {
    const doc = updateSection(base(), 'one', { threads: ['Ali', 'Motif'] })
    const next = splitSectionAt(doc, 'one', AT, minter())
    expect(next.sections[0]!.threads).toEqual(['Ali', 'Motif'])
    expect(next.sections[1]!.threads).toEqual(['Ali', 'Motif'])
  })

  it('copies the Material links onto the new section with fresh ids and the original timestamps', () => {
    let doc = addMaterial(base(), { id: 'mat', title: 'Source', sources: [{ id: 'src', text: 'A book' }], body: 'notes' })
    doc = linkMaterialToSection(doc, 'mat', 'one', { id: 'link', now: NOW })
    const next = splitSectionAt(doc, 'one', AT, minter())
    const links = documentLinks(next)
    expect(links).toHaveLength(2)
    expect(links[0]).toEqual({ id: 'link', materialId: 'mat', sectionId: 'one', createdAt: NOW })
    expect(links[1]).toEqual({ id: 'new-2', materialId: 'mat', sectionId: 'new-1', createdAt: NOW })
  })

  it('copies the Format role onto the new section, the way a split copies classifying metadata', () => {
    const doc = base()
    const roled = { ...doc, sections: [{ ...doc.sections[0]!, role: 'hook' }, doc.sections[1]!] }
    const next = splitSectionAt(roled, 'one', AT, minter())
    expect(next.sections[0]!.role).toBe('hook')
    expect(next.sections[1]!.role).toBe('hook')
  })

  it('gives the new part no role when the role’s slot allows one section (ADR 0242 §4)', () => {
    const doc = base()
    const roled = { ...doc, sections: [{ ...doc.sections[0]!, role: 'hook' }, doc.sections[1]!] }
    const slots = [
      { role: 'hook', label: 'Hook', max: 1 },
      { role: 'beat', label: 'Beat' },
    ]
    const single = splitSectionAt(roled, 'one', AT, { ...minter(), slots })
    expect(single.sections[0]!.role).toBe('hook')
    expect('role' in single.sections[1]!).toBe(false)

    const many = { ...doc, sections: [{ ...doc.sections[0]!, role: 'beat' }, doc.sections[1]!] }
    expect(splitSectionAt(many, 'one', AT, { ...minter(), slots }).sections[1]!.role).toBe('beat')
    // A split undone by a join is still the document it was.
    expect(joinSectionWithNext(single, 'one')).toEqual(roled)
  })

  it('keeps a paragraph’s direction with the paragraph, on whichever half holds it, and on both when the cut divides it', () => {
    const body = 'English one.\n\nعربي هنا ثم كلمات.\n\nBrand 2026'
    const arabicAt = body.indexOf('عربي')
    const brandAt = body.indexOf('Brand')
    let doc = updateSection(base(body), 'one', {
      paragraphDirections: [
        { start: arabicAt, end: arabicAt + 'عربي هنا ثم كلمات.'.length, dir: 'rtl' },
        { start: brandAt, end: body.length, dir: 'rtl' },
      ],
    })
    // At a paragraph's start: the Arabic paragraph and the brand line go to the new part.
    const atStart = splitSectionAt(doc, 'one', arabicAt, minter())
    expect('paragraphDirections' in atStart.sections[0]!).toBe(false)
    expect(atStart.sections[1]!.paragraphDirections).toEqual([
      { start: 0, end: 'عربي هنا ثم كلمات.'.length, dir: 'rtl' },
      { start: brandAt - arabicAt, end: body.length - arabicAt, dir: 'rtl' },
    ])
    // Inside the Arabic paragraph: both halves of it stay right to left.
    const inside = body.indexOf('ثم')
    const divided = splitSectionAt(doc, 'one', inside, minter())
    expect(divided.sections[0]!.paragraphDirections).toEqual([{ start: arabicAt, end: inside, dir: 'rtl' }])
    expect(divided.sections[1]!.paragraphDirections![0]).toEqual({ start: 0, end: 'ثم كلمات.'.length, dir: 'rtl' })
    expect(joinSectionWithNext(divided, 'one')).toEqual(doc)
    doc = atStart
    expect(joinSectionWithNext(doc, 'one').sections[0]!.paragraphDirections).toHaveLength(2)
  })

  it('leaves every authored whole-section fact on the half that keeps the identity', () => {
    let doc = base()
    doc = { ...doc, sections: [{ ...doc.sections[0]!, role: 'hook', reel: true, intention: 'wants out', obstacle: 'the door' }, doc.sections[1]!] }
    doc = addHeldBeat(doc, 'one', 2, 'let it land', { id: 'beat', now: NOW })
    doc = addPromiseSetup(doc, 'one', { id: 'promise', now: NOW })
    const next = splitSectionAt(doc, 'one', AT, minter())
    expect(next.sections[0]!.reel).toBe(true)
    expect(next.sections[0]!.intention).toBe('wants out')
    expect(next.sections[0]!.obstacle).toBe('the door')
    expect(next.heldBeats!.every((beat) => beat.sectionId === 'one')).toBe(true)
    expect(next.promises![0]!.setupSectionId).toBe('one')
    expect(next.sections[1]!.reel).toBeUndefined()
    expect(next.sections[1]!.intention).toBeUndefined()
    expect(next.sections[1]!.obstacle).toBeUndefined()
  })

  it('leaves the translation on the first half, where the shorter source now reads STALE', () => {
    const doc = withTranslatorNotes(
      withTranslations(base(), [
        { id: 't', language: 'Arabic', code: 'ar', sections: { one: 'ترجمة' }, reviewedSource: { one: BODY } },
      ]),
      { one: 'Say the name the Egyptian way.' },
    )
    expect(translationStaleness(doc.sections[0]!, doc.translations![0]!)).toBe(false)
    const next = splitSectionAt(doc, 'one', AT, minter())
    expect(next.translations![0]!.sections).toEqual({ one: 'ترجمة' })
    expect(translationStaleness(next.sections[0]!, next.translations![0]!)).toBe(true)
    expect(next.translatorNotes).toEqual({ one: 'Say the name the Egyptian way.' })
  })
})

describe('joinSectionWithNext — the inverse, and what it carries back', () => {
  /** Everything a section can hold, all of it on one side of the cut or the other. */
  const rich = (): StudioDocument => {
    let doc = base()
    doc = updateSection(doc, 'one', {
      body: BODY,
      threads: ['Ali'],
      marks: [{ kind: 'bold', start: BODY.indexOf('bravo'), end: BODY.indexOf('bravo') + 5 }],
    })
    doc = addRangeComment(doc, 'one', BODY.indexOf('bravo'), BODY.indexOf('bravo') + 5, 'before', {
      commentId: 'c-before', anchorId: 'a-before', now: NOW,
    })
    doc = addRangeComment(doc, 'one', BODY.indexOf('echo'), BODY.indexOf('echo') + 4, 'after', {
      commentId: 'c-after', anchorId: 'a-after', now: NOW,
    })
    doc = createBreathMark(doc, 'one', BODY.indexOf('echo'), { id: 'breath' })
    doc = createShotRow(doc, 'one', BODY.indexOf('foxtrot'), BODY.indexOf('foxtrot') + 7, {
      rowId: 'row', anchorId: 'row-a', now: NOW,
    })
    doc = createScreenNote(doc, 'one', BODY.indexOf('Alpha'), BODY.indexOf('Alpha') + 5, 'quote-card', {
      noteId: 'note', anchorId: 'note-a', now: NOW,
    })
    doc = addHeldBeat(doc, 'one', 2, 'let it land', { id: 'beat', now: NOW })
    doc = addPromiseSetup(doc, 'one', { id: 'promise', now: NOW })
    doc = addMaterial(doc, { id: 'mat', title: 'Source', sources: [{ id: 'src', text: 'A book' }], body: 'notes' })
    doc = linkMaterialToSection(doc, 'mat', 'one', { id: 'link', now: NOW })
    return doc
  }

  it('puts back exactly what a split took apart', () => {
    const before = rich()
    const split = splitSectionAt(before, 'one', AT, minter())
    expect(split).not.toEqual(before)
    expect(joinSectionWithNext(split, 'one')).toEqual(before)
  })

  it('puts back a document whose comment the cut had to detach', () => {
    const before = addRangeComment(base(), 'one', BODY.indexOf('charlie'), BODY.indexOf('Delta') + 5, 'across', {
      commentId: 'c', anchorId: 'a', now: NOW,
    })
    const split = splitSectionAt(before, 'one', AT, minter())
    expect(split.comments![0]!.anchor.state).toBe('detached')
    const rejoined = joinSectionWithNext(split, 'one')
    expect(rejoined.comments![0]!.anchor.state).toBe('attached')
    expect(rejoined).toEqual(before)
  })

  it('is an exact inverse for an Arabic body too', () => {
    const arabic = 'مرحبا بالعالم. هذا نص عربي.'
    let before = base(arabic)
    before = addRangeComment(before, 'one', 0, 5, 'تعليق', { commentId: 'c', anchorId: 'a', now: NOW })
    const split = splitSectionAt(before, 'one', arabic.indexOf('هذا'), minter())
    expect(joinSectionWithNext(split, 'one')).toEqual(before)
  })

  it('joins the bodies with nothing between them, and merges the lanes and the formatting', () => {
    let doc = base('First half.')
    doc = updateSection(doc, 'one', { threads: ['Ali'], marks: [{ kind: 'bold', start: 0, end: 5 }] })
    doc = updateSection(doc, 'two', {
      body: ' Second half.',
      threads: ['Ali', 'Motif'],
      marks: [{ kind: 'italic', start: 1, end: 7 }],
    })
    const joined = joinSectionWithNext(doc, 'one')
    expect(joined.sections).toHaveLength(1)
    expect(joined.sections[0]!.body).toBe('First half. Second half.')
    expect(joined.sections[0]!.threads).toEqual(['Ali', 'Motif'])
    expect(joined.sections[0]!.marks).toEqual([
      { kind: 'bold', start: 0, end: 5 },
      { kind: 'italic', start: 12, end: 18 },
    ])
  })

  it('carries the second section’s own records onto the first, held beats after the first section’s', () => {
    let doc = base('First.')
    doc = updateSection(doc, 'two', { body: ' Second.' })
    doc = addHeldBeat(doc, 'one', 1, 'one', { id: 'beat-one', now: NOW })
    doc = addHeldBeat(doc, 'two', 2, 'two', { id: 'beat-two', now: NOW })
    doc = addPromiseSetup(doc, 'two', { id: 'promise', now: NOW })
    doc = createBreathMark(doc, 'two', 1, { id: 'breath' })
    const joined = joinSectionWithNext(doc, 'one')
    expect(joined.heldBeats!.map((beat) => [beat.id, beat.sectionId])).toEqual([
      ['beat-one', 'one'],
      ['beat-two', 'one'],
    ])
    expect(joined.promises![0]!.setupSectionId).toBe('one')
    expect(joined.breathMarks![0]).toEqual({ id: 'breath', sectionId: 'one', position: 'First.'.length + 1 })
  })

  it('keeps the first section’s title and role, as they are, even when the first has none (ADR 0242 §4)', () => {
    const both = joinSectionWithNext(base('a'), 'one')
    expect(both.sections[0]!.title).toBe('One')

    let roles = base('a')
    roles = { ...roles, sections: [{ ...roles.sections[0]!, role: 'context' }, { ...roles.sections[1]!, role: 'hook' }] }
    expect(joinSectionWithNext(roles, 'one').sections[0]!.role).toBe('context')

    let blank = base('a')
    blank = { ...blank, sections: [{ ...blank.sections[0]!, title: '' }, { ...blank.sections[1]!, role: 'cta' }] }
    const kept = joinSectionWithNext(blank, 'one')
    expect(kept.sections[0]!.title).toBe('')
    expect(kept.sections[0]!.role).toBeUndefined()
    expect('role' in kept.sections[0]!).toBe(false)
  })

  it('puts a blank line between two bodies written apart, and moves everything in the second along by it', () => {
    let doc = base('First paragraph.')
    doc = updateSection(doc, 'two', { body: 'Second paragraph.', marks: [{ kind: 'bold', start: 0, end: 6 }] })
    doc = addRangeComment(doc, 'two', 0, 6, 'on the second', { commentId: 'c', anchorId: 'a', now: NOW })
    doc = createBreathMark(doc, 'two', 6, { id: 'breath' })
    const joined = joinSectionWithNext(doc, 'one', { writtenApart: true })
    const seam = 'First paragraph.\n\n'.length
    expect(joined.sections[0]!.body).toBe('First paragraph.\n\nSecond paragraph.')
    expect(joined.sections[0]!.marks).toEqual([{ kind: 'bold', start: seam, end: seam + 6 }])
    const anchor = joined.comments![0]!.anchor
    expect([anchor.state, anchor.sectionId, anchor.start, anchor.end]).toEqual(['attached', 'one', seam, seam + 6])
    expect(joined.sections[0]!.body.slice(anchor.start, anchor.end)).toBe('Second')
    expect(joined.breathMarks![0]).toEqual({ id: 'breath', sectionId: 'one', position: seam + 6 })
  })

  it('adds no line where one already stands, or where either body is empty', () => {
    const endsBlank = updateSection(base('First.\n\n'), 'two', { body: 'Second.' })
    expect(joinSectionWithNext(endsBlank, 'one', { writtenApart: true }).sections[0]!.body).toBe('First.\n\nSecond.')
    const empty = updateSection(base(''), 'two', { body: 'Second.' })
    expect(joinSectionWithNext(empty, 'one', { writtenApart: true }).sections[0]!.body).toBe('Second.')
    // Two halves of a split (written apart: false, the default) join with nothing between.
    expect(joinSectionWithNext(updateSection(base('First.'), 'two', { body: 'Second.' }), 'one').sections[0]!.body)
      .toBe('First.Second.')
  })

  it('joins translations written apart with a blank line too, and keeps both halves confirmed', () => {
    let doc = base('First.')
    doc = updateSection(doc, 'two', { body: 'Second.' })
    doc = withTranslations(doc, [
      { id: 't', language: 'Arabic', code: 'ar', sections: { one: 'الأول.', two: 'الثاني.' }, reviewedSource: { one: 'First.', two: 'Second.' } },
    ])
    const joined = joinSectionWithNext(doc, 'one', { writtenApart: true })
    expect(joined.translations![0]!.sections).toEqual({ one: 'الأول.\n\nالثاني.' })
    expect(translationStaleness(joined.sections[0]!, joined.translations![0]!)).toBe(false)
  })

  it('keeps each paragraph’s direction on the paragraph it was set on', () => {
    let doc = base('English first.')
    doc = updateSection(doc, 'two', { body: 'Brand 2026', paragraphDirections: [{ start: 0, end: 10, dir: 'rtl' }] })
    const joined = joinSectionWithNext(doc, 'one', { writtenApart: true })
    const at = 'English first.\n\n'.length
    expect(joined.sections[0]!.paragraphDirections).toEqual([{ start: at, end: at + 10, dir: 'rtl' }])
  })

  it('joins two translations and their fingerprints, and reads STALE when only one half was confirmed', () => {
    let doc = base('First.')
    doc = updateSection(doc, 'two', { body: ' Second.' })
    doc = withTranslations(doc, [
      { id: 't', language: 'Arabic', code: 'ar', sections: { one: 'الأول.', two: ' الثاني.' }, reviewedSource: { one: 'First.', two: ' Second.' } },
    ])
    const joined = joinSectionWithNext(doc, 'one')
    expect(joined.translations![0]!.sections).toEqual({ one: 'الأول. الثاني.' })
    expect(translationStaleness(joined.sections[0]!, joined.translations![0]!)).toBe(false)

    const halfConfirmed = withTranslations(doc, [
      { id: 't', language: 'Arabic', code: 'ar', sections: { one: 'الأول.' }, reviewedSource: { one: 'First.' } },
    ])
    const halfJoined = joinSectionWithNext(halfConfirmed, 'one')
    expect(translationStaleness(halfJoined.sections[0]!, halfJoined.translations![0]!)).toBe(true)
  })

  it('keeps both translator notes when both were written, and links a material only once', () => {
    let doc = addMaterial(base('First.'), { id: 'mat', title: 'S', sources: [{ id: 'src', text: 'x' }], body: 'y' })
    doc = withTranslatorNotes(doc, { one: 'First note.', two: 'Second note.' })
    doc = linkMaterialToSection(doc, 'mat', 'one', { id: 'link-one', now: NOW })
    doc = linkMaterialToSection(doc, 'mat', 'two', { id: 'link-two', now: NOW })
    const joined = joinSectionWithNext(doc, 'one')
    expect(joined.translatorNotes).toEqual({ one: 'First note.\n\nSecond note.' })
    expect(documentLinks(joined)).toEqual([{ id: 'link-one', materialId: 'mat', sectionId: 'one', createdAt: NOW }])
  })

  it('refuses when there is nothing after it', () => {
    const doc = base()
    expect(canJoinSectionWithNext(doc, 'one')).toBe(true)
    expect(canJoinSectionWithNext(doc, 'two')).toBe(false)
    expect(joinSectionWithNext(doc, 'two')).toBe(doc)
    expect(joinSectionWithNext(doc, 'no-such-section')).toBe(doc)
  })
})

it('keeps the Notes of both parts it joins, for whoever builds from them', () => {
  const doc = base()
  const noted = (one: string | undefined, two: string) => ({ ...doc, sections: [{ ...doc.sections[0]!, ...(one && { handoffNote: one }) }, { ...doc.sections[1]!, handoffNote: two }] })
  expect(joinSectionWithNext(noted('Over the picture', 'Links to the shop'), 'one').sections[0]!.handoffNote).toBe('Over the picture\nLinks to the shop')
  expect(joinSectionWithNext(noted(undefined, 'Links to the shop'), 'one').sections[0]!.handoffNote).toBe('Links to the shop')
})
