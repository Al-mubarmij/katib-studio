import { describe, expect, it } from 'vitest'
import { updateSection, type Section, type StudioDocument } from './document'
import { duplicateDocument } from './duplicateDocument'
import { parseKtb, serializeKtb } from './ktb'
import { canKeepTake, deleteTake, keepTake, linesGone, linesIn, putLineBack, stepTake, tellTake, type LineWithTakes } from './lineTakes'
import { joinSectionWithNext } from './sectionJoin'
import { splitSectionAt } from './sectionSplit'
import { linksHeldInPlace } from './sharedProject/heldLinks'

const JOKE = 'My dad drives like the map is lying. He turned the phone face down. He said it was listening. Anyway, we got there.'
const LINE = 'He said it was listening.'

let n = 0
const stamp = () => ({ mintId: () => `id${String((n += 1)).padStart(3, '0')}`, at: `2026-12-28T10:00:${String(n % 60).padStart(2, '0')}.000Z` })

const make = (...bodies: string[]): StudioDocument => {
  n = 0
  const now = '2026-12-28T10:00:00.000Z'
  return { id: 'doc', title: 'Jokes', formatId: 'format.script', status: 'draft', notes: '', materials: [], promises: [], createdAt: now, updatedAt: now, sections: bodies.map((body, i) => ({ id: `s${i + 1}`, title: '', body })) }
}
const body = (doc: StudioDocument, id = 's1') => doc.sections.find((section) => section.id === id)!.body
const lines = (doc: StudioDocument, id = 's1') => linesIn(doc.sections.find((section) => section.id === id)!)
const write = (doc: StudioDocument, next: string, id = 's1') => updateSection(doc, id, { body: next })
const keep = (doc: StudioDocument, words = LINE, id = 's1') => {
  const start = body(doc, id).indexOf(words)
  return keepTake(doc, id, start, start + words.length, stamp())!.doc
}
/** The line's words typed over, as the first key and the rest. */
const typeOver = (doc: StudioDocument, words: string, id = 's1') => {
  const { start, end } = lines(doc, id)[0]!
  const all = body(doc, id)
  let next = write(doc, all.slice(0, start) + words[0]! + all.slice(end), id)
  for (let i = 1; i < words.length; i += 1) next = write(next, all.slice(0, start) + words.slice(0, i + 1) + all.slice(end), id)
  return next
}
const said = (line: LineWithTakes | undefined) => line?.takes.map(({ words, told }) => (told ? `[${words}]` : words))
const step = (doc: StudioDocument, by: 1 | -1 = 1, id = 's1') => stepTake(doc, lines(doc, id)[0]!, by)

const SECOND = 'Then it said: recalculating.'
const two = () => typeOver(keep(make(JOKE)), SECOND)

