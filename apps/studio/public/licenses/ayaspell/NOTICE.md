# AyaSpell in Katib Studio

Katib Studio's Arabic spelling check reads a list of 50,563 Arabic stems. The list comes
from **AyaSpell**, the Arabic Hunspell dictionary maintained by **Taha Zerrouki** and the
AyaSpell contributors: <https://github.com/linuxscout/ayaspell>.

AyaSpell's own `COPYING` file reads: *"GPL 2.0/LGPL 2.1/MPL 1.1 tri-license"*. **Katib
Studio elects the Mozilla Public License 1.1 arm.** The full licence text is in
[`MPL-1.1.txt`](./MPL-1.1.txt) beside this file.

## What was changed, and when

**2026-09-04.** The list in [`arabic-stems.txt`](./arabic-stems.txt) was derived from
AyaSpell release 3.7, commit `36a90abb22c5033be58e709c8980160e0ce6c88c`, file
`dict/builddict/arb.dic`, in two steps:

1. Every entry made only of Arabic letters was taken, with its affix flags dropped and
   duplicates removed. That is 294,164 stems of the dictionary's 465,929 entries.
2. Of those, the stems a word-final ة/ه or ى/ي decision can reach were kept, under any
   proclitic or enclitic a writer may attach. That is 50,563 of them.

Nothing was added, corrected or reworded. The program that made the file is
`tools/build-arabic-stems.mjs` in Katib Studio's own source, and it is deterministic: the
same AyaSpell commit produces a byte-identical list, sha256
`36814c697c3a7b9e823997c96c71276224b9a76a50787ebd4c18b79794904a80`.

## Source Code

Under MPL 1.1 §3.2, the Source Code form of this Modification is
[`arabic-stems.txt`](./arabic-stems.txt), served here for as long as Katib Studio
distributes the application that reads it, and for at least twelve months after that. The
form the application loads is the same list front-coded, which the file above decodes to
exactly.

## What this covers, and what it does not

MPL 1.1 §3.6 and §3.7: this notice covers the word list and the program that made it.
Katib Studio's own code is separate and is not offered under this licence.
