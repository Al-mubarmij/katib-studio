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

export default {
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
