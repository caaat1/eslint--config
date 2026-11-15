/**
 * Every rule of a plugin turned on, as `error`, under the plugin's name:
 * `{ 'promise/always-return': 'error', … }`. Deprecated rules are left out,
 * as ESLint's own `all` config leaves them out.
 *
 * @param {Record<string, { meta?: { deprecated?: unknown } }>} rules
 *   The plugin's `rules` map.
 * @param {string} pluginName The name the plugin is registered under.
 * @returns {import('eslint').Linter.RulesRecord}
 */
export function enablePluginRules(rules: Record<string, {
    meta?: {
        deprecated?: unknown;
    };
}>, pluginName: string): import("eslint").Linter.RulesRecord;
