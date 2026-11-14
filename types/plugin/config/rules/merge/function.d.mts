/**
 * The rules of a plugin's published flat config, merged in order: such a
 * config is one object or an array of them (typescript-eslint's `flat/all`
 * is three), each with its own `rules`.
 *
 * @param {import('eslint').Linter.Config | import('eslint').Linter.Config[]} config
 * @returns {import('eslint').Linter.RulesRecord}
 */
export function mergePluginConfigRules(config: import("eslint").Linter.Config | import("eslint").Linter.Config[]): import("eslint").Linter.RulesRecord;