describe('another take of a line', () => {
  it('begins as the words selected, is typed over a letter at a time, and the first is kept', () => {
    const doc = two()
    expect(body(doc)).toBe(JOKE.replace(LINE, SECOND))
    expect(said(lines(doc)[0])).toEqual([LINE, `[${SECOND}]`])
  })

  it('steps both ways, round from the last to the first, and leaves each as it was on the page', () => {
    const doc = step(two())
    expect(body(doc)).toBe(JOKE)
    expect(said(lines(doc)[0])).toEqual([`[${LINE}]`, SECOND])
    expect(body(step(doc, -1))).toBe(JOKE.replace(LINE, SECOND))
  })

  it('left as it began is not kept, and the line is ordinary words again', () => {
    const doc = step(keep(two(), SECOND))
    expect(said(lines(doc)[0])).toEqual([`[${LINE}]`, SECOND])
    const alone = step(keep(make(JOKE)))
    expect([lines(alone), body(alone)]).toEqual([[], JOKE])
    // The same words selected again begin again.
    expect(said(lines(typeOver(keep(alone), 'No.'))[0])).toEqual([LINE, '[No.]'])
  })

  it('takes a third in the order they were kept', () => {
    const doc = typeOver(keep(two(), SECOND), 'It hung up on him.')
    expect(said(lines(doc)[0])).toEqual([LINE, SECOND, '[It hung up on him.]'])
  })

  it('keeps the formatting of each', () => {
    const start = JOKE.indexOf('listening')
    const bold = { ...make(JOKE) }
    bold.sections = [{ ...bold.sections[0]!, marks: [{ kind: 'bold', start, end: start + 9 }, { kind: 'italic', start: JOKE.indexOf('Anyway'), end: JOKE.indexOf('Anyway') + 6 }] }]
    const other = typeOver(keep(bold), SECOND)
    expect(other.sections[0]!.marks!.map(({ kind }) => kind)).toEqual(['italic'])
    const back = step(other).sections[0]!
    expect(back.marks!.map((mark) => [mark.kind, back.body.slice(mark.start, mark.end)])).toEqual([['bold', 'listening'], ['italic', 'Anyway']])
  })

  it('is refused over parts of two lines, and with nothing but a space selected', () => {
    const doc = typeOver(keep(two(), 'Anyway, we got there.'), 'We are still in the car.')
    expect(lines(doc)).toHaveLength(2)
    const [a, b] = lines(doc)
    expect(canKeepTake(doc, 's1', a!.start + 2, b!.end)).toBe(false)
    expect(canKeepTake(doc, 's1', a!.start, a!.end)).toBe(true)
    expect(canKeepTake(doc, 's1', a!.end, a!.end + 1)).toBe(false)
  })

  it('over a line and more, makes the line that long in every take', () => {
    const doc = keep(two(), `He turned the phone face down. ${SECOND}`)
    const line = lines(typeOver(doc, 'He threw it out.'))[0]
    expect(said(line)).toEqual([`He turned the phone face down. ${LINE}`, `He turned the phone face down. ${SECOND}`, '[He threw it out.]'])
  })
})

