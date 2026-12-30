import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import jsxA11y from 'eslint-plugin-jsx-a11y'

export default tseslint.config(
  { ignores: ['dist', 'node_modules'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommendedTypeChecked],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
      parserOptions: {
        project: ['./tsconfig.json', './tsconfig.node.json'],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // Off by choice: this rule governs hot-reload granularity, not correctness, and
      // fires on the idiomatic hook-colocated-with-provider pattern.
      'react-refresh/only-export-components': 'off',

      // Raw hex in a component bypasses the token system (ADR 0004). Tokens or nothing.
      'no-restricted-syntax': [
        'error',
        {
          selector: "Literal[value=/#[0-9a-fA-F]{3,8}\\b/]",
          message: 'Raw colour literal. Use a Warraq token (ADR 0004: no raw hex in components).',
        },
      ],

      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': ['error', { checksVoidReturn: { attributes: false } }],
    },
  },
  {
    files: ['*.config.ts'],
    languageOptions: { globals: globals.node },
    rules: { '@typescript-eslint/no-floating-promises': 'off' },
  },

  /**
   * ACCESSIBILITY — eslint-plugin-jsx-a11y, at `strict`.
   *
   * The studio had NO accessibility linting at all until this block, and ADR 0044 is
   * what that cost: ten defects, every one of them the same shape, all shipped past a
   * CLAUDE.md that says to reuse and past code comments citing the WCAG criteria by
   * number. Written rules did not hold here. This is the executable one.
   *
   * `strict` rather than `recommended`, because the difference between the two presets
   * in v6.10.2 is NOT which rules run — all 33 run in both — it is how tightly a
   * handful of them are tuned, and `recommended`'s tuning is a general-purpose guess
   * where this file can state the studio's actual reason.
   *
   * FIVE rules carry options instead of the preset's, each for a stated reason. NONE is
   * switched off, here or anywhere: a rule turned off protects nothing, so the twelve
   * genuinely deliberate sites in the studio each carry their own
   * `eslint-disable-next-line` with the reason written beside the code instead.
   *
   *  · `no-noninteractive-element-to-interactive-role` takes the recommended preset's
   *    own element exceptions, which allow `<ul role="radiogroup">`. That is not a
   *    loophole — it is the shape ADR 0044's finding 2 endorsed and left standing in
   *    Preferences, Packaging and the quote-card chooser: a real list of real
   *    `<input type="radio">` rows, which is the correct control, not a copy of one.
   *
   *  · `no-noninteractive-tabindex` allows exactly three roles to be focusable:
   *    `tabpanel` (the APG's own advice for a scrollable panel), `separator` (the
   *    Window Splitter finding 8 shipped, which is operable by definition), and
   *    `region` (a named scrolling area — HelpWindow's article pane). Anything else
   *    taking a tabIndex without a role still fails, which is the case worth catching.
   *
   *  · `label-has-associated-control` searches six levels deep for the label's text
   *    rather than the default two. The studio nests its chip and choice labels inside
   *    two or three spans; at the default depth the rule reported a missing label on
   *    labels that plainly have one.
   *
   * Everything else runs at the preset's own strictness. Twelve existing sites are
   * genuinely deliberate — modal scrims, the combobox's activedescendant rows, the
   * dialog focus trap, the splitter itself — and each carries its own
   * `eslint-disable-next-line` with the reason written beside the code, rather than
   * being waved through by turning the rule off for the whole studio. A rule switched
   * off protects nothing; a named exception protects everything else and says why.
   */
  {
    ...jsxA11y.flatConfigs.strict,
    files: ['**/*.tsx'],
    rules: {
      ...jsxA11y.flatConfigs.strict.rules,
      // The two interaction rules take the recommended preset's own handler list —
      // click/mousedown/mouseup/keydown/keyup/keypress — rather than strict's, which
      // additionally counts `onDoubleClick`, `onMouseEnter` and `onContextMenu`. Those
      // three are never a control's ONLY route in this studio: a double-click is a
      // shortcut for a Rename that also lives in a menu, hover-open sits on top of a
      // real button, and a contextmenu handler is the right-click the keyboard raises
      // with Shift+F10 anyway. Narrowing here buys four fewer standing exceptions in
      // product code; every other loosening in the recommended preset is refused.
      'jsx-a11y/no-static-element-interactions':
        jsxA11y.flatConfigs.recommended.rules['jsx-a11y/no-static-element-interactions'],
      'jsx-a11y/no-noninteractive-element-interactions':
        jsxA11y.flatConfigs.recommended.rules['jsx-a11y/no-noninteractive-element-interactions'],
      'jsx-a11y/no-noninteractive-element-to-interactive-role':
        jsxA11y.flatConfigs.recommended.rules[
          'jsx-a11y/no-noninteractive-element-to-interactive-role'
        ],
      'jsx-a11y/no-noninteractive-tabindex': [
        'error',
        { tags: [], roles: ['tabpanel', 'separator', 'region'], allowExpressionValues: true },
      ],
      'jsx-a11y/label-has-associated-control': ['error', { depth: 6, controlComponents: ['NumberField', 'SentenceField'] }],
    },
  },

  // An exception must expire on its own. Every one of the twelve
  // `eslint-disable-next-line jsx-a11y/...` comments in the studio is load-bearing
  // today; the moment the code under one is fixed or removed, the stale directive
  // becomes an ERROR rather than sitting there claiming a defect that is gone. Set
  // explicitly rather than left to the flat-config default, because the whole point of
  // this file is that the rules do not depend on anyone remembering them.
  { linterOptions: { reportUnusedDisableDirectives: 'error' } },

  // FSD layer boundaries (ADR 0002 — Feature-Sliced Design; ADR 0013 build step 5,
  // "Token/layer enforcement in CI"). Layers, top to bottom: app > pages > features
  // > shared. A layer may only import from itself or a layer below it. Enforced
  // with eslint's built-in no-restricted-imports (patterns matched against the
  // import specifier text) rather than eslint-plugin-import's path-boundary rule,
  // to avoid a heavier dependency for three path patterns.
  //
  // Each of the three blocks below targets one layer's own files and lists that
  // layer's FULL forbidden set (not just what's "new" versus the layer above it).
  // This is deliberate: flat config merges same-named rules per matching file by
  // replacing the value from the last-matching config, not by combining `patterns`
  // arrays — so a features-only block and a pages+features+shared block would
  // silently clobber each other for files under src/features. Keeping the three
  // `files` globs disjoint (pages/features/shared never overlap) avoids that trap.
  {
    files: ['src/pages/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/app', '@/app/*', '**/app', '**/app/*'],
              message:
                "FSD layering (ADR 0002): app is the top layer — pages may not import from app/. Move the shared code down into shared/features, or move the caller up into app/.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/features/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/app', '@/app/*', '**/app', '**/app/*'],
              message:
                "FSD layering (ADR 0002): app is the top layer — features may not import from app/. Move the shared code down into shared/, or move the caller up into app/.",
            },
            {
              group: ['@/pages', '@/pages/*', '**/pages', '**/pages/*'],
              message:
                "FSD layering (ADR 0002): features sit below pages — features may not import from pages/. Move the code down into features/ or shared/, or move the caller up into pages/.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/app', '@/app/*', '**/app', '**/app/*'],
              message:
                "FSD layering (ADR 0002): app is the top layer — shared may not import from app/. Move the shared code down into shared/, or move the caller up into app/.",
            },
            {
              group: ['@/features', '@/features/*', '**/features', '**/features/*'],
              message:
                "FSD layering (ADR 0002): shared sits below features — shared may not import from features/. Move the code down into shared/, or move the caller up into features/.",
            },
            {
              group: ['@/pages', '@/pages/*', '**/pages', '**/pages/*'],
              message:
                "FSD layering (ADR 0002): shared sits below pages — shared may not import from pages/. Move the code down into shared/, or move the caller up into pages/.",
            },
          ],
        },
      ],
    },
  },
)
