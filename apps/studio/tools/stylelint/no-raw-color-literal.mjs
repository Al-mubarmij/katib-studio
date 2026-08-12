// R-D6 "Token-first" (docs/studio/reference/ui-craft-audit-2026-08-12.md §4) +
// ADR 0013 build step 5 ("Token/layer enforcement in CI"): colors in CONSUMING CSS
// must come from a --w-* token (var(--w-...)), never a raw hex/rgb()/hsl() literal.
//
// This walks every declaration value (including inside a custom-property
// declaration, e.g. `--local-x: #fff`) and reports any hex color or rgb()/rgba()/
// hsl()/hsla() function literal. It does not care which property is involved —
// a raw color leaking into `box-shadow` or `background-image: linear-gradient(...)`
// is exactly as much a violation as one on `color`.
//
// packages/ui/src/tokens/warraq.css and base.css are the token SOURCE — they define
// the --w-* values everything else references, so they legitimately contain raw
// literals. They are excluded via this rule's stylelint.config.mjs `overrides`
// (setting this rule to null there), not inside this plugin, so the exemption is
// visible in one place.

import stylelint from 'stylelint';

const ruleName = 'katib/no-raw-color-literal';

const messages = stylelint.utils.ruleMessages(ruleName, {
  rejected: (literal) =>
    `Raw color literal "${literal}". Use a --w-* token (var(--w-...)) instead — colors are token-first (R-D6).`,
});

const meta = {
  url: 'docs/studio/reference/ui-craft-audit-2026-08-12.md#4-governing-rules',
};

// #abc / #aabbcc / #aabbccdd (3, 4, 6, or 8 hex digits), or an rgb()/rgba()/
// hsl()/hsla() function call. Case-insensitive (CSS function names aren't cased).
const COLOR_LITERAL = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?)\(/i;

/** @type {import('stylelint').Rule} */
const ruleFn = (primary) => {
  return (root, result) => {
    const validOptions = stylelint.utils.validateOptions(result, ruleName, {
      actual: primary,
      possible: [true, false],
    });
    if (!validOptions || !primary) return;

    root.walkDecls((decl) => {
      const match = COLOR_LITERAL.exec(decl.value);
      if (!match) return;

      stylelint.utils.report({
        message: messages.rejected(match[0]),
        node: decl,
        result,
        ruleName,
      });
    });
  };
};

ruleFn.ruleName = ruleName;
ruleFn.messages = messages;
ruleFn.meta = meta;

export default stylelint.createPlugin(ruleName, ruleFn);
