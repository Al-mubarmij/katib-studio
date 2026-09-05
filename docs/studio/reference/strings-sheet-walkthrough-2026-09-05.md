# The strings sheet, walked — 2026-09-05

A real-browser pass over ADR 0212, in Chromium 1194 against the production bundle served
by `vite preview` (never the dev server, whose service worker is off). Everything below is
what the browser printed or drew, not what the tests assert.

## 1. Starting one

`New project ▸ Campaign` lands on the Message. `File` opens:

```
New project ▸ | Add document ▸ | Save | Rename… | Export ▸ | Hand off… | …
```

`Add document ▸`:

```
Add a Naming sheet | Add a Strings sheet | Add document from Message ▸
```

Two from-scratch rows and one derive row, which is ADR 0207's structure with C4's Format
in it. The same menu inside a YouTube video project offers `Add a Short` and neither of
the campaign's two, which is the leak `standaloneFormatIds` closes.

**One defect this pass caught and fixed before it shipped.** The Format was first labelled
"Product strings", and the row read **"Add a Product strings"**. `commands.ts` builds the
row as `Add a <label>`, so a plural label makes it ungrammatical. No unit test could have
seen it — the label is data and the template is code, and each is correct alone. The label
is now "Strings sheet", which also pairs with the naming sheet beside it.

## 2. Writing in it

A new sheet opens with seven sections, one per role, each headed with its slot label. The
writer replaces the heading with their key and writes the string underneath. Seven written:

| Kind | Key | String |
|---|---|---|
| Heading | `cart.title` | Your cart |
| Label | `upload.label` | Design file |
| Button | `cart.checkout` | Check out |
| Hint | `upload.hint` | Drag a file here, or choose one from your computer |
| Error message | `upload.error` | That file could not be uploaded. Try again. |
| Empty state | `cart.empty` | Your cart is empty |
| Alternative text | `cart.empty.image` | An empty shopping basket |

The Navigator lists them by key with the kind beside each. The Inspector's Role control
offers the seven roles and nothing else. The status bar reads `32 words · 7 lines`.

## 3. The grid is the Skim lens

`View ▸ Skim` (Ctrl+Shift+K), printed verbatim from the page:

```
HEADING | cart.title | Your cart | 2 words
LABEL | upload.label | Design file | 2 words
BUTTON | cart.checkout | Check out | 2 words
HINT | upload.hint | Drag a file here, or choose one from your computer | 10 words
ERROR MESSAGE | upload.error | That file could not be uploaded. | 8 words
EMPTY STATE | cart.empty | Your cart is empty | 4 words
ALTERNATIVE TEXT | cart.empty.image | An empty shopping basket | 4 words
```

Kind, key, string, length — the archive's key → string table, read down the page, out of a
lens that already shipped. Nothing was built for it.

## 4. The same sheet in Arabic

The seven strings rewritten in Arabic, in the same document. Skim, verbatim:

```
HEADING | cart.title | سلة التسوق | 2 words
LABEL | upload.label | ملف التصميم | 2 words
BUTTON | cart.checkout | إتمام الشراء | 2 words
HINT | upload.hint | اسحب الملف إلى هنا أو اختره من جهازك | 8 words
ERROR MESSAGE | upload.error | تعذّر رفع الملف. | 6 words
EMPTY STATE | cart.empty | سلة التسوق فارغة | 3 words
ALTERNATIVE TEXT | cart.empty.image | سلة تسوق فارغة | 3 words
```

The strings render right-to-left beside Latin keys that stay left-to-right, on the
`dir="auto"` isolation the canvas already applies to every section. The keys are ASCII
because a key is an identifier; the chrome is English because chrome is English (FR-U216).

## 5. The copy deck

`File ▸ Hand off…`, printed from the page:

```
01-copy-deck/  The copy deck
  The copy   The message and every asset cut from it, each as a document to read.
             campaign-copy.md
  Strings    Every product string in this campaign with the key it is looked up by,
             as a spreadsheet and as JSON.
             campaign-strings.csv · campaign-strings.json
02-working-notes/  The writer's own material
  Brief · Research · Comments   (yours — off unless you say so)
```

Both marked **Ready** for the strings sheet.

**And the wart this pass found, recorded in ADR 0212 §5.2 rather than fixed here.** The
same checklist, read for the campaign's MESSAGE, says:

```
Message — "Strings" is ticked but has nothing written in it, so no file will be made for it.
```

The default selection ticks every `out` item without asking whether this document could
fill it. That is not new — a video job handing off a Newsletter says the same about its
shot list — but a campaign never showed it before, because the copy deck had only one
`out` item until now.

## 6. The two files, opened

Produced through the shipped serializers, printed whole.

`campaign-strings.csv` — RFC 4180 quoted, BOM-led so a spreadsheet reads it as UTF-8:

```
"Key","Kind","String"
"cart.title","Heading","Your cart"
"upload.label","Label","Design file"
"cart.checkout","Button","Check out"
"upload.hint","Hint","Drag a file here, or choose one from your computer"
"upload.error","Error message","That file could not be uploaded. Try again."
"cart.empty","Empty state","Your cart is empty"
"cart.empty.image","Alternative text","An empty shopping basket"
```

`campaign-strings.json`, first entry:

```json
[
  {
    "key": "cart.title",
    "kind": "Heading",
    "string": "Your cart"
  },
```

The Arabic delivery's CSV, whose column headers come from the packet's Arabic catalog
(ADR 0101):

```
"المفتاح","النوع","النص"
"cart.title","Heading","سلة التسوق"
"upload.label","Label","ملف التصميم"
"cart.checkout","Button","إتمام الشراء"
"upload.hint","Hint","اسحب الملف إلى هنا أو اختره من جهازك"
"upload.error","Error message","تعذّر رفع الملف. حاول مرة أخرى."
"cart.empty","Empty state","سلة التسوق فارغة"
"cart.empty.image","Alternative text","سلة تسوق فارغة"
```

The Arabic survives the round trip. The KIND column's values stay English, which is
ADR 0212 §5.3: they are the Format's own role labels, and every role label in the studio
is English.

## 7. What was not walked

The `Make the folder` button did not produce a download in this headless container, so the
ZIP itself was not unpacked; the two files above were produced through the same serializers
the packet engine calls, with the same document. The e2e suite was not run — memory records
three of its specs still failing on Linux, which is #70's unit, not this one.
