import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'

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
