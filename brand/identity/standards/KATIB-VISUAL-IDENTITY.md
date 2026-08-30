# Katib Studio visual identity

Release 1.2
English name: **Katib Studio**
Arabic name: **استديو الكاتب**

## 1. Brand basis

Katib Studio is a writing studio for English and Arabic. Its identity needs to work in both scripts without presenting either language as an add-on.

The symbol joins the Arabic letter kaf with the Latin letter K in one continuous drawing. The Arabic form remains recognizable. The Latin stem uses the kaf's existing angle and enters the bowl with a full join. The top of the stem and the upper corner of the kaf sit on one level.

The result is a bilingual monogram. It represents one writing environment shared by two scripts.

## 2. Concept

The concept has three parts:

1. **One form** - K and kaf are read from the same silhouette.
2. **Equal structure** - the Latin stem matches the optical weight of the kaf's upper arm.
3. **A real join** - the stem overlaps the bowl. It never floats above it or meets it edge to edge.

The mark should feel direct, editorial, and useful. It should not look ornamental or calligraphic for its own sake.

## 3. Mark construction

Use the supplied SVG masters. Do not redraw the mark from a font.

Let `x` equal the width of the K stem.

- The stem top aligns with the top corner of the kaf.
- The stem width is the reference unit for clear space.
- The stem meets the kaf at its existing sharp angle.
- The lower stem enters the bowl with overlap.
- The corner stays sharp. Do not round it.
- The proportions stay fixed in every size and colorway.

## 4. Logo family

The identity has four levels:

### Symbol

Use the symbol for app icons, favicons, avatars, compact navigation, and places where the name is already visible.

### Wordmarks

The English wordmark reproduces the shipped public-site treatment: `Katib Studio` in Newsreader 600, title case, with `-0.022em` tracking. The Arabic name is `استديو الكاتب`; its supplied outline uses IBM Plex Sans Arabic Semibold without added tracking so its letters remain correctly joined. Both are supplied as outlined SVG artwork. Use the wordmark that matches the language of the surrounding material.

### Horizontal lockups

Use a horizontal lockup when the audience needs the name. In English layouts, the symbol sits to the left. In Arabic layouts, the symbol sits to the right.

### Bilingual lockups

Use a bilingual lockup when English and Arabic audiences share the same surface. Both wordmarks use the same optical type height. Do not make one script a caption for the other.

## 5. Clear space

Keep at least `1x` of clear space around every side of the symbol and lockups. `x` is the K stem width.

Clear space must contain no text, crop edge, interface control, partner mark, or decorative line.

## 6. Minimum size

Digital minimums:

- Symbol: 16 px
- Horizontal lockup: 140 px wide
- Bilingual stacked lockup: 200 px wide

Print guidance:

- Symbol: 5 mm
- Horizontal lockup: 35 mm wide
- Bilingual stacked lockup: 50 mm wide

These values protect ordinary print and screen use. Test embroidery, foil, vinyl, engraving, and low-resolution output at final production size.

## 7. Color

| Role | Hex | Use |
|---|---:|---|
| Ink | `#101114` | Dark field, app icon background |
| Paper | `#F6F3EC` | Light field, reverse artwork |
| Terracotta on Ink | `#E08A72` | Symbol and emphasis on Ink |
| Terracotta on Paper | `#A23B24` | Symbol and emphasis on Paper |

Approved pairs:

- Ink on Paper
- Paper on Ink
- Terracotta `#A23B24` on Paper
- Terracotta `#E08A72` on Ink

Use the theme-specific terracotta value. Do not use `#E08A72` on Paper or `#A23B24` on Ink as a substitute.

The identity palette is deliberately small. Status colors used by an interface are not brand colors.

Contrast against the approved field:

- Ink on Paper: 17.04:1
- Paper on Ink: 17.04:1
- Terracotta `#A23B24` on Paper: 5.95:1
- Terracotta `#E08A72` on Ink: 7.24:1

## 8. Typography

### UI and functional text

Use **IBM Plex Sans Arabic** for interface copy, controls, labels, and functional communication in English and Arabic.

