// @ts-check
/** @import { Linter } from 'eslint' */

/**
 * The rules of a plugin's published flat config, merged in order: such a
 * config is one object or an array of them (typescript-eslint's `flat/all`
 * is three), each with its own `rules`.
 *
 * @param {Linter.Config | Linter.Config[]} config
 * @returns {Linter.RulesRecord}
 */
export function mergePluginConfigRules(config) {
  /** @type {Linter.RulesRecord} */
  const merged = {}
  const configs = Array.isArray(config) ? config : [config]
  for (const each of configs) {
    Object.assign(merged, each.rules)
  }
  return merged
}
