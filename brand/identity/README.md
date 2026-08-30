# Katib Studio visual identity

This is release 1.2 of the public identity package for **Katib Studio** and **استديو الكاتب**.

## Start here

- `standards/KATIB-VISUAL-IDENTITY.md` - complete usage standard
- `masters/` - canonical SVG artwork
- `templates/` - editable SVG platform templates
- `exports/png/` - upload-ready raster exports
- `guidelines/pages/` - the identity book as individual SVG pages
- `guidelines/renders/` - proof renders for review
- `Katib-Studio-Visual-Identity.pdf` - the finished public identity book
- `manifest.json` - names, palette, and package count

The SVG masters are the artwork of record. PNG files are exports for platforms that require raster images.

## Public-safe package

The artwork contains no customer material, private project names, filesystem paths, repository history, or internal decision records. Platform templates contain only the approved mark, names, palette, and layout geometry.

## Names

- English: `Katib Studio`
- Arabic: `استديو الكاتب`

Do not change the Arabic spelling or replace either outlined wordmark with live text.

The English wordmark follows the shipped public-site treatment exactly: Newsreader 600, title case, with `-0.022em` tracking.

## Rebuilding exports

The package includes `tools/build-identity.cjs` so the SVG and PNG set can be rebuilt consistently. Rebuilding requires Sharp and Fontkit, plus the licensed font files included in `fonts/`.