describe('the line as the words change', () => {
  it('moves with words before it and after it', () => {
    const doc = write(two(), `So. ${JOKE.replace(LINE, SECOND)} And back.`)
    expect(body(step(doc))).toBe(`So. ${JOKE} And back.`)
  })

  it('has what is typed inside it and on at its end, and not what is typed before it or in a paragraph after', () => {
    const all = JOKE.replace(LINE, SECOND)
    const at = all.indexOf(SECOND)
    const inside = write(two(), all.replace('said:', 'said, calmly:'))
    expect(said(lines(inside)[0])![1]).toBe('[Then it said, calmly: recalculating.]')
    const on = [' ', 'A', 'g', 'a', 'i', 'n', '.'].reduce((doc, letter) => {
      const { end } = lines(doc)[0]!
      return write(doc, body(doc).slice(0, end) + letter + body(doc).slice(end))
    }, two())
    expect(said(lines(on)[0])![1]).toBe(`[${SECOND} Again.]`)
    // The same first letter as the line's own.
    const before = 'Then. '.split('').reduce((doc, letter, i) => write(doc, body(doc).slice(0, at + i) + letter + body(doc).slice(at + i)), two())
    expect(said(lines(before)[0])![1]).toBe(`[${SECOND}]`)
    const after = write(two(), all.replace(SECOND, `${SECOND}\n\nA tag.`))
    expect(said(lines(after)[0])![1]).toBe(`[${SECOND}]`)
  })

  it('stays, empty, when its words and nothing else are deleted, and takes what is typed there next', () => {
    const all = JOKE.replace(LINE, SECOND)
    const empty = write(two(), all.replace(SECOND, ''))
    expect(lines(empty)[0]).toMatchObject({ onPage: true, start: all.indexOf(SECOND), end: all.indexOf(SECOND) })
    expect(body(step(empty))).toBe(JOKE)
    // Deleted in one go they are the take's still, on the page or not: nobody was asked for them.
    expect(said(lines(empty)[0])).toEqual([LINE, `[${SECOND}]`])
    expect(body(step(step(empty)))).toBe(all)
    expect(body(tellTake(empty, 's1', lines(empty)[0]!.id, lines(empty)[0]!.takes[1]!.id))).toBe(all)
    // Deleted a letter at a time, or a copy of another, they are not, and a take with no words is not kept.
    const letters = [...SECOND].reduce((doc, _letter, i) => write(doc, all.replace(SECOND, SECOND.slice(0, SECOND.length - 1 - i))), two())
    expect(lines(step(letters))).toEqual([])
    expect(said(lines(write(keep(make(JOKE)), JOKE.replace(LINE, '')))[0])).toEqual([LINE, '[]'])
    const again = write(empty, all.replace(SECOND, 'No.'))
    expect(said(lines(again)[0])).toEqual([LINE, '[No.]'])
  })

  it('goes off the page with the words round it, is told once, and an undo or Put back returns it', () => {
    const was = two()
    const cut = write(was, 'My dad drives like the map is lying.')
    expect(lines(cut)[0]).toMatchObject({ onPage: false })
    expect(said(lines(cut)[0])).toEqual([LINE, `[${SECOND}]`])
    expect(linesGone(was.sections[0]!, cut.sections[0]!)).toHaveLength(1)
    expect(linesGone(cut.sections[0]!, write(cut, 'My dad.').sections[0]!)).toHaveLength(0)
    expect(said(lines(write(cut, body(was)))[0])).toEqual([LINE, `[${SECOND}]`])
    const back = putLineBack(cut, 's1', lines(cut)[0]!.id)
    expect(body(back)).toBe(`My dad drives like the map is lying.\n\n${SECOND}`)
    expect(lines(back)[0]!.onPage).toBe(true)
    expect(body(step(back))).toBe(`My dad drives like the map is lying.\n\n${LINE}`)
  })

  it('keeps what a cut beside it leaves', () => {
    const doc = write(two(), JOKE.replace(LINE, SECOND).replace('recalculating. Anyway,', 'Anyway,'))
    expect(said(lines(doc)[0])).toEqual([LINE, '[Then it said:]'])
  })

  it('follows a cut and a paste, in one joke or to another, whichever is read first', () => {
    const doc = two()
    const all = body(doc)
    const part = ` He turned the phone face down. ${SECOND}`
    const without = all.replace(part, '')
    const here = write(write(doc, without), `${without}${part}`)
    expect(body(step(here))).toBe(`${without} He turned the phone face down. ${LINE}`)
    const other = { ...doc, sections: [...doc.sections, { id: 's2', title: '', body: 'Another.' }] }
    const cutFirst = write(write(other, without), `Another.${part}`, 's2')
    const pastedFirst = write(write(other, `Another.${part}`, 's2'), without)
    for (const moved of [cutFirst, pastedFirst]) {
      expect(lines(moved)).toEqual([])
      expect(body(step(moved, 1, 's2'), 's2')).toBe(`Another. He turned the phone face down. ${LINE}`)
      expect(Object.keys(moved.sections[0]!).filter((key) => /^(line|take):/.test(key))).toEqual([])
    }
    // The line's own words and no more, cut and pasted.
    const alone = [
      write(write(other, all.replace(SECOND, '')), `Another. ${SECOND}`, 's2'),
      write(write(other, `Another. ${SECOND}`, 's2'), all.replace(SECOND, '')),
    ]
    for (const moved of alone) {
      expect(lines(moved)).toEqual([])
      expect(said(lines(moved, 's2')[0])).toEqual([LINE, `[${SECOND}]`])
      expect(body(step(moved, 1, 's2'), 's2')).toBe(`Another. ${LINE}`)
    }
    // A copy is only words.
    const copied = write(other, `Another.${part}`, 's2')
    expect([lines(copied).length, lines(copied, 's2').length]).toEqual([1, 0])
    // And undone, in the order an undo takes them back.
    const undone = write(write(cutFirst, 'Another.', 's2'), all)
    expect(said(lines(undone)[0])).toEqual([LINE, `[${SECOND}]`])
  })

  it('goes with the half that holds it when the joke is parted, and stands when they are joined', () => {
    const doc = two()
    const { start, end } = lines(doc)[0]!
    const parted = splitSectionAt(doc, 's1', start + 3, { mintId: () => 'new' })
    expect([lines(parted).length, said(lines(parted, 'new')[0])]).toEqual([0, [LINE, `[${SECOND.slice(3)}]`]])
    const late = splitSectionAt(doc, 's1', end, { mintId: () => 'new' })
    expect([said(lines(late)[0]), lines(late, 'new').length]).toEqual([[LINE, `[${SECOND}]`], 0])
    const both = { ...late, sections: [late.sections[0]!, ...keepTwo('Coffee is a lie. It is soup.', 'It is soup.', 'It is tea.')] }
    const joined = joinSectionWithNext(both, 's1')
    expect(lines(joined).map(said)).toEqual([[LINE, `[${SECOND}]`], ['It is soup.', '[It is tea.]']])
    expect(body(stepTake(joined, lines(joined)[1]!, 1))).toContain('It is soup.')
  })

  it('goes and comes with a take of the whole joke', () => {
    const doc = two()
    const other = write(doc, 'A joke about my mother.')
    expect(lines(other)[0]!.onPage).toBe(false)
    expect(lines(write(other, body(doc)))[0]!.onPage).toBe(true)
  })
})

