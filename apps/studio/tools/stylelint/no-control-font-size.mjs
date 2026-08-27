// One control, one size (ADR 0013 build step 5 — mechanical enforcement, R-P7).
//
// WHY THIS EXISTS. The Inspector had grown seven near-identical button rules across
// five stylesheets, each written in its own phase and each picking its own size from
// the scale: 12px, 13px and 14px controls sat in one panel in three different shapes,
// and the comment composer's own buttons had never been styled at all — Tailwind's
// preflight strips the browser's button chrome, so they rendered as bare 16px text
// (found by the owner, 2026-08-17). Nothing mechanical could have caught it, because
// there was nothing to be consistent WITH. There is now: `.ed-control` in editor.css.
//
// THE RULE. A panel-control selector may not declare its own type or box — those come
// from `.ed-control`. What a control's own rule is still for is where it SITS
// (`flex`, `align-self`, `margin`) and the one thing that is genuinely its own (the
// Findings run button's accent border).
//
// Pragmatic selector-pattern match, like this repo's other two plugins — not DOM or
// specificity resolution. A rule is checked when a class token in it ends in one of
// the control suffixes below, or when it is a `button` inside the one action row that
// takes the control by position (Held Beats' own row used to be a second one; its
// buttons are icon-only now — register row 49 — so it left this family; see
// `.ed-held-icon-action` in properties.css, named to avoid the CLASS suffix check
// below on purpose, since an icon-only button is not this rule's business).
//
// DELIBERATELY NOT COVERED, because they are their own internally consistent
// families, which is how every design system treats them:
//   · CHIPS — a thread tag, a findings filter, a lens toggle (`-chip`, `-plus`,
//     `.ed-thread`): 12px, pill, `--w-chip-height`;
//   · ICON-ONLY buttons — the tree's move pair, a dock's collapse, a row's remove, the
//     Held Beats card's own Earlier/Later/Edit/Remove/Add (`.ed-held-icon-action`,
//     register row 49);
//   · `.ed-control` itself, and `.ed-status-btn`, a segmented control whose divided
//     shape is its own (it takes the shared SIZE in its own rule, and is listed here
//     as a known exception rather than left to look like an oversight).

import stylelint from 'stylelint';

const ruleName = 'katib/no-control-font-size';

const messages = stylelint.utils.ruleMessages(ruleName, {
  rejected: (prop, selector) =>
    `"${prop}" is not allowed on a panel control ("${selector}"). Add the "ed-control" class in the markup and let editor.css's one control rule carry the type and the box; keep only what is this control's own (where it sits, an accent border).`,
});

const meta = {
  url: 'docs/studio/reference/long-video-walkthrough-2026-08-16.md',
};

// SCOPE — the PANEL stylesheets, listed rather than guessed: a control that lives in
// a card, in the Inspector, the Navigator's Materials/Cuts panels or a Shelf tab.
//
// Out of scope, deliberately: the project VIEWS that fill the middle (Packaging
// `.pk-*`, Deliverables `.dl-*`, Hand off `.pb-*`), the canvas's bubble bar
// (`.pc-*`), and the page-level chrome in editor.css (the restore banner, the
// find/replace toolbar, a lens toggle). Each is its own internally consistent family
// on a page rather than in a card. Whether they should fold into this one control is
// a real question, with an owner — not something to enforce here by surprise.
const PANEL_STYLESHEETS = /\/(properties|takes|promises|clips|craft)\.css$/;

/** Class-token suffixes that name a panel control (a text button in a card). */
const CONTROL_CLASS = /^\.ed-[\w-]*-(add|toggle|run|restore|btn)$/;

/** The one action row whose child buttons take the control by position. Held Beats'
 *  own row used to be a second one (`.ed-held-actions`); its buttons are icon-only now
 *  (register row 49), so a Held Beat button no longer reaches this rule at all. */
const CONTROL_ROW = /\.ed-comment-actions\b[^,]*\bbutton\b/;

/**
 * Named exceptions, each a control that is deliberately a different affordance:
 *  · `.ed-status-btn` and `.ed-craft-seg-btn` are SEGMENTED controls — one divided
 *    strip, not separate buttons — so they keep their own shape (they take the
 *    shared SIZE in their own rules);
 *  · `.ed-promise-btn` is an inline text LINK inside a row, underlined, not a pill;
 *  · chips (`-chip`, `-plus`) are their own family — see the file header.
 */
const EXCEPT = /\.ed-status-btn\b|\.ed-craft-seg-btn\b|\.ed-promise-btn\b|-chip\b|-plus\b/;

/** Type and box: the properties that must come from the one control rule. */
const BANNED_PROPS =
  /^(font|font-size|font-family|font-weight|border|border-radius|border-width|border-style|padding|padding-(block|inline)(-start|-end)?)$/i;

function selectorIsControl(selectorList) {
  // The rule that DEFINES the shared control is where these properties belong.
  if (/(^|,)\s*\.ed-control\b/.test(selectorList)) return false;
  return selectorList.split(',').some((compound) => {
    const one = compound.trim();
    if (EXCEPT.test(one)) return false;
    if (CONTROL_ROW.test(one)) return true;
    const classTokens = one.match(/\.[\w-]+/g) ?? [];
    return classTokens.some((cls) => CONTROL_CLASS.test(cls));
  });
}

/** @type {import('stylelint').Rule} */
const ruleFn = (primary) => {
  return (root, result) => {
    const validOptions = stylelint.utils.validateOptions(result, ruleName, {
      actual: primary,
      possible: [true, false],
    });
    if (!validOptions || !primary) return;
    if (!PANEL_STYLESHEETS.test(root.source?.input?.file ?? '')) return;

    root.walkRules((rule) => {
      if (!selectorIsControl(rule.selector)) return;

      rule.walkDecls((decl) => {
        if (!BANNED_PROPS.test(decl.prop)) return;
        // `border-color` alone is allowed: it is how a control says it is its card's
        // own action (the Findings run button), and it changes no measurement.
        stylelint.utils.report({
          message: messages.rejected(decl.prop, rule.selector),
          node: decl,
          result,
          ruleName,
        });
      });
    });
  };
};

ruleFn.ruleName = ruleName;
ruleFn.messages = messages;
ruleFn.meta = meta;

export default stylelint.createPlugin(ruleName, ruleFn);
