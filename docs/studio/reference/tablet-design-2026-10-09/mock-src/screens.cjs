/**
 * The tablet design's screens (tablet-design.md, Part 9), each a window size and its HTML.
 * The words are the studio's own: the tutorial project ("The word for coffee") and the
 * Arabic project the phone checks write (`apps/studio/e2e/phoneDocument.ts`, `ARABIC`).
 */

// ---- glyphs (drawn to stand for the studio's own icons) ----
const svg = (d) => `<svg viewBox="0 0 24 24">${d}</svg>`
const I = {
  back: svg('<path d="M15 5l-7 7 7 7"/>'),
  sidebar: svg('<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M9.5 5v14"/>'),
  inspector: svg('<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M14.5 5v14"/>'),
  undo: svg('<path d="M9 8H15a4.5 4.5 0 010 9H8"/><path d="M12 5L9 8l3 3"/>'),
  redo: svg('<path d="M15 8H9a4.5 4.5 0 000 9h7"/><path d="M12 5l3 3-3 3"/>'),
  more: svg('<circle cx="5.5" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="18.5" cy="12" r="1.2" fill="currentColor"/>'),
  close: svg('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'),
  comment: svg('<path d="M5 6.5h14v9.5H11l-4 3v-3H5z"/>'),
  search: svg('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>'),
  link: svg('<path d="M10 14a4 4 0 005.7 0l2.6-2.6a4 4 0 00-5.7-5.7L11.5 6.800"/><path d="M14 10a4 4 0 00-5.7 0L5.700 12.600a4 4 0 005.7 5.700L12.500 17.200"/>'),
  pen: svg('<path d="M5 19l1-4L16 5l3 3L9 18z"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  trash: svg('<path d="M5 7h14M9 7V5h6v2M7 7l1 12h8l1-12"/>'),
  play: svg('<path d="M8 5l11 7-11 7z"/>'),
  kaf: '<svg viewBox="0 0 76 76"><path d="M34 4h8v32l34-14-5 10-24 12c8 6 12 12 12 17 0 9-12 13-30 13C10 74 2 68 2 58c0-5 2-9 5-12 0 9 7 14 22 14 14 0 22-3 22-8 0-3-4-7-12-12l-5 2z"/></svg>',
}

// ---- iPadOS and Safari ----
const chrome = () => `<div class="status"><span>9:41&ensp;Fri 9 Oct</span><span>100%&nbsp;▮</span></div>
<div class="safari"><i>‹</i><i>›</i><div class="pill">🔒&#xFE0E; app.katibstudio.com</div><i>⇪</i><i>＋</i><i>⧉</i></div>`
const home = '<div class="home"></div>'

// ---- the studio's parts ----
function bar({ title, state, navOn = true, propsOn = false, unsaved = false, rtlTitle = false }) {
  return `<div class="bar"><span class="back">${I.back}Library</span><span class="ic ${navOn ? 'on' : ''}">${I.sidebar}</span>
<span class="title"><bdi>${title}</bdi>${state ? `<small>${state}</small>` : ''}</span>
<span class="ic">${I.undo}</span><span class="ic dim">${I.redo}</span>${unsaved ? '<span class="primary" style="color:var(--w-ink-primary);font-weight:400">Save</span>' : ''}
<span class="ic ${propsOn ? 'on' : ''}">${I.inspector}</span><span class="ic">${I.more}</span><span class="primary">Hand off</span></div>`
}

const EN_TREE = [
  ['Brief', 0], ['Documents', 0, '3', '⌄'], ['The word for coffee', 1, 'Video script', '⌄', 'cur'], ['Sections', 2, '6', '⌄'],
  ['A word you already know', 3, '', '', 'sel'], ['Where the word starts', 3], ['The sound change that got you here', 3],
  ['How the word travelled', 3], ['A word from today’s menu', 3], ['What’s next', 3, 'CTA'],
  ['Shorts to cut', 2, '1'], ['Packaging', 2], ['Deliverables', 2, '', '›'], ['Cuts', 2, '1'], ['Versions', 2, '1'],
  ['Where the word ‘coffee’ comes from', 1, 'Newsletter'], ['Materials', 0, '2'], ['Names and terms', 0], ['Keywords', 0],
]
const AR_TREE = [
  ['Brief', 0], ['Documents', 0, '1', '⌄'], ['النص', 1, 'Video script', '⌄', 'cur'], ['Sections', 2, '4', '⌄'],
  ['المقدمة', 3, '', '', 'sel'], ['هو ورث اسمًا كان لغيره', 3], ['النقطة الثانية', 3], ['الخاتمة', 3],
  ['Shorts to cut', 2], ['Packaging', 2], ['Deliverables', 2, '', '›'], ['Cuts', 2], ['Versions', 2],
  ['Materials', 0], ['Names and terms', 0], ['Keywords', 0],
]
function nav(project, tree, width = 232, max = 99) {
  const rows = tree.slice(0, max).map(([t, level, meta = '', chev = '', cls = '']) => {
    const pad = 16 + level * 16
    return `<div class="row ${cls}" style="padding-inline-start:${pad}px">${chev ? `<span class="chev">${chev}</span>` : ''}<span class="t" dir="auto">${t}</span>${meta ? `<em>${meta}</em>` : ''}</div>`
  })
  return `<div class="nav" style="inline-size:${width}px"><div class="head"><b><bdi>${project}</bdi></b><span class="ic">${I.more}</span></div>${rows.join('')}</div>`
}
const toolbar = (n = 99) => {
  const items = ['<b>B</b>', '<i>I</i>', '<u>U</u>', '<s>S</s>', '<span class="sep"></span>', `<span class="tb">${I.pen}</span>`, '<span class="tb">A</span>', '<span class="sep"></span>',
    '<span class="tb">¶‹</span>', '<span class="tb">›¶</span>', '<span class="sep"></span>', `<span class="tb">${I.link}</span>`, `<span class="tb">${I.comment}</span>`, '<span class="sep"></span>',
    '<span class="tb">▭</span>', '<span class="tb">❞</span>', '<span class="tb">▤</span>', '<span class="tb">🔒&#xFE0E;</span>', '<span class="tb">♪</span>']
  const shown = items.slice(0, n)
  return `<div class="toolbar">${shown.join('')}${n < items.length ? '<span class="tb" style="margin-inline-start:auto">⋮</span>' : ''}</div>`
}
const EN_PAGE = (caret = false, narrow = false) => `<div class="col ${narrow ? 'narrow' : ''}">
<div class="kick">Hook <span class="p">Setup</span><span class="m">· 2 takes</span><span class="more">${I.more}</span></div>
<h2>A word you already know</h2>
<p>Every morning, most of the planet says a word it borrowed. Coffee. Kaffee. Café. Kawa. Same word, several accents, carried a few thousand miles before it landed in your mouth.${caret ? '<span class="caret"></span>' : ''}</p>
<p><mark class="c">I’ll show you where it started, how it changed on the way, and why the coffee you ordered this morning is older than the language you ordered it in.</mark></p>
<div class="kick">Context</div><h2>Where the word starts</h2>
<p>The word starts in Arabic, as <span dir="rtl" lang="ar">قهوة</span>, qahwa. Arabic writers used it first as an old name for wine.</p>
<p>Al-A’sha, one of the Jahili poets, used it that way in his Mu’allaqa:</p>
<p dir="rtl" lang="ar">نازَعْتُهُمْ قُضُبَ الرَيْحانِ مُتَّكِئًا<br>وَقَهْوَةً مُزَّةً راوُوقُها خَضِلُ</p>
<p>“Reclining, I passed sprigs of basil back and forth with them, and a tart qahwa, its strainer never dry.”</p>
<p>Sometime around the fifteenth century, <u class="link">in Yemen’s coffee houses</u>, people began giving that same name to a new dark drink brewed from roasted beans, and within a couple of generations the wine sense of the word had mostly dropped out of use.</p>
<p>That is the whole story of how qahwa got its meaning. The drink did not get a freshly invented name. It inherited somebody else’s.</p></div>`
const AR_PAGE = (caret = false, narrow = false) => `<div class="col ${narrow ? 'narrow' : ''}">
<div class="kick" dir="rtl"><span>المقدمة</span><span class="more" style="margin-inline-start:auto">${I.more}</span></div>
<p dir="rtl" lang="ar">كل صباح، يقول معظم سكان الأرض كلمة استعاروها من غيرهم. قهوة. Kaffee. Café. Kawa. الكلمة نفسها، بلهجات مختلفة، قطعت آلاف الكيلومترات قبل أن تصل إلى فمك.${caret ? '<span class="caret"></span>' : ''}</p>
<p dir="rtl" lang="ar"><mark class="c">سأريك من أين بدأت هذه الكلمة، وكيف تغيّرت في طريقها إلى هنا، ولماذا القهوة التي طلبتها هذا الصباح أقدم من اللغة التي طلبتها بها.</mark></p>
<h2 dir="rtl" lang="ar">هو ورث اسمًا كان لغيره</h2>
<p dir="rtl" lang="ar">تبدأ الكلمة في اللغة العربية، بصيغة قهوة. استخدمها الكتّاب العرب قديمًا اسمًا للخمر. وفي وقتٍ ما من القرن الخامس عشر، في مقاهي اليمن، بدأ الناس يطلقون الاسم نفسه على شراب داكن جديد يُحضّر من حبوب محمّصة.</p>
<h2 dir="rtl" lang="ar">النقطة الثانية</h2>
<p dir="rtl" lang="ar">من اليمن انتقلت القهوة شمالًا مع التجار إلى الدولة العثمانية، وانتقلت الكلمة معها.</p></div>`
const lane = `<div class="lane"><span class="bub">${I.comment}</span></div>`
function props({ title, ar = false, width = 322, tab = 'Inspector' }) {
  const tabs = ['Inspector', 'Comments', 'Craft'].map((t) => `<span class="${t === tab ? 'on' : ''}">${t}</span>`).join('')
  return `<div class="props" style="inline-size:${width}px"><div class="tabs">${tabs}<span class="x">${I.close}</span></div>
<div class="card"><h4>Section</h4><h5 dir="auto">${title}</h5>
<div class="kv"><span>Role</span><b>${ar ? 'المقدمة' : 'Hook'} ⌄</b></div><div class="kv"><span>Words</span><b>${ar ? '52' : '59'}</b></div>
<div class="kv"><span>Runtime</span><b>≈ 0 min</b></div><div class="kv"><span>Short</span><span class="btn">Mark as a Short</span></div></div>
<div class="card"><h4>Takes</h4><div class="kv" style="border:0"><span class="btn">‹&ensp;1 of 2&ensp;›</span><span class="btn">Add take</span></div></div>
<div class="card"><h4>Keywords</h4><span class="chip">+ keyword</span></div>
<div class="card"><h4>Sources</h4><p class="note">No source passages in this Section.</p></div>
<div class="card"><h4>Promises</h4><div class="kv" style="border:0"><span class="btn">Mark as setup</span></div></div></div>`
}
function shelf(height) {
  return `<div class="shelf" style="block-size:${height}px"><div class="tabs"><span class="on">Findings</span><span>Rhythm</span><span>Timeline</span><span class="x">${I.close}</span></div>
<div class="finding"><span>All</span><em>7</em></div><div class="finding"><span>Long sentences</span><em>3</em></div>
<div class="finding"><span>Repeated words</span><em>2</em></div><div class="finding"><span>Names and terms</span><em>2</em></div><div class="finding"><span>Ignored</span><em>1</em></div></div>`
}
function keyboard(height, ar = false) {
  const rows = ar
    ? ['ض ص ث ق ف غ ع ه خ ح ج', 'ش س ي ب ل ا ت ن م ك ط', 'ئ ء ؤ ر لا ى ة و ز ظ د']
    : ['q w e r t y u i o p', 'a s d f g h j k l', 'z x c v b n m , .']
  const kr = rows.map((r, i) => `<div class="kr">${i === 2 ? '<span class="k f">⇧</span>' : ''}${r.split(' ').map((k) => `<span class="k">${k}</span>`).join('')}${i === 0 ? '<span class="k f">⌫</span>' : i === 1 ? '<span class="k f">return</span>' : '<span class="k f">⇧</span>'}</div>`).join('')
  return `<div class="kb" style="block-size:${height}px"><div class="sb"><span>↶ &ensp; ↷ &ensp; ⎘</span><span>${ar ? 'في &emsp;|&emsp; من &emsp;|&emsp; على' : 'the &emsp;|&emsp; to &emsp;|&emsp; and'}</span><span>B I U</span></div>
<div class="keys" style="grid-template-rows:repeat(4,1fr)">${kr}<div class="kr"><span class="k f">.?123</span><span class="k f">🌐&#xFE0E;</span><span class="k" style="flex:7"></span><span class="k f">.?123</span><span class="k f">⌨</span></div></div></div>`
}
const menu = (rows, style) => `<div class="menu" style="${style}">${rows.map((r) => (r === '-' ? '<div class="gap"></div>' : `<div class="${r.red ? 'red' : ''}"><span>${r.t ?? r}</span>${r.sub ? '<em>›</em>' : ''}</div>`)).join('')}</div>`
const MORE = ['Rename…', 'Use in hand-off', '-', 'Find and replace', 'Review writing', 'Version history', '-', { t: 'View', sub: 1 }, { t: 'Export', sub: 1 }, '-', 'Preferences…', 'Command palette', 'Studio help', '-', { t: 'Delete', red: 1 }]

function workspace({ w, h, ar = false, navW = 232, showNav = true, showProps = false, shelfH = 0, kb = 0, toolbarN = 99, overlay = '', propsTab, beside = '', laneOn = true, narrow = false, state, unsaved = false }) {
  const title = ar ? 'النص' : 'The word for coffee'
  const project = ar ? 'حلقة عن القهوة' : 'Tutorial project'
  return {
    width: w,
    height: h,
    html: `${chrome()}<div class="studio">${bar({ title, navOn: showNav, propsOn: showProps, rtlTitle: ar, state, unsaved })}
<div class="body">${showNav ? nav(project, ar ? AR_TREE : EN_TREE, navW) : ''}
<div class="centre">${toolbar(toolbarN)}<div class="stage"><div class="page">${ar ? AR_PAGE(kb > 0, narrow) : EN_PAGE(kb > 0, narrow)}</div>${laneOn ? lane : ''}${beside}</div>${shelfH ? shelf(shelfH) : ''}</div>
${showProps ? props({ title: ar ? 'المقدمة' : 'A word you already know', ar, tab: propsTab }) : ''}</div>
${kb ? keyboard(kb, ar) : ''}${overlay}</div>${kb ? '' : home}`,
  }
}

const L11 = { w: 1194, h: 834 }
const P11 = { w: 834, h: 1194 }
const PMINI = { w: 744, h: 1133 }
const L13 = { w: 1366, h: 1024 }
const HALF13 = { w: 678, h: 1024 }

const besidePane = (w) => `<div class="beside" style="inline-size:${w}px"><div class="bhead"><span>Kaye, “The etymology of coffee”</span><span class="ic" style="inline-size:44px;display:inline-flex;justify-content:center">${I.close}</span></div>
<div class="bbody"><p>The Arabic qahwa was in use long before the drink. In the old poetry it names wine, and the lexicographers gloss it as a drink that takes away the appetite.</p>
<p><u class="link">In the coffee houses of Yemen the name passed to the new drink</u>, some time in the fifteenth century, among the Sufi orders who drank it to stay awake for the night prayers.</p>
<p>Ottoman Turkish borrowed it as kahve, and it was the Turkish form, not the Arabic, that the European languages took.</p></div></div>`

const library = ({ w, h, ar = false, menuOn = false }) => ({
  width: w,
  height: h,
  html: `${chrome()}<div class="studio"><div class="lib"><div class="inner">
<div class="headrow"><div class="brand">KATIB STUDIO${I.kaf}</div>
${w >= 1000 ? '<span class="b2">Add a Project Copy (.ktb)…</span><span class="b2">Import older writing (.txt, .md, .docx)…</span>' : ''}
<span class="b2 new">＋&ensp;New project</span><span class="b2 sq" style="border-radius:22px">M</span><span class="b2 sq">${I.more}</span></div>
${w < 1000 ? '<div style="display:flex;gap:12px;margin-block-start:16px"><span class="b2">Add a Project Copy (.ktb)…</span><span class="b2">Import older writing (.txt, .md, .docx)…</span></div>' : ''}
<h4>PROJECTS</h4><div class="search">${I.search}<span>Search projects</span></div>
<div class="pcard"><div><b dir="auto">${ar ? 'حلقة عن القهوة' : 'The Andalus episode'}</b><small>YouTube video · 1 document · edited today</small></div><span class="ic">${I.more}</span></div>
<div class="pcard"><div><b>Tutorial project</b><small>YouTube video · 3 documents · edited yesterday</small></div><span class="ic">${I.more}</span></div>
<div class="pcard"><div><b dir="auto">${ar ? 'ملاحظات عن قرطبة' : 'Spring launch'}</b><small>${ar ? 'YouTube video' : 'Campaign'} · 2 documents · edited 3 October</small></div><span class="ic">${I.more}</span></div>
<div class="pcard" style="margin-block-start:28px;background:none"><span class="ic">${I.trash}</span><div><b style="font-weight:500">Trash</b><small>2 items</small></div></div>
</div></div>${menuOn ? menu(['Preferences…', '-', 'Open the tutorial project', 'Command palette', '-', 'About Katib Studio', 'Studio help'], `inset-block-start:92px;inset-inline-end:${Math.max(32, (w - 880) / 2 + 32)}px`) : ''}</div>${home}`,
})

const windowCard = ({ w, h }) => {
  const base = workspace({ w, h, showNav: true })
  const card = `<div class="scrim"></div><div class="window" style="inline-size:${Math.min(680, w - 96)}px;block-size:${Math.min(620, h - 220)}px"><div class="wbar"><span>Preferences</span><span class="ic" style="inline-size:48px;block-size:48px;display:inline-flex;align-items:center;justify-content:center">${I.close}</span></div>
<div style="display:flex;flex:1;min-block-size:0"><div style="inline-size:200px;border-inline-end:1px solid var(--w-line-hairline);padding-block:8px">
<div class="row cur">General</div><div class="row">Editor</div><div class="row">Appearance</div><div class="row">Shortcuts</div><div class="row">Backups</div></div>
<div style="flex:1;padding:8px 20px"><div class="kv" style="border:0"><span>Speaking</span><b>150 words a minute</b></div><div class="kv"><span>Reading</span><b>238 words a minute</b></div><div class="kv"><span>Right-click on the page</span><b>The studio’s menu ⌄</b></div></div></div></div>`
  return { ...base, html: base.html.replace('</div>' + home, card + '</div>' + home) }
}

const projectView = ({ w, h }) => {
  const base = workspace({ w, h, showNav: true })
  const view = `<div class="view"><h1>Deliverables</h1>
${[['Shot list', '14 shots'], ['On-screen text', '6 lines'], ['Quote cards', '2 cards'], ['Captions', '576 words'], ['Translations', 'Arabic'], ['Pronunciation', '5 terms'], ['Teaser post', 'Not started'], ['Editor handoff', '']].map(([a, b]) => `<div class="vrow"><span>${a}</span><em>${b}</em><em>›</em></div>`).join('')}</div>`
  const html = base.html.replace(/<div class="centre">[\s\S]*?<\/div>\n<\/div>\n/, `<div class="centre">${view}</div>\n</div>\n`)
  return { ...base, html: html.replace('class="row " style="padding-inline-start:48px"><span class="chev">›</span><span class="t" dir="auto">Deliverables', 'class="row cur" style="padding-inline-start:48px"><span class="chev">›</span><span class="t" dir="auto">Deliverables').replace('class="row cur" style="padding-inline-start:32px"><span class="chev">⌄</span><span class="t" dir="auto">The word for coffee', 'class="row " style="padding-inline-start:32px"><span class="chev">⌄</span><span class="t" dir="auto">The word for coffee') }
}

const prompter = ({ w, h, ar = false }) => ({
  width: w,
  height: h,
  html: `${chrome()}<div class="studio"><div class="prompter"><span class="done">Done</span>
${ar
    ? '<p dir="rtl" lang="ar" class="dim">كل صباح، يقول معظم سكان الأرض كلمة استعاروها من غيرهم.</p><p dir="rtl" lang="ar">قهوة. Kaffee. Café. Kawa. الكلمة نفسها، بلهجات مختلفة،</p><p dir="rtl" lang="ar" class="dim">قطعت آلاف الكيلومترات قبل أن تصل إلى فمك.</p>'
    : '<p class="dim">Every morning, most of the planet says a word it borrowed.</p><p>Coffee. Kaffee. Café. Kawa. Same word, several accents,</p><p class="dim">carried a few thousand miles before it landed in your mouth.</p>'}
<div class="ctl"><span>−</span><span>150 wpm</span><span>＋</span><span>${I.play}</span><span>Aa</span><span>${I.more}</span></div></div></div>${home}`,
})

const sheetOver = ({ w, h }) => {
  const base = workspace({ w, h, showNav: true, laneOn: false, toolbarN: 13, narrow: true })
  const sheet = `<div class="sheet" style="block-size:${Math.round((h - 70) * 0.5)}px"><div class="sbar"><div class="grab" style="inset-block-start:6px"></div><span>Properties</span><span class="ic" style="inline-size:48px;block-size:48px;display:inline-flex;align-items:center;justify-content:center">${I.close}</span></div>
<div class="tabs"><span class="on">Inspector</span><span>Comments</span><span>Craft</span></div>
<div class="card"><h4>Section</h4><h5>A word you already know</h5><div class="kv"><span>Role</span><b>Hook ⌄</b></div><div class="kv"><span>Words</span><b>59</b></div><div class="kv"><span>Runtime</span><b>≈ 0 min</b></div></div></div>`
  return { ...base, html: base.html.replace('</div>' + home, sheet + '</div>' + home) }
}

const named = (name, screen) => ({ name, ...screen })

exports.screens = [
  // The workspace, a window wide enough for both side panels (from 914): 11-inch landscape.
  named('01-workspace-landscape-en', workspace({ ...L11, showProps: true })),
  named('01-workspace-landscape-ar', workspace({ ...L11, showProps: true, ar: true })),
  // The same window, the Inspector hidden and the Shelf docked under the page.
  named('02-workspace-landscape-shelf-en', workspace({ ...L11, shelfH: 290 })),
  // Portrait (682 to 913): the sidebar and the page.
  named('03-workspace-portrait-en', workspace({ ...P11, toolbarN: 17 })),
  named('03-workspace-portrait-ar', workspace({ ...P11, toolbarN: 17, ar: true })),
  // Portrait: the Inspector shown, the sidebar has given way.
  named('04-workspace-portrait-inspector-en', workspace({ ...P11, showNav: false, showProps: true, toolbarN: 13, laneOn: false })),
  named('04-workspace-portrait-inspector-ar', workspace({ ...P11, showNav: false, showProps: true, toolbarN: 13, laneOn: false, ar: true })),
  // Typing with the on-screen keyboard: iPad mini portrait, 11-inch landscape.
  named('05-typing-mini-portrait-en', workspace({ ...PMINI, kb: 315, toolbarN: 13, laneOn: false })),
  named('05-typing-mini-portrait-ar', workspace({ ...PMINI, kb: 315, toolbarN: 13, laneOn: false, ar: true })),
  named('06-typing-landscape-en', workspace({ ...L11, kb: 398, showProps: true })),
  // Half of a 13-inch screen (600 to 681): the Inspector is a sheet from the bottom.
  named('07-half-window-en', workspace({ ...HALF13, toolbarN: 9, laneOn: false, narrow: true })),
  named('07b-half-window-inspector-en', sheetOver(HALF13)),
  // The workspace's More, under its button.
  named('08-more-menu-en', workspace({ ...L11, overlay: menu(MORE, 'inset-block-start:52px;inset-inline-end:104px') })),
  // A project view on the stage.
  named('09-project-view-en', projectView(L11)),
  // The Library.
  named('10-library-landscape-en', library(L11)),
  named('10-library-portrait-ar', library({ ...P11, ar: true })),
  named('10b-library-more-en', library({ ...P11, menuOn: true })),
  // A material beside the writing: the sidebar has given way to it.
  named('11-material-beside-en', workspace({ ...L11, showNav: false, laneOn: false, beside: besidePane(416) })),
  // A studio window: a centred card.
  named('12-window-en', windowCard(P11)),
  // The Teleprompter, the whole window.
  named('13-prompter-en', prompter(L11)),
  named('13-prompter-ar', prompter({ ...L11, ar: true })),
  // 13-inch landscape: everything docked at once.
  named('14-workspace-13-inch-en', workspace({ ...L13, showProps: true, shelfH: 300 })),
  named('14-workspace-13-inch-ar', workspace({ ...L13, showProps: true, shelfH: 300, ar: true })),
  // Unsaved work: the bar's second line and Save.
  named('15-unsaved-en', workspace({ ...P11, toolbarN: 17, state: 'Unsaved changes', unsaved: true })),
]
