// R-D4 "Fields are flat; panels carry edges; control borders >=3:1" (docs/studio/
// reference/ui-craft-audit-2026-08-12.md §4) + ADR 0013 build step 5: a text-entry
// control never draws a visible border — the caret is the focus signal, not a box
// around the field. Borders belong to panels/cards, not fields.
//
// Pragmatic, mechanical selector-pattern match (R-P7 — "curated selector-pattern
// disallowlist is acceptable"), not full DOM/specificity resolution. A rule is
// flagged when its selector is:
//   (a) a bare `input` / `textarea` / `select` element (optionally with pseudo-
//       classes/attribute selectors, e.g. `input:focus`, `select[disabled]`), or
//   (b) a selector containing a class token matching /input|textarea|__input|-input/i
//       — deliberately does NOT match "select": select-styled classes (e.g.
//       `.library-sort__select`) are dropdown chrome, not a caret field, and
//       currently carry a legitimate 1px boundary.
//
// `border: none` (and the zero-length spellings `0` / `0px`) are always allowed —
// that IS the flat-field state this rule exists to enforce. Only a border value
// that would actually paint (a color/width/style) is rejected.
//
// Governs the shorthand + the -color longhands named in ADR 0013: `border`,
// `border-color`, `border-inline`, `border-inline-color`, `border-block`,
// `border-block-color`. Deliberately NOT `border-radius` (never banned) and NOT
// the physical/logical -start/-end sides (out of the ADR's named scope).

import stylelint from 'stylelint';

const ruleName = 'katib/no-border-on-fields';

const messages = stylelint.utils.ruleMessages(ruleName, {
  rejected: (prop, selector) =>
    `"${prop}" is not allowed on a text-field selector ("${selector}"). Fields are flat (R-D4) — use "none", or move the boundary onto the panel/wrapper.`,
});

const meta = {
  url: 'docs/studio/reference/ui-craft-audit-2026-08-12.md#4-governing-rules',
};

// First simple-selector segment is a bare field element (not merely containing the
// word, e.g. this must not match a class like `.select-all`): tag name at the start
// of a segment, followed by nothing, a combinator, a pseudo, or an attribute selector.
const BARE_FIELD_ELEMENT = /^(?:input|textarea|select)(?:[.:[]|$)/i;

// Class-token text-field pattern — see file header. Intentionally excludes "select".
const FIELD_CLASS_PATTERN = /input|textarea|__input|-input/i;

// border / border-color / border-inline(-color) / border-block(-color) only.
const BANNED_PROPS = /^border(?:-color)?$|^border-(?:inline|block)(?:-color)?$/i;

const FLAT_VALUES = new Set(['none', '0', '0px']);

function selectorLooksLikeField(selectorList) {
  return selectorList
    .split(',')
    .some((compound) =>
      compound
        .trim()
        .split(/\s+/) // descendant-combinator segments (also splits on > + ~, fine: still per-segment)
        .some((segment) => {
          if (BARE_FIELD_ELEMENT.test(segment)) return true;
          const classTokens = segment.match(/\.[\w-]+/g) ?? [];
          return classTokens.some((cls) => FIELD_CLASS_PATTERN.test(cls));
        }),
    );
}

/** @type {import('stylelint').Rule} */
const ruleFn = (primary) => {
  return (root, result) => {
    const validOptions = stylelint.utils.validateOptions(result, ruleName, {
      actual: primary,
      possible: [true, false],
    });
    if (!validOptions || !primary) return;

    root.walkRules((rule) => {
      if (!selectorLooksLikeField(rule.selector)) return;

      rule.walkDecls((decl) => {
        if (!BANNED_PROPS.test(decl.prop)) return;
        if (FLAT_VALUES.has(decl.value.trim().toLowerCase())) return;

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
