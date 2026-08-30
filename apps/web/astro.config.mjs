// @ts-check
import { defineConfig } from 'astro/config'

// Katib Studio public site (ADR 0151). The language-equality standard is the law here
// (KATIB-STUDIO-360/02): both languages live under their prefix, English NEVER at the
// bare root. `prefixDefaultLocale: true` prefixes every locale including the default,
// so no unprefixed content route is ever generated. `redirectToDefaultLocale: false`
// keeps `/` as OUR OWN page (the x-default language chooser, src/pages/index.astro) —
// in production the edge Worker 302s `/` by Accept-Language; the static chooser is the
// honest fallback and the x-default target.
export default defineConfig({
  site: 'https://katibstudio.com',
  output: 'static',
  i18n: {
    locales: ['en', 'ar'],
    // Sequence, not hierarchy (equality standard §1.2): English content ships first,
    // but the structure records no default. `defaultLocale` is required by Astro; it
    // only names the x-default fallback target, never a bare-root language.
    defaultLocale: 'en',
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: false,
    },
  },
  trailingSlash: 'always',
})
