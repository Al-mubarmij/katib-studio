# Arabic typed a key at a time in Firefox, and the page's late echo

**Provenance:** Opus 5.5 (claude-opus-5-5) · subagent · 2026-10-09

_Grounds roadmap row D-B12 and closes B12 ("Firefox scatters per-key Arabic typing in the
canvas"). Corpus checked first: `cross-browser-e2e-drivers.md` §3 holds Playwright's three
levels of input; `mobile-text-editing-and-rtl.md` holds the phone's input-method family.
Neither says how Playwright types a character outside the US layout, which is what B12
turned on. Everything measured below was measured in this repository at `30398824`, on
Playwright 1.62.1 (Chromium 1234, Firefox 1538 = Firefox 153.0, WebKit 2336),
prosemirror-view 1.42.3, React 19._

**Verdict: B12's diagnosis is REFUTED, and a real defect was found under it.** Firefox does
not scatter Arabic typed on an Arabic keyboard, and ProseMirror has no bidi fault here. The
scatter was the studio's own: the page's echo guard took one of its own writes, coming back
late, for an outside change. It showed only in Firefox, and only for text that arrives as a
committed composition, because that is the one path in the three engines where a second
change reached the page before React had shown it the first.

## 1. What `page.keyboard.type` sends for an Arabic letter

**CONFIRMED from source.** Playwright knows one keyboard layout, the US one.
`Keyboard.type` (`playwright-core/src/server/input.ts`, read in
`node_modules/.pnpm/playwright-core@1.62.1/.../lib/coreBundle.js`):

```
for (const char of text) {
  if (usKeyboardLayout.has(char)) await this.press(char, { delay })
  else { if (delay) await wait(delay); await this.insertText(char) }
}
```

`insertText` goes to each engine's raw keyboard as `sendText`:

| Engine | What `sendText` sends | What the page sees (measured) |
|---|---|---|
| Chromium | CDP `Input.insertText` | `beforeinput` and `input`, type `insertText`; no key events |
| WebKit | `Page.insertText` | the same |
| Firefox | Juggler `Page.insertText` | `compositionstart`, `beforeinput` (`insertCompositionText`), `compositionend`, `input` |

Firefox's is a composition because Juggler implements it as one. From the Firefox build
Playwright ships (`omni.ja`, `chrome/juggler/content/content/PageAgent.js`):

```
async _insertText({text}) {
  const frame = this._frameTree.mainFrame();
  frame.textInputProcessor().commitCompositionWith(text);
}
```

So in Firefox every Arabic letter typed by `keyboard.type` is an input method committing a
one-letter composition, and every space, Latin letter and digit is a real key. Nobody
types Arabic at a desk that way. Others have met the same thing: oxidecomputer/console
PR 3398 (2026-10-07) traced a Firefox-only flake to "Playwright Firefox inserts text using
commitCompositionWith". Playwright's own tracker says its input-method support is limited
to inserting text (microsoft/playwright#5777, open since 2021-03-10).

## 2. What an Arabic keyboard sends, and how the suite now sends it

A desk keyboard set to Arabic sends what a Latin key sends: a `keydown` whose `key` is the
Arabic letter and whose `code` is the physical key, a `keypress`, then the browser's own
insertion. Juggler can send exactly that. `Page.dispatchKeyEvent` builds a `KeyboardEvent`
from the `key`, `code` and `keyCode` it is given and calls `tip.keydown(keyEvent)`; it
falls back to a composition only when `text` differs from `key`. Playwright's public API
cannot reach it for an Arabic letter (`keyboard.press('ه')` throws `Unknown key`), so
`apps/studio/e2e/arabicKeys.ts` calls each engine's raw keyboard with a key description of
its own. Measured in Firefox for `إ`: `keydown key=إ code=KeyY`, `keypress`,
`beforeinput insertText`, `input`.

The layout is Microsoft's Arabic (101), `KBDA1.DLL`, read from
https://kbdlayout.info/kbda1/shiftstates on 2026-10-09 (the keys the samples use): Q ض َ,
W ص ً, E ث ُ, R ق ٌ, T ف, Y غ إ, U ع, I ه, O خ, P ح, A ش ِ, S س ٍ, D ي, F ب, G ل, H ا أ,
J ت, K ن ،, L م, M ة, N ى آ, Z ئ, X ء ْ, C ؤ, V ر, `;` ك, `'` ط, `,` و, `.` ز and `.`
with Shift, `/` ظ ؟, `` ` `` ذ ّ, `[` ج, `]` د. The second character of a pair is the key
with Shift.

## 3. What the page held, before the fix

Three samples, typed into the empty paragraph of a new video project:

- sentence: `هذه فقرة عربية كاملة تكتب من اليمين إلى اليسار.`
- mixed: `كتبت الحلقة في Katib Studio ثم أرسلتها إلى المحرر يوم 12 مارس.`
- tashkeel: `إِنَّ الكِتَابَةَ صَنْعَةٌ تُتْقَنُ بِالمِرَانِ.`

"Busy" means a script on the page holding the main thread 40 ms in every 50. The host
itself was under heavy load throughout (load average 14 to 44).

| How it was typed | Chromium | WebKit | Firefox |
|---|---|---|---|
| Arabic keys, 50 ms apart | intact | intact | intact |
| Arabic keys, no gap | intact | intact | intact |
| Arabic keys, 50 ms, busy page | intact | intact | intact |
| `keyboard.type`, 50 ms apart | intact | intact | BROKEN in 3 of the 4 runs that got as far as typing; intact in 12 runs of 12 of a slower probe that read the page between keys |
| `keyboard.type`, 50 ms, busy page | intact | intact | BROKEN, all three |
| `keyboard.type`, no gap | intact | intact | BROKEN, all three |
| Chromium, a real composition per letter (CDP `Input.imeSetComposition`), no gap, busy or not | intact | not run | not run |

What Firefox held when it broke. Every letter is there; the order is wrong, because the
caret went back to the start of the paragraph one or more times:

- no gap, sentence: `مين إلى اليسار.ب من اليهذه فقرة عربية كاملة تكت`
- no gap, mixed: `س. 12 ماريوحرر لتها إلى المأرKatib Studio ثم  في الحلقةت كتب`
- no gap, tashkeel: `لمِرَانِ.ْقَنُ بِا تُتْعَةٌَابَةَ صَنِتَّ الكإِن`
- 50 ms, busy, sentence: `لة تكتب من اليمين إلى اليسار.هذه فقرة عربية كام`
- 50 ms, busy, mixed: `في Katib Studio ثم أرسلتها إلى المحرر يوم 12 مارس.الحلقة كتبت `
- 50 ms, busy, tashkeel: `بَةَ صَنْعَةٌ تُتْقَنُ بِالمِرَانِ.إِنَّ الكِتَا`
- 50 ms, loaded host, first run of all: ` من اليمين إلى اليسار.هذه فقرة عربية كاملة تكت`,
  the one run where a letter (`ب`) was lost as well.

Three things B12 recorded do not hold. It is not about spaces: tashkeel broke inside a
word. Nothing landed past a section heading in these runs: every heading read back
unchanged. And "no-space Arabic intact" was the luck of timing.

## 4. The mechanism

**CONFIRMED by a log line in the page.** A temporary `console.warn` where the patch effect
decides a document is an outside change printed this, at the moment the caret jumped
(`page` is what the editor held, `arrived` what React handed it):

```
[echo-miss] {"page":"|تكتب من ||","arrived":"| تكتب من||"}
[echo-miss] {"page":"| تكتب من||","arrived":"|تكتب من ||"}
```

Read in order:

1. The page takes a change (`ن`), writes it out, and remembers it as its last write.
2. Before React has run the page's effect for that write, the page takes the next change
   (the space), writes that out, and remembers it instead.
3. React now runs the effect for the first write. The guard compares it with the last
   write only, finds a difference, and treats the page's own earlier write as an outside
   change. It patches the page back: the space goes, and the caret, which stood in the
   replaced text, lands at the paragraph's start.
4. The second write comes back. It differs from what the page now holds, so it is patched
   in too. The space returns; the caret stays at the start.

The DOM log shows the same from outside: the text node loses the space, the selection
goes to offset 0 of 39, the space comes back 50 ms later.

Why a first write can come back late at all. React's own reference
(react.dev/reference/react/useEffect, Caveats, read 2026-10-09): "If your Effect wasn't
caused by an interaction (like a click), React will generally let the browser paint the
updated screen first before running your Effect." The guard lives in a `useEffect`. Between
React committing a render and running that effect there is a gap, and a change the page
takes inside the gap overtakes the echo.

Not measured: which of ProseMirror's dispatches leaves the gap in Firefox's composition
path. ProseMirror ends a composition on a 20 ms timer (`scheduleComposeEnd(view, 20)` in
`prosemirror-view/src/input.ts`) and reads a composition's DOM changes outside the key
event, so those transactions are not "caused by an interaction" in React's sense, while a
real key's are. That fits every row of the table, and it is an inference. The fix does not
rest on it.

## 5. What ProseMirror itself says and does

- **Composition** (`prosemirror-view/src/input.ts`, 1.42.3). `compositionstart` flushes the
  DOM observer and sets `composing`; `compositionend` clears it, flushes pending changes in
  a microtask and schedules `endComposition` 20 ms later, which redraws the composed text
  node and re-reads the selection. `inOrNearComposition` holds a key back for 500 ms after
  a composition in Safari only. Nothing here moves the caret to a paragraph's start.
- **Changelog** (`prosemirror-view/CHANGELOG.md`): dozens of composition fixes, almost
  all for Chrome, Safari and Android; the Firefox ones are about marks at a composition's
  edge and stray mutation events. None describes text reordered in Firefox.
- **Bidi in Firefox**: ProseMirror/prosemirror#960 (2019-07-29, closed), "Broken cursor
  motion in bidirectional text on Firefox", is about ARROW keys, where a selection update
  reset Firefox's own notion of which side of a direction boundary the caret is on. The
  changelog's "cursor cycled through pieces of right-to-left text on Firefox during
  horizontal motion" is the same family. Typing is not in it.
- **RTL in general**: the author, on discuss.prosemirror.net thread 1318 (2018): ProseMirror
  "interferes a lot less with the browser's built-in editing behavior than CodeMirror, for
  precisely this reason—browsers implement direction handling pretty well", and RTL
  "hasn't been rigorously tested yet".
- **Other ProseMirror editors**: no report of Arabic reordered while typing in Firefox was
  found in Tiptap's tracker. The Firefox typing fix editors do share is CSS:
  ueberdosis/tiptap#2120 (2021-11-02) asks for `white-space` to be set against Firefox
  dropping trailing spaces (Mozilla bug 681626), and ProseMirror's own changelog says
  "Avoid collapsing of whitespace in Firefox when the editor doesn't have `white-space`
  set to `pre-wrap`". The canvas already sets `white-space: pre-wrap`
  (`canvas/canvas.css`).

So there is no upstream bug to chase and no Firefox special case to adopt. The standard
fix for this defect is not in an Arabic or Firefox thread at all; it is how an editor
recognises its own changes coming back.

## 6. How editors recognise their own changes coming back

- **prosemirror-collab** (`prosemirror-collab/src/collab.ts`, 1.3.1) keeps every local step
  the server has not yet confirmed in `unconfirmed`, in order. When steps arrive it "Will
  recognize its own changes, and confirm unconfirmed steps as appropriate":
  `unconfirmed = collabState.unconfirmed.slice(ours)`. All pending writes are held, and
  they are dropped from the head as they return. It never keeps only the last.
- **React and ProseMirror together**: nytimes/react-prosemirror's README names the root:
  React updates in two phases and ProseMirror in one, so React code can see a state the
  view has already left.

The canvas's guard was the one-slot version of the first: it kept its last write only.
The fix makes it the list.

## 7. The fix, and what it measured

`apps/studio/src/pages/editor/canvas/useProseCanvas.ts`: the guard keeps every snapshot
the canvas wrote out and has not yet seen come back, in order. A returning document that
matches any of them is the page's own; the ones before it are dropped. Anything else is
an outside change and is patched in as before, and the list starts again from what the
page then holds. The list also starts from the page a document opens on, which let the
whole-document fingerprint that answered for the open alone go.

After the fix, Firefox is intact for all three samples with `keyboard.type` at no gap and
at 50 ms, and Chromium and WebKit are unchanged (`apps/studio/e2e/arabicTyping.spec.ts`,
27 checks, each read back letter for letter). The busy-page run was repeated on the fix's
first form, before the fingerprint went: intact in all three engines. The desk's
JavaScript went from 344,977 to 344,967 bytes gzipped.

One limit, left on purpose: an outside change that puts back, letter for letter, a write
the page has since moved past, in the same React update as that later write, reads as
that write's late echo.

Noticed and not changed: `ProseCanvas.tsx`'s `onChange` decides which sections to send by
comparing the page with the document as last rendered, which can be one change behind in
the same gap. A change typed and exactly undone inside the gap would then not be sent. It
was not reproduced.

## Sources

- Playwright 1.62.1, `lib/coreBundle.js`: `Keyboard.type`, `_keyDescriptionForString`, the
  four `sendText` and `keydown` implementations. Read on disk 2026-10-09.
- Playwright's Firefox 1538, `omni.ja` → `chrome/juggler/content/content/PageAgent.js`
  (`_insertText`, `_dispatchKeyEvent`). Read on disk 2026-10-09.
- prosemirror-view 1.42.3 `src/input.ts`, `CHANGELOG.md`; prosemirror-collab 1.3.1
  `src/collab.ts`. Read on disk 2026-10-09.
- https://github.com/ProseMirror/prosemirror/issues/960 · https://discuss.prosemirror.net/t/does-prosemirror-support-rtl-languages-editing/1318
- https://github.com/microsoft/playwright/issues/5777 · https://github.com/oxidecomputer/console/pull/3398
- https://github.com/ueberdosis/tiptap/issues/2120 · https://github.com/nytimes/react-prosemirror
- https://react.dev/reference/react/useEffect · https://kbdlayout.info/kbda1/shiftstates
- All fetched 2026-10-09.
