// @ts-check
import { getPluginImportXAliasPathGroups } from '../alias/pathGroups/get/function.mjs'

/**
 * @typedef {object} DerivedPluginImportX
 * @property {import('eslint').Linter.RulesRecord} rules
 * @property {NonNullable<import('eslint').Linter.Config['settings']>} settings
 */

/**
 * The options of `import-x/order`: `pathGroups` sort a tree's own path
 * aliases into their own group.
 *
 * @param {{ group: string, pattern: string }[]} pathGroups
 */
function readOrderOptions(pathGroups) {
  return {
    alphabetize: {
      caseInsensitive: true,
      order: 'asc',
    },
    groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index'],
    'newlines-between': 'always',
    pathGroups,
    pathGroupsExcludedImportTypes: ['builtin', 'external', 'object', 'type'],
  }
}

/**
 * The `import-x/*` rules with options, and the resolver settings. Without a
 * config file, they suit any tree (no path aliases; the resolver finds the
 * nearest tsconfig itself), and the strict layer carries them so. A project
 * whose trees have their own tsconfig/jsconfig derives them again against
 * it and spreads them after the layer: `configFilePath` then feeds both
 * `import-x/order`'s `pathGroups` and the resolver, one path in, so neither
 * can drift from the other.
 *
 * @param {string} [configFilePath]
 *   Absolute path to the tsconfig.json/jsconfig.json governing the linted
 *   files.
 * @returns {DerivedPluginImportX}
 */
export function derivePluginImportX(configFilePath) {
  const pathGroups =
    configFilePath === undefined
      ? []
      : getPluginImportXAliasPathGroups(configFilePath)
  return {
    rules: {
      'import-x/extensions': [
        'error',
        'ignorePackages',
        // Source extensions (resolved-to) never appear in specifiers; runtime
        // extensions always do. Without the mts/cts entries the rule falls
        // back to demanding the *resolved* extension (e.g. a `.d.mts`
        // neighbor) on `.mjs` imports.
        {
          cjs: 'always',
          cts: 'never',
          js: 'always',
          mjs: 'always',
          mts: 'never',
          ts: 'never',
        },
      ],
      'import-x/order': ['error', readOrderOptions(pathGroups)],
    },
    settings: {
      'import-x/resolver': {
        typescript:
          configFilePath === undefined
            ? { alwaysTryTypes: true }
            : { alwaysTryTypes: true, project: configFilePath },
      },
    },
  }
}
