// @ts-check
/* eslint-disable import-x/max-dependencies --
   the layer composes every plugin it carries */
import js from '@eslint/js'
import typescriptEslint from '@typescript-eslint/eslint-plugin'
import tsParser from '@typescript-eslint/parser'
import importX from 'eslint-plugin-import-x'
import promise from 'eslint-plugin-promise'
import security from 'eslint-plugin-security'
import unicorn from 'eslint-plugin-unicorn'

import { derivePluginImportX } from '../(plugin)/importX/derive/function.mjs'
import { pluginFibber } from '../(plugin)/index.mjs'
import { mergePluginConfigRules } from '../plugin/config/rules/merge/function.mjs'
import { enablePluginRules } from '../plugin/rules/enable/function.mjs'

import { layerStrictMemberOrder } from './strict/member/order/const.mjs'

/**
 * eslint-plugin-security ships no types, so its `configs` would read as
 * `{}`; this is the shape of the one member read, its recommended set.
 *
 * @typedef {{
 *   recommended: { rules: import('eslint').Linter.RulesRecord }
 * }} SecurityConfigs
 */

/**
 * Every rule on; the strictness is opt-out, and what follows this record
 * turns off or configures only what has a reason. The plugins' sets come
 * first and ESLint's and typescript-eslint's whole sets last, so that a
 * plugin's recommended set turning a core rule off (unicorn does, for four
 * it has its own version of) does not win over the core set.
 *
 * Rules that do nothing without options (no-restricted-*, id-denylist,
 * id-match, import-x/no-restricted-paths, import-x/prefer-namespace-import)
 * are on and inert, ready for a project's options.
 *
 * @type {import('eslint').Linter.RulesRecord}
 */
const everyRule = {
  // unicorn's recommended set: its `all` holds rules its own author marks
  // not recommended. security's recommended set is its whole set.
  ...unicorn.configs.recommended.rules,
  .../** @type {SecurityConfigs} */ (security.configs).recommended.rules,
  // Every promise and import-x rule.
  ...enablePluginRules(promise.rules, 'promise'),
  ...enablePluginRules(importX.rules, 'import-x'),
  // TypeScript checks named imports itself.
  ...importX.configs['flat/typescript'].rules,
  // Every ESLint core rule.
  ...js.configs.all.rules,
  // typescript-eslint whole: the core rules TypeScript itself checks go off
  // (no-undef, no-redeclare, …), the ES2015+ preferences (prefer-const,
  // no-var, …) on, and each extension rule replaces its core original.
  ...mergePluginConfigRules(
    /** @type {import('eslint').Linter.Config[]} */ (
      /** @type {unknown} */ (typescriptEslint.configs['flat/all'])
    )
  ),
}

/**
 * Off, each with its reason: a conflict with another rule, or with a
 * decision of the house's. Nothing is off for being inconvenient; a
 * project's own decisions go in its own config.
 *
 * @type {import('eslint').Linter.RulesRecord}
 */
const off = {
  // ESLint
  // Superseded by @typescript-eslint/naming-convention, which knows
  // TypeScript's declarations.
  camelcase: 'off',
  // A comment opens with an identifier or a code span (`xdomDocumentNode …`,
  // `lib.dom …`) as often as with a word, and the rule's ignore pattern
  // can't tell the two apart.
  'capitalized-comments': 'off',
  // Conflicts with unicorn/prefer-continue; `continue` is a loop's early
  // return, the early exit the house favours.
  'no-continue': 'off',
  // Conflicts with unicorn/prefer-ternary: the ternary is the house form for
  // a two-way expression.
  'no-ternary': 'off',
  // `undefined` is a value platform APIs and exactOptionalPropertyTypes make
  // one compare and assign; no-undef-init and unicorn/no-useless-undefined
  // catch the sloppy uses.
  'no-undefined': 'off',

  // typescript-eslint
  // The house's programs set noImplicitReturns, which checks the same with
  // the types in hand; and a bare `return` in a function returning `T |
  // undefined`, which this rule rejects, is what unicorn/no-useless-undefined
  // demands.
  '@typescript-eslint/consistent-return': 'off',
  // The house records the construct in the file name (type.ts,
  // interface.ts); the choice is per entity, not a rule's.
  '@typescript-eslint/consistent-type-definitions': 'off',
  // Subsumed: explicit-function-return-type (allowExpressions false) covers
  // every function, noImplicitAny every parameter.
  '@typescript-eslint/explicit-module-boundary-types': 'off',
  // Platform types are mutable by nature (DOM nodes, Map, Date): a
  // `Readonly<…>` parameter would lie about what the function may do with
  // it.
  '@typescript-eslint/prefer-readonly-parameter-types': 'off',

  // import-x
  // webpack's magic comments; the house has none.
  'import-x/dynamic-import-chunkname': 'off',
  // Exports sit on their declarations (`export function …`), the house form;
  // a closing `export {}` is not.
  'import-x/group-exports': 'off',
  // The house addresses every module by its path (one entity per file),
  // which this rule reads as reaching into a package's internals.
  'import-x/no-internal-modules': 'off',
  // The reverse of no-default-export: the house exports by name.
  'import-x/no-named-export': 'off',
  // A no-op since ESLint 10 removed the FileEnumerator API it needs (the
  // rule prints a warning to that effect on every run); back on when the
  // plugin reimplements it.
  'import-x/no-unused-modules': 'off',
  // The reverse of no-default-export: the house exports by name.
  'import-x/prefer-default-export': 'off',

  // promise
  // Bans the Promise global; for code older than ES2015.
  'promise/no-native': 'off',

  // unicorn
  // A duplicate of @typescript-eslint/member-ordering, which takes the
  // house's own order (strict/member/order/const.mjs); two rules on one
  // concern would report every misplacement twice.
  'unicorn/consistent-class-member-order': 'off',
  // Names are governed by the house's path grammar and read by hand;
  // `ctor`, `param`, `dir` are house words, not this dictionary's.
  'unicorn/name-replacements': 'off',
  // The ` * ` prefix is JSDoc's own convention, what TypeScript emits in
  // declarations and every editor inserts.
  'unicorn/no-asterisk-prefix-in-documentation-comments': 'off',
  // One-line doc blocks carry the house's member markers (`/** @backing */`,
  // `/** @sealed */`); this rule would spread each over three lines.
  'unicorn/single-line-block-comment-style': 'off',
}

