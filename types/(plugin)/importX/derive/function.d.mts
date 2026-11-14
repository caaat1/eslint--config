/**
 * The `import-x/*` rules with options, and the resolver settings. Without a
 * config file, they suit any tree (no path aliases; the resolver finds the
 * nearest tsconfig itself), and the strict layer carries them so. A project
 * whose trees have their own tsconfig/jsconfig derives them again against
 * it and spreads them after the layer: `configFilePath` then feeds both
 * `import-x/order`'s `pathGroups` and the resolver, one path in, so neither
 * can drift from the other.
 *
 * @param {string} [configFilePath] Absolute path to the tsconfig.json/jsconfig.json governing the linted files.
 * @returns {{ rules: import('eslint').Linter.RulesRecord, settings: NonNullable<import('eslint').Linter.Config['settings']> }}
 */
export function derivePluginImportX(configFilePath?: string): {
    rules: import("eslint").Linter.RulesRecord;
    settings: NonNullable<import("eslint").Linter.Config["settings"]>;
};
