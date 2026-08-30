# Asset manifest

## Canonical SVG artwork

| Folder | Files | Purpose |
|---|---:|---|
| `masters/symbol/` | 4 | Ink, reverse, and theme-specific terracotta symbols |
| `masters/wordmark/` | 4 | English and Arabic wordmarks in Ink and reverse |
| `masters/lockup/` | 16 | English, Arabic, bilingual horizontal, and bilingual stacked lockups in four colorways |

## Editable SVG templates

| File | Purpose |
|---|---|
| `templates/app-icon.svg` | Standard rounded app icon |
| `templates/app-icon-maskable.svg` | Opaque maskable and Apple touch icon source |
| `templates/favicon.svg` | Small browser and search favicon |
| `templates/social-avatar.svg` | General, GitHub, LinkedIn, and YouTube avatar source |
| `templates/og-en.svg` | English Open Graph image |
| `templates/og-ar.svg` | Arabic Open Graph image |
| `templates/github-preview.svg` | GitHub repository social preview |
| `templates/linkedin-cover.svg` | LinkedIn Page cover |
| `templates/youtube-banner.svg` | YouTube channel banner with centered safe-area layout |

## Upload-ready PNG exports

| Group | Files |
|---|---|
| App | `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon-180.png` |
| Favicon | `favicon-16.png`, `favicon-32.png`, `favicon-64.png` |
| Avatars | `social-avatar-400.png`, `social-avatar-800.png`, `github-avatar-512.png`, `linkedin-logo-400.png`, `youtube-profile-800.png` |
| Sharing | `og-en-1200x630.png`, `og-ar-1200x630.png`, `github-preview-1280x640.png` |
| Covers | `linkedin-cover-4200x700.png`, `youtube-banner-2560x1440.png` |

## Standards and production files

| Item | Purpose |
|---|---|
| `Katib-Studio-Visual-Identity.pdf` | Finished 15-page public identity book |
| `guidelines/pages/` | The 15 identity-book pages as SVG |
| `guidelines/renders/` | Reviewed PNG proofs of the identity-book pages |
| `standards/KATIB-VISUAL-IDENTITY.md` | Full written standard |
| `standards/SOURCES.md` | Public research and platform sources |
| `fonts/` | Public font subsets used to outline the guide and wordmarks: the shipped Newsreader variable subset, IBM Plex Sans Arabic, and IBM Plex Mono, with OFL licenses |
| `tools/` | Rebuild scripts using public-safe relative paths |

Use SVG as the editing and placement master. Use PNG only where a platform requires raster artwork.
