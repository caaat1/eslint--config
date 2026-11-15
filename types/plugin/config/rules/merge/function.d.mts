/** @import { Linter } from 'eslint' */
/**
 * The rules of a plugin's published flat config, merged in order: such a
 * config is one object or an array of them (typescript-eslint's `flat/all`
 * is three), each with its own `rules`.
 *
 * @param {Linter.Config | Linter.Config[]} config
 * @returns {Linter.RulesRecord}
 */
export function mergePluginConfigRules(config: Linter.Config | Linter.Config[]): Linter.RulesRecord;
import type { Linter } from 'eslint';
