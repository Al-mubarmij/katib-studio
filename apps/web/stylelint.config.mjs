/*
 * The site's CSS law (ADR 0151, inheriting ADR 0125's logical-CSS rule).
 *
 * Scope: apps/web/src/**\/*.css. The studio's own stylelint config is NOT extended —
 * its plugin paths are studio-relative and its rules (token-only colours, panel type
 * roles, control sizing) police an app shell, not a marketing site.
 *
 * No base config is extended on purpose: this file enforces exactly the rule the
 * build plan asks for, and nothing else. Formatting is out of scope.
 *
 * languageOptions.directionality states how the source is WRITTEN (LTR-first, with
 * RTL handled by the browser's own mirroring), not a claim that the site never
 * renders RTL — it renders RTL for the whole Arabic tree. It is required for
 * property-layout-mappings to emit an exact "X should be Y" fix.
 */
export default {
  languageOptions: {
    directionality: { block: 'top-to-bottom', inline: 'left-to-right' },
  },
  rules: {
    /*
     * The logical-CSS law. Stylelint's own built-in rule (17.8.0+; this repo already
     * pins ^17.14.1). Physical inline sides break RTL; the site must mirror with no
     * separate RTL stylesheet, which is what structural equality means in CSS.
     *
     * ignoreProperties excludes the SIZE/AXIS half of Stylelint's physical map.
     * width/height and their min/max, and overflow-x/y, have no inline start/end
     * polarity — they diverge from their logical names only under a VERTICAL writing
     * mode, which this site never ships. Same reasoning, and the same list, as
     * apps/studio/stylelint.config.mjs, so the two surfaces stay consistent.
     */
    'property-layout-mappings': [
      'flow-relative',
      {
        ignoreProperties: [
          'width',
          'height',
          'min-width',
          'min-height',
          'max-width',
          'max-height',
          'overflow-x',
          'overflow-y',
          'contain-intrinsic-width',
          'contain-intrinsic-height',
        ],
      },
    ],
  },
}