/** One joke with two takes of one line, its ids its own. */
function keepTwo(joke: string, words: string, other: string): Section[] {
  const [section] = typeOver(keep(make(joke), words), other).sections
  const text = JSON.stringify({ ...section, id: 'c' }).replaceAll('"id0', '"own0').replaceAll(':id0', ':own0')
  return [JSON.parse(text) as Section]
}

describe('a take is deleted', () => {
  it('and another is told where it was the one on the page', () => {
    const three = typeOver(keep(two(), SECOND), 'It hung up on him.')
    const line = lines(three)[0]!
    const gone = deleteTake(three, line, line.takes[2]!.id)
    expect(body(gone)).toBe(JOKE.replace(LINE, SECOND))
    expect(said(lines(gone)[0])).toEqual([LINE, `[${SECOND}]`])
    const first = deleteTake(gone, lines(gone)[0]!, line.takes[0]!.id)
    expect(lines(first)).toEqual([])
    expect(body(first)).toBe(body(gone))
  })

  it('while its line is off the page', () => {
    const cut = write(two(), 'My dad drives like the map is lying.')
    const line = lines(cut)[0]!
    expect(lines(deleteTake(cut, line, line.takes[1]!.id))).toEqual([])
    const three = write(typeOver(keep(two(), SECOND), 'It hung up on him.'), 'My dad drives.')
    const held = lines(three)[0]!
    const left = deleteTake(three, held, held.takes[2]!.id)
    expect(said(lines(left)[0])).toEqual([LINE, `[${SECOND}]`])
    expect(body(putLineBack(left, 's1', held.id))).toContain(SECOND)
  })
})

