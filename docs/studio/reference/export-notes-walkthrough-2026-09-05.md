# The note in the exported files — browser walkthrough, 2026-09-05

**Provenance:** claude-opus-5 · main session · 2026-09-05

What ADR 0209 was checked against. Chromium at `/opt/pw-browsers/chromium`, driven by
Playwright over the built app served by `vite preview` on `localhost:4300`. Both files were
saved to disk and read back out of their own bytes — the `.docx` unzipped and its
`word/document.xml` parsed, the PDF's text layer read with `pdfjs-dist` — rather than
asserted from the app's own objects.

## The Campaign

`File ▸ New project ▸ Campaign` seeds a Message with `Proposition` and `Pillar`. A line of
copy was typed into each; a note was written into the Inspector's **Notes** card for each,
one in English and one in Arabic. The card's field is `Notes for Proposition` and
`Notes for Pillar`, so the note really is the section's own.

### `File ▸ Export ▸ Microsoft Word (.docx)` — `word/document.xml`, paragraph by paragraph

| Paragraph text | Run properties |
|---|---|
| `Message` | — |
| `Proposition` | — |
| `Bread worth the walk.` | — |
| `Notes: Runs above the fold; the picture sits to its right.` | `w:b` on the label |
| `Pillar` | — |
| `Every loaf leaves the oven before seven.` | — |
| `Notes: يظهر هذا فوق الطية.` | `w:b` on the label, `w:bidi`, `w:jc w:val="right"`, `w:rtl` |

The note stands after the copy it belongs to, its label bold, and the Arabic note is
right-to-left with the `w:bidi` + explicit-right-alignment pairing ADR 0143 ships for
`dolanmiu/docx#3419`.

### `File ▸ Export ▸ PDF (.pdf)` — the sheet the print driver renders

```html
<h1 class="pr-title" dir="ltr">Message</h1>
<h2 class="pr-section" dir="ltr">Proposition</h2>
<p class="pr-line" dir="ltr">Bread worth the walk.</p>
<p class="pr-note" dir="ltr"><strong>Notes: </strong>Runs above the fold; the picture sits to its right.</p>
<h2 class="pr-section" dir="ltr">Pillar</h2>
<p class="pr-line" dir="ltr">Every loaf leaves the oven before seven.</p>
<p class="pr-note" dir="rtl"><strong>Notes: </strong>يظهر هذا فوق الطية.</p>
```

The rendered PDF's own text layer reads, in order: `Message`, `Proposition`,
`Bread worth the walk.`, `Notes: Runs above the fold; the picture sits to its right.`,
`Pillar`, `Every loaf leaves the oven before seven.`, and then the Arabic note — whose
glyphs come back in visual right-to-left order with `Notes:` at the line's right-hand
start, which is what a right-to-left line looks like read glyph by glyph. Nothing of the
app's own chrome is in the file: the print stylesheet hides it, as ADR 0143 says.

## The project type that declares no note

`File ▸ New project ▸ YouTube video`, one line typed, `File ▸ Export ▸ Microsoft Word`:

- Notes fields in the Inspector: **0** — the card is not there at all, which is ADR 0195's
  own arrangement, unchanged.
- `word/document.xml` paragraphs: `Script`, `Hook`, `Context`, `A real opening line.`,
  `Payoff beat`, `CTA`. The string `Notes` does not appear anywhere in the file.

## Sizes on this branch's head

Entry JS **165.36 kB** of 195 · all JS a writer loads **297.84** of 340 · Word export chunk
**99.87** of 110 · hand-off surfaces **25.22** of 28. `.size-limit.json` untouched: this
unit adds a block kind, an option threaded through four functions, and one CSS rule.

## Two honest limits of this run

- **The print dialog was not opened, and could not be.** It belongs to the operating
  system; `window.print()` was stubbed and counted (it fired once), and the PDF above was
  produced by rendering the shipped sheet through the engine's own print path. That is the
  same boundary `e2e/scriptExport.spec.ts` already records, and the same one the studio
  itself stops at (ADR 0027).
- **`net::ERR_CONNECTION_RESET` appears once in the console**, at the moment of each
  download, from `vite preview`'s own server rather than from the app; both downloads
  completed and both files opened. ADR 0195's walkthrough recorded the same line.

## Still no human look

The run was driven by a script reading the real rendered page and the real files. Whether
`Notes: …` set in the smaller UI face reads as a note rather than as copy, on paper and in
Word, is a person's judgement and has not been made.
