// Katib Studio CSS law — mechanical enforcement (ADR 0013 build step 5, R-P7).
// Basis: docs/studio/reference/ui-craft-audit-2026-08-12.md §4 (R-D4, R-D6).
//
// Scope: apps/studio/src/**/*.css (consuming CSS) + packages/ui/src/**/*.css
// (the shared UI package — also consuming CSS, EXCEPT the two files that define
// the tokens themselves; see `overrides` below). Invoked from apps/studio via
// `pnpm --filter @katib/studio lint` -> `lint:css`; globs/paths here are written
// relative to apps/studio (the script's cwd), not this file's own directory.
//
// No base config is extended on purpose — this file enforces exactly the two
// rules ADR 0013 asks for (plus one commented-out future rule), nothing more.
// Formatting/style rules (quotes, indentation, etc.) are out of scope here.
//
// languageOptions.directionality (ADR 0125) — the studio's CSS is authored
// LTR-first, RTL handled by the browser's own mirroring (display language
// drives mirroring, docs/studio/research/rtl-and-localization.md, already
// confirmed) — so `inline: 'left-to-right'` is a statement of how the source
// is WRITTEN, not a claim the rendered app never shows RTL. `block:
// 'top-to-bottom'` is simply the only block direction this studio ships
// (no vertical writing mode). Required for property-layout-mappings below to
// emit an exact "X should be Y" fix instead of a bare rejection.

export default {
  languageOptions: {
    directionality: { block: 'top-to-bottom', inline: 'left-to-right' },
  },
  plugins: [
    './tools/stylelint/no-raw-color-literal.mjs',
    './tools/stylelint/no-border-on-fields.mjs',
    './tools/stylelint/no-control-font-size.mjs',
    './tools/stylelint/panel-type-role.mjs',
  ],
  rules: {
    // R-D6 — no raw hex/rgb()/hsl() color literals; colors come from --w-* tokens.
    'katib/no-raw-color-literal': true,

    // R-D4 — no visible border on input/textarea/select-shaped selectors.
    'katib/no-border-on-fields': true,

    // One control, one size: a panel button takes its type and box from
    // `.ed-control`, never its own. Added 2026-08-17, after the Inspector was found
    // carrying five button sizes in three shapes — and one pair with no styling at
    // all. See the plugin's own header for what it deliberately leaves alone.
    'katib/no-control-font-size': true,

    // One role, one setting: a panel's note / empty state / field label / sub-heading
    // takes the size and ink the type scale gives it (the scale is at the top of
    // pages/editor/editor.css). Added 2026-08-17, after one kind of sentence was found
    // set three different ways across three cards.
    'katib/panel-type-role': true,

    // The logical-CSS law (ADR 0125). Basis: docs/studio/research/
    // rtl-chrome-hardening-and-logical-css.md §1-§2 — Stylelint's own
    // built-in rule (added 17.8.0; this repo already pins ^17.14.1, so no
    // plugin/dependency was needed), grounded in a real, dated precedent
    // (Mozilla Bugzilla 1956526, "Theme reviewers frequently have to manually
    // flag that logical properties should be used over physical properties
    // during CSS code reviews" — fixed and shipped in Firefox 146). Catches a
    // REGRESSION going forward; the tree was already ~330 logical uses
    // strong by hand before this rule existed (§3).
    //
    // ignoreProperties excludes the SIZE/AXIS half of Stylelint's own
    // physical→flow-relative map (width/height and their min/max, plus
    // overflow-x/y and contain-intrinsic-*): these have no inline
    // start/end polarity, so they only diverge from their logical name
    // under a VERTICAL writing mode (vertical-rl/vertical-lr) — never under
    // RTL/LTR direction, which is the only axis this studio's `direction`
    // ever changes (block stays top-to-bottom always, per
    // languageOptions.directionality above). Converting them would be safe
    // but a no-op for RTL correctness in this studio, at the cost of ~33
    // touched sites (confirmed by running the rule unscoped, 2026-08-26) —
    // same reasoning as declining unit-layout-mappings below, applied
    // inside this rule instead of at the sibling-rule level because the
    // rule bundles both families under one "flow-relative" name.
    // margin/padding/border/inset physical sides, and the border-radius
    // corner properties, stay enforced — those DO have inline polarity.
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

    // unit-layout-mappings (vw/vh/dvh → vi/vb/dvb) and
    // value-keyword-layout-mappings (resize: vertical/horizontal →
    // block/inline; text-align/float/clear physical keywords → start/end)
    // were run against this same tree (2026-08-26) and left OFF, on the
    // sibling rules' own findings: every hit was a viewport unit (vw/vh/dvh,
    // 19 sites) or `resize: vertical` (5 sites) — both writing-mode-relative,
    // not RTL-relative, for the identical reason ignoreProperties states
    // above (this studio never ships a vertical writing mode, so vi/vb and
    // vw/vh are the same length always, regardless of RTL/LTR). Zero
    // genuinely RTL-relevant findings turned up (no physical text-align,
    // float, or clear) — the discipline already holds there too. Re-run
    // both if the studio ever adds vertical-rl/vertical-lr content, or if a
    // future physical text-align/float/clear regresses.

    // TODO(studio): ban raw px length literals (spacing must come from --w-space-*
    // tokens) once the known pre-existing 2px legacy value (see base.css
    // --w-space-0-5) and the in-flight Cuts-tray/Focus-mode CSS edits
    // (apps/studio/src/pages/editor/editor.css — mid-diff as of 2026-08-12) have
    // settled. Turning this on now would fail on files other agents are actively
    // writing, for a rule this task was explicitly told not to add live yet.
    // 'katib/no-raw-px-spacing': true,
  },
  overrides: [
    {
      // The token SOURCE files: they define the --w-* values every other file in
      // this glob is required to reference, so raw literals here are correct, not
      // a violation. (No override needed for the border rule: neither file
      // contains a field-like selector.)
      files: ['../../packages/ui/src/tokens/warraq.css', '../../packages/ui/src/base.css'],
      rules: {
        'katib/no-raw-color-literal': null,
      },
    },
  ],
};
