// node try.mjs: every number in the design file comes from here. The people in samples/ are made up.
import { readFileSync } from 'node:fs'
import * as E from './engine.mjs'
import * as U from './rules.mjs'

const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8')
const kept = (page) => {
  const s = read(`../../pains-and-ideas-2026-12-27/${page}.html`)
  const from = s.indexOf('const SAMPLES=') + 'const SAMPLES='.length
  return JSON.parse(s.slice(from, s.indexOf('</script>', from)).trim().replace(/;$/, ''))
}
const lists = kept('count-it-yourself')
const writers = kept('your-own-answers')
const say = (...x) => console.log(...x)

say('\nCHATS: who is in them, and what is taken out of the writer’s own words')
for (const [f, me] of [['whatsapp-android-ar', 'د. هدى'], ['whatsapp-iphone-ar', 'د. هدى'], ['whatsapp-iphone-ar-western-digits', 'د. هدى'], ['whatsapp-android-en-us', 'Sam'], ['whatsapp-iphone-en-uk', 'Sam']]) {
  const { chat } = E.bring(read(`samples/${f}.txt`))
  const names = U.namesOf(chat, me)
  const mine = E.mine(chat, me).filter((p) => !U.forwarded(p.t)).map((p) => U.scrub(p.t, names))
  const left = mine.filter((r) => Object.keys(chat.who).some((n) => n !== me && r.t.includes(n)))
  say(f, chat.who, '| answers', mine.length, '| taken out', mine.flatMap((r) => r.out).join(' · '), '| full names still there', left.length)
}
say('X', E.bring(read('samples/tweets.js.txt')).pieces.map((p) => p.t))

say('\nLISTS')
for (const f of ['copied-page-en.txt', 'copied-page-ar.txt']) say(f, U.isPage(read(`samples/${f}`)), U.page(read(`samples/${f}`)).keep)
say('menus-ar.csv', E.items(read('samples/menus-ar.csv')).map((x) => x.t))
say('headlines.rss', U.rss(read('samples/headlines.rss')))
for (const s of lists) {
  const asPage = s.i.map((x) => [x.s, 'More', x.t, '3 hours ago'].join('\n')).join('\n')
  const real = new Set(s.i.map((x) => x.t.trim()))
  const keep = U.page(asPage).keep
  const bunches = E.alike(s.i).filter((g) => g.length > 1)
  say(s.nm, '| as a copied page: headlines kept', keep.filter((k) => real.has(k)).length, 'noise kept', keep.filter((k) => !real.has(k)).length,
    '| plain list taken for a page', U.isPage(s.i.map((x) => x.t).join('\n')),
    '| bunches', bunches.length, 'presses saved', bunches.reduce((a, g) => a + g.length - 1, 0),
    '| kB with addresses', Math.round(Buffer.byteLength(JSON.stringify(s.i)) / 1000), 'without', Math.round(Buffer.byteLength([...real].join('\n')) / 1000))
  for (const [q, r] of Object.entries({ 'gives a number': /\d|[٠-٩]|three|dozens?\b/i, 'names another country': /ethiopia|uae|chad|egypt|إثيوبي|اثيوبي|مصر|تشاد/i, 'says war': /\bwar\b|حرب/i }))
    say('    ', q, '| bunches with both answers in them', bunches.filter((g) => new Set(g.map((j) => r.test(s.i[j].t))).size > 1).length)
}

say('\nONE SUBJECT, SEVERAL WORDS')
const doctor = E.mine(E.bring(read('samples/whatsapp-android-ar.txt')).chat, 'د. هدى').filter((p) => !U.forwarded(p.t))
const L = E.prepare(doctor.map((p) => ({ ...p })))
const fever = doctor.flatMap((p, i) => (/سخان|سخون|حمى|سخن|كمادات|بنادول|الرقم/.test(p.t) ? [i] : []))
const found = new Set()
for (const w of ['السخانة', 'بنادول', 'الحمى', 'كمادات']) {
  for (const i of L.df.get(E.stem(E.fold(w))) ?? []) found.add(i)
  say('+', w, [...found].filter((i) => fever.includes(i)).length, 'of', fever.length, 'wrong', [...found].filter((i) => !fever.includes(i)).length)
}

say('\nSAID ONCE: as drawn, and with a figure in it')
for (const s of [...writers, { name: 'made-up doctor', pieces: doctor }]) {
  const P = E.prepare(s.pieces.map((p) => ({ ...p, t: U.numbers(p.t) })))
  let lines = 0, once = 0, figure = 0
  for (const t of E.subjects(P).slice(0, 14)) {
    const laid = E.lay(P, t.k)
    lines += laid.strips.reduce((a, x) => a + x.s.filter((y) => y.keep).length, 0)
    once += laid.once.length
    figure += laid.once.filter((o) => /\d/.test(o.k)).length
  }
  say(s.name, '| lines shown', lines, '| once', once, '| once with a figure', figure)
}