- Regular 400: body text and supporting information
- Medium 500: compact emphasis
- Semibold 600: names, headings, and labels

### Reading

- **Newsreader 400-700**: Latin reading text, reading headings, and the English name treatment
- **Noto Naskh Arabic 400/700**: Arabic long-form reading text

### Display

Use **Fraunces 400/500/600** only for Latin document titles and scene markers. Arabic display text uses Noto Naskh Arabic. When Fraunces is unavailable, use Newsreader.

### Monospaced

Use **IBM Plex Mono 400/500** for identifiers, versions, hashes, and technical values.

The official wordmark SVGs contain outlined letters. Do not typeset the name to recreate the wordmark.

English wordmark specification: `Katib Studio`, Newsreader 600, title case, `-0.022em` tracking.

The identity book follows the same Studio type system: Newsreader for headings, IBM Plex Sans Arabic for labels and body copy, and IBM Plex Mono for technical values.

### Licensing

IBM Plex Sans Arabic, Newsreader, Noto Naskh Arabic, and IBM Plex Mono are available under the SIL Open Font License 1.1. Include the relevant license text when distributing font files.

## 9. Bilingual composition

Direction is part of the design.

- English lockup: symbol first, wordmark after it in left-to-right order.
- Arabic lockup: symbol on the right, wordmark extending to the left.
- Bilingual lockup: equal type height for both names.
- Keep each script in its natural reading direction.
- Do not mirror the symbol for Arabic.
- Do not reverse the order inside an approved lockup.
- Keep Arabic names and copy right aligned when the composition is Arabic-led.

## 10. Graphic language

Use an 8-point layout grid, large quiet fields, and one dominant focal point.

The K stem can inform a single vertical joining rule. This rule may connect two blocks or two language labels. It should not become a repeated border or decorative cage.

Diagonal background lines may use the direction of the upper kaf stroke. Keep them thin, low contrast, and outside the clear space.

Avoid gradients, drop shadows, bevels, outlines around the mark, and decorative calligraphy added around it.

## 11. Iconography

For product or supporting icons:

- 24 x 24 viewBox
- 1.8 px default stroke
- Round line caps and joins
- `currentColor` for adaptable color
- One visual vocabulary across English and Arabic interfaces

Icons support controls. They do not replace clear labels when a label is needed.

## 12. Image direction

Use:

- Approved product interface
- Cleared manuscript excerpts
- Packaging and hand-off artifacts
- Cleared production details
- English and Arabic content in real use

Do not publish:

- Private names, paths, documents, or project details
- Unverified claims, results, or testimonials
- Generic stock images of people writing
- Decorative Arabic with no relationship to the content
- Quills, pens, pencils, or typewriters as identity shorthand

## 13. App icon and favicon

The app icon uses an opaque Ink field with the terracotta symbol.

- Standard app icon: rounded square
- Maskable icon: full-bleed opaque square
- Maskable safe zone: essential artwork stays inside a circle with radius 40% of the icon width
- Favicon: inspect at 16 px, export above 48 px where the platform allows it

Do not place the transparent symbol directly into a maskable slot. The opaque field and safe-zone padding are required.

## 14. Social and platform templates

Templates contain the mark and approved name only. Add campaign copy only after the wording is approved for publication.

Included sizes:

- Open Graph: 1200 x 630 px
- GitHub social preview: 1280 x 640 px
- LinkedIn Page logo: 400 x 400 px
- LinkedIn Page cover: 4200 x 700 px
- YouTube banner: 2560 x 1440 px
- General social avatar: 800 x 800 px

Keep important content centered because platform crops vary by device.

## 15. Motion

No custom logo animation is defined in this release. Keep the mark static. If it appears inside an interface transition, use the product's existing motion behavior and respect reduced-motion settings.

## 16. Public release check

Before publishing:

1. Use an approved SVG master.
2. Choose the correct theme colorway.
3. Keep clear space and minimum size.
4. Check Arabic and English direction.
5. Export to the exact platform dimensions.
6. Inspect the final raster for cropping and softness.
7. Remove private names, paths, documents, and metadata.
