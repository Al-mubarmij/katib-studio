// THE TYPE SYSTEM, enforced (ADR 0013 build step 5 — mechanical enforcement, R-P7).
// The system itself is `packages/ui/src/type.css`: one class per kind of text, defined
// once, used everywhere. This plugin keeps components from going around it.
//
// WHY IT EXISTS. Every surface was built in its own phase and set its own type, so by
// 2026-08-17 one kind of sentence existed at three sizes in three inks across three
// cards, a sub-heading was set identically to the card title above it, and a
// compare-row inherited the page's 16px because nobody had said what it was. The
// owner's own commissioned audit had already named the general cause: the token
// discipline was "habit, not law". This is the law.
//
// IT CHECKS TWO THINGS.
//
// 1. A class that NAMES a role (`-note`, `-empty`, `-key`, `-sub`, `-meta`, `-when`,
//    `-where`, `-val`) may not declare its own type. It puts the role class on the
//    element and keeps its own class for WHERE it sits — margins, flex, truncation.
//    Otherwise the two drift apart again, one component at a time.
//
// 2. NOBODY may use the `font` SHORTHAND. `font: inherit` looks like "use the app's
//    typeface" and actually resets size, weight, style and line-height too — so it
//    silently undoes whatever role class the element carries, and the failure is
//    invisible until someone measures it. `font-family: inherit` says the true thing.
//    This is not a style preference: it is the exact trap that hid a 16px string in
//    the History panel for months.
//
// Scope: the studio's own CHROME. Two surfaces set the manuscript's own typography and
// are left alone, because they are the writing rather than the chrome around it: the
// canvas (`.pc-*`), and the print sheet (`.pr-*`, ADR 0143) — the same manuscript on
// paper. The sheet cannot take a `w-` role class in any case: its inks are literal
// because paper is white whichever theme the writer is using, and a role class would
// bring a theme token onto the page (`shared/printSheet.css`'s own header says so).

import stylelint from 'stylelint';

const ruleName = 'katib/panel-type-role';

const messages = stylelint.utils.ruleMessages(ruleName, {
  declared: (prop, selector) =>
    `"${selector}" names a role, so it may not set "${prop}" itself — put the matching class from packages/ui/src/type.css on the element (w-note · w-empty · w-label · w-value · w-prose · w-meta · w-stamp · w-sub · w-card-title · w-row-title · w-subject · w-view-title · w-page-title) and keep this rule for where it sits.`,
  shorthand: (selector) =>
    `The "font" shorthand in "${selector}" also resets size, weight and line-height, which silently undoes the element's type role. Use "font-family: inherit" when you mean the typeface.`,
});

const meta = { url: 'packages/ui/src/type.css' };

/** A class token that names what its text IS. */
const ROLE_CLASS = /-(note|error|empty|key|sub|meta|when|where|tag|val|value)$/;

/** The properties the role class owns. */
const TYPE_PROPS = /^(font-size|font-weight|color|text-transform|letter-spacing|line-height)$/;

/** The canvas and the print sheet own the manuscript's own typography. */
const CANVAS = /\.pc-|\.pr-|\.ed-reels-body|\.ed-empty\b|\.ed-reels-none|\.ed-cov-none/;

function namesARole(selectorList) {
  return selectorList.split(',').some((compound) => {
    const one = compound.trim();
    if (CANVAS.test(one)) return false;
    // Only the LAST class of a compound names the element's own role.
    const classes = one.match(/\.[\w-]+/g) ?? [];
    const last = classes[classes.length - 1];
    return Boolean(last) && ROLE_CLASS.test(last) && !/^\.w-/.test(last);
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

    root.walkRules((rule) => {
      // A state (`:hover`, `.is-muted`) may still change ink on purpose.
      const isState = /:hover|:focus|:disabled|:active|::|\.is-/.test(rule.selector);
      const role = !isState && namesARole(rule.selector);

      rule.walkDecls((decl) => {
        if (decl.prop === 'font' && !CANVAS.test(rule.selector)) {
          stylelint.utils.report({
            message: messages.shorthand(rule.selector),
            node: decl,
            result,
            ruleName,
          });
          return;
        }
        if (role && TYPE_PROPS.test(decl.prop)) {
          stylelint.utils.report({
            message: messages.declared(decl.prop, rule.selector),
            node: decl,
            result,
            ruleName,
          });
        }
      });
    });
  };
};

ruleFn.ruleName = ruleName;
ruleFn.messages = messages;
ruleFn.meta = meta;

export default stylelint.createPlugin(ruleName, ruleFn);