describe('two people', () => {
  it('who each keep a take of one line both keep theirs', () => {
    const doc = two()
    const a = typeOver(keep(doc, SECOND), 'Mine.')
    const b = keepTake(doc, 's1', lines(doc)[0]!.start, lines(doc)[0]!.end, { mintId: () => 'theirs', at: '2026-12-28T11:00:00.000Z' })!.doc
    const theirs = typeOver(b, 'Theirs.')
    // A section's record keeps the last value of each property.
    const both = { ...theirs, sections: [{ ...a.sections[0]!, ...theirs.sections[0]! }] }
    expect(said(lines(step(both))[0])).toEqual([`[${LINE}]`, SECOND, 'Mine.', 'Theirs.'])
  })

  it('who make the same line at once have one line', () => {
    const at = JOKE.indexOf(LINE)
    const mint = (who: string) => { let i = 0; return () => `${who}${(i += 1)}` }
    const a = keepTake(make(JOKE), 's1', at, at + LINE.length, { mintId: mint('a'), at: '2026-12-28T10:00:00.000Z' })!.doc
    const b = keepTake(make(JOKE), 's1', at, at + LINE.length, { mintId: mint('b'), at: '2026-12-28T10:00:01.000Z' })!.doc
    const both = typeOver(keep({ ...a, sections: [{ ...a.sections[0]!, ...b.sections[0]! }] }), 'New.')
    expect(lines(both).map(said)).toEqual([[LINE, '[New.]']])
  })

  it('who step at once: the words on the page say which is told, and every take has its own', () => {
    const three = typeOver(keep(two(), SECOND), 'It hung up on him.')
    const [first, second] = lines(three)[0]!.takes
    const a = tellTake(three, 's1', lines(three)[0]!.id, first!.id)
    const b = tellTake(three, 's1', lines(three)[0]!.id, second!.id)
    // The words of one arrive with the record of the other.
    const mixed = { ...a, sections: [{ ...a.sections[0]!, body: body(b) }] }
    expect(said(lines(mixed)[0])).toEqual([LINE, `[${SECOND}]`, 'It hung up on him.'])
    const held = linksHeldInPlace(three, mixed)
    expect(said(lines(held)[0])).toEqual([LINE, `[${SECOND}]`, 'It hung up on him.'])
    expect(said(lines(step(held))[0])).toEqual([LINE, SECOND, '[It hung up on him.]'])
  })

  it('whose new takes met on the page: each keeps its words, and telling one leaves only it there', () => {
    const doc = two()
    const mine = typeOver(keep(doc, SECOND), 'It hung up on him. 1').sections[0]!
    const id = lines(doc)[0]!
    const theirs = typeOver(keepTake(doc, 's1', id.start, id.end, { mintId: () => 'theirs', at: '2026-12-28T11:00:00.000Z' })!.doc, 'It hung up on him. 2').sections[0]!
    const page = body(doc).replace(SECOND, 'It hung up on him. 1t hung up on him. 2')
    const met = linksHeldInPlace(doc, { ...doc, sections: [{ ...mine, ...theirs, body: page }] })
    const all = [LINE, SECOND, 'It hung up on him. 1', '[It hung up on him. 2]']
    expect(said(lines(met)[0])).toEqual(all)
    const told = tellTake(met, 's1', id.id, 'theirs')
    expect(body(told)).toBe(JOKE.replace(LINE, 'It hung up on him. 2'))
    expect(said(lines(told)[0])).toEqual(all)
    expect(said(lines(step(met, -1))[0])).toEqual([LINE, SECOND, '[It hung up on him. 1]', 'It hung up on him. 2'])
    // What the writer makes of the two on the page is the told one's.
    expect(said(lines(write(met, page.replace(' 1t hung up on him. 2', '')))[0])?.at(-1)).toBe('[It hung up on him.]')
  })

  it('of whom one types before the line while its record is on the way', () => {
    const doc = two()
    const moved = { ...doc, sections: [{ ...doc.sections[0]!, body: `So. ${body(doc)}` }] }
    expect(body(step(linksHeldInPlace(doc, moved)))).toBe(`So. ${JOKE}`)
  })
})

describe('where a section goes', () => {
  it('a file, a copy and a restored version have the takes', () => {
    const doc = two()
    const file = parseKtb(serializeKtb({ ktbFormatVersion: 1, app: 'katib-studio', appVersion: '0', materials: [], versions: {}, project: { id: 'p', title: 'P', createdAt: doc.createdAt, updatedAt: doc.createdAt, documentIds: ['doc'], sharedMaterials: [], metadata: {} }, documents: [doc] }))
    expect(said(lines(file.documents[0]!)[0])).toEqual([LINE, `[${SECOND}]`])
    const copy = duplicateDocument(doc, { now: doc.createdAt, id: 'copy', sectionId: () => 'c1' })
    expect(body(step(copy, 1, 'c1'), 'c1')).toBe(JOKE)
    expect(body(doc)).toBe(JOKE.replace(LINE, SECOND))
  })

  it('a damaged value is nothing', () => {
    const doc = make(JOKE)
    const bad = { ...doc, sections: [{ ...doc.sections[0]!, 'line:x': { told: 4 }, 'take:y': 'no', 'take:z': null } as unknown as Section] }
    expect(lines(bad)).toEqual([])
    expect(() => write(bad, 'New words.')).not.toThrow()
  })
})
