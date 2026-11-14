// @ts-check

/**
 * The rules of a plugin's published flat config, merged in order: such a
 * config is one object or an array of them (typescript-eslint's `flat/all`
 * is three), each with its own `rules`.
 *
 * @param {import('eslint').Linter.Config | import('eslint').Linter.Config[]} config
 * @returns {import('eslint').Linter.RulesRecord}
 */
export function mergePluginConfigRules(config) {
  /** @type {import('eslint').Linter.RulesRecord} */
  const merged = {}
  const configs = Array.isArray(config) ? config : [config]
  for (const each of configs) {
    Object.assign(merged, each.rules)
  }
  return merged
}