/**
 * Options, where a rule's default doesn't fit the house. Configuring a rule
 * replaces its defaults, so an entry restates what it keeps.
 *
 * @type {import('eslint').Linter.RulesRecord}
 */
const configured = {
  // ESLint
  // The house's functions are declarations (`export function …`); arrow
  // functions stay for callbacks and class fields, which the rule doesn't
  // reach.
  'func-style': ['error', 'declaration'],
  // Comments and blank lines are not code.
  'max-lines': [
    'error',
    { max: 300, skipBlankLines: true, skipComments: true },
  ],
  'max-lines-per-function': [
    'error',
    { max: 50, skipBlankLines: true, skipComments: true },
  ],
  // A type import and a value import from one module are two statements
  // (consistent-type-imports' separate-type-imports).
  'no-duplicate-imports': ['error', { allowSeparateTypeImports: true }],
  // A JSDoc cast (`/** @type {X} */ (value)`) is a type assertion, inline by
  // nature, not a comment.
  'no-inline-comments': ['error', { ignorePattern: '@type' }],
  'no-restricted-syntax': [
    'error',
    {
      message:
        'for..in walks the prototype chain too; ' +
        'Object.keys/entries/values say what they walk.',
      selector: 'ForInStatement',
    },
  ],
  // One declaration per binding.
  'one-var': ['error', 'never'],
  // import-x/order sorts the declarations; this one then sorts the names
  // within a declaration's braces.
  'sort-imports': ['error', { ignoreDeclarationSort: true }],
  // Keys sorted as in the house's JSON configs, a blank line starting a new
  // group (rule records go plugin by plugin).
  'sort-keys': [
    'error',
    'asc',
    { allowLineSeparatedGroups: true, caseSensitive: false, natural: true },
  ],

  // typescript-eslint
  // Stricter than the defaults: every function annotates its return type.
  '@typescript-eslint/explicit-function-return-type': [
    'error',
    {
      allowConciseArrowFunctionExpressionsStartingWithVoid: false,
      allowDirectConstAssertionInArrowFunctions: false,
      allowExpressions: false,
      allowHigherOrderFunctions: false,
      allowTypedFunctionExpressions: false,
    },
  ],
  // `public` is the default visibility and the house leaves it unwritten;
  // protected and private are keywords, explicit by nature.
  '@typescript-eslint/explicit-member-accessibility': [
    'error',
    { accessibility: 'no-public' },
  ],
  // The house's member order (the user, 2026-11-15): typescript-eslint's
  // default as the starting set, written out to be reshaped.
  '@typescript-eslint/member-ordering': [
    'error',
    { default: { memberTypes: [...layerStrictMemberOrder] } },
  ],
  // The defaults, plus the house's type parameters (`T_` and a PascalCase
  // name: T_Node, T_XdomCharacterDataNode); and an object literal's keys,
  // which are often names from elsewhere: PascalCase ones (AST node types as
  // ESLint listener keys, type names) and quoted ones (rule ids, globs,
  // `Program:exit`) are not the house's to shape.
  '@typescript-eslint/naming-convention': [
    'error',
    {
      format: ['camelCase'],
      leadingUnderscore: 'allow',
      selector: 'default',
      trailingUnderscore: 'allow',
    },
    { format: ['camelCase', 'PascalCase'], selector: 'import' },
    {
      format: ['camelCase', 'UPPER_CASE'],
      leadingUnderscore: 'allow',
      selector: 'variable',
      trailingUnderscore: 'allow',
    },
    { format: ['PascalCase'], selector: 'typeLike' },
    { format: ['PascalCase'], prefix: ['T_'], selector: 'typeParameter' },
    {
      format: ['camelCase', 'PascalCase'],
      selector: ['objectLiteralMethod', 'objectLiteralProperty'],
    },
    {
      /* eslint-disable-next-line unicorn/no-null --
         the rule's own option: `null` means no format check */
      format: null,
      modifiers: ['requiresQuotes'],
      selector: ['objectLiteralMethod', 'objectLiteralProperty'],
    },
  ],
  // Stricter than the default: no `void promise` either.
  '@typescript-eslint/no-floating-promises': ['error', { ignoreVoid: false }],
  // A field's annotation is its contract for subclasses, which a literal
  // initializer would otherwise narrow (`nodeType: number = Node.TEXT_NODE`).
  '@typescript-eslint/no-inferrable-types': [
    'error',
    { ignoreProperties: true },
  ],
  // `this: void` is TypeScript's own way to say a function expects no
  // `this`.
  '@typescript-eslint/no-invalid-void-type': [
    'error',
    { allowAsThisParameter: true },
  ],
  // -1, 0 and 1 are not magic; enums, literal types and readonly class
  // fields are declarations; type indexes are positions.
  '@typescript-eslint/no-magic-numbers': [
    'error',
    {
      ignore: [-1, 0, 1],
      ignoreEnums: true,
      ignoreNumericLiteralTypes: true,
      ignoreReadonlyClassProperties: true,
      ignoreTypeIndexes: true,
    },
  ],
  // A `_` prefix marks a parameter or a destructured element deliberately
  // unused.
  '@typescript-eslint/no-unused-vars': [
    'error',
    { argsIgnorePattern: '^_', destructuredArrayIgnorePattern: '^_' },
  ],
  // Stricter than the defaults: a template holds strings; anything else is
  // converted in the open.
  '@typescript-eslint/restrict-template-expressions': [
    'error',
    {
      allowAny: false,
      allowBoolean: false,
      allowNullish: false,
      allowNumber: false,
      allowRegExp: false,
    },
  ],
  // Stricter than the defaults: a condition is a boolean, nothing coerced.
  '@typescript-eslint/strict-boolean-expressions': [
    'error',
    {
      allowAny: false,
      allowNullableBoolean: false,
      allowNullableNumber: false,
      allowNullableObject: false,
      allowNullableString: false,
      allowNumber: false,
      allowString: false,
    },
  ],

  // import-x
  // The import-x rules with options (extensions, order); a project with
  // path aliases derives them again against its own tsconfig.
  ...derivePluginImportX().rules,

  // unicorn
  // File names are camelCase (class.ts, domDiscriminants.ts); folders the
  // rule doesn't check.
  'unicorn/filename-case': ['error', { cases: { camelCase: true } }],

  // The house's own rules.
  '@fibber/no-readonly-widening': 'error',
  '@fibber/no-visibility-widening': 'error',
  '@fibber/require-comment-bundle-pair': 'error',
}

/**
 * The strict layer: every rule of ESLint, typescript-eslint, import-x,
 * promise, security and unicorn on, and the house's own, each exception
 * with its reason. It sets the TypeScript parser; a project applies it to
 * its globs through defineConfig's `extends` and adds what only it knows:
 * the program (`parserOptions.project` or `projectService`), globals, the
 * import-x settings for its tsconfig, its own decisions.
 *
 * Several of these plugins' published types don't structurally satisfy
 * ESLint's Plugin interface; all are valid plugins at runtime, so the
 * plugin map is asserted.
 *
 * @type {import('eslint').Linter.Config}
 */
export const layerStrict = {
  languageOptions: {
    parser: tsParser,
    parserOptions: { ecmaVersion: 'latest', sourceType: 'module' },
  },
  name: '@fibber/eslint-config/strict',
  plugins:
    /** @type {NonNullable<import('eslint').Linter.Config['plugins']>} */ (
      /** @type {unknown} */ ({
        '@fibber': pluginFibber,
        '@typescript-eslint': typescriptEslint,
        'import-x': importX,
        promise,
        security,
        unicorn,
      })
    ),
  rules: { ...everyRule, ...off, ...configured },
  settings: derivePluginImportX().settings,
}
