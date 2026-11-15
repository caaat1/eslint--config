/**
 * Derive eslint-plugin-import-x `pathGroups` from a tsconfig/jsconfig's
 * `paths`, so the alias list has a single source of truth (the resolver
 * already reads the same file for resolution; this closes the one
 * remaining hand-maintained copy — import ordering). tsconfig/jsconfig is
 * JSONC, so it must be read via the TypeScript API rather than a JSON
 * import.
 *
 * @param {string} configFilePath
 *   Absolute path to the tsconfig.json/jsconfig.json to read `paths` from.
 * @returns {{ group: string, pattern: string }[]}
 */
export function getPluginImportXAliasPathGroups(configFilePath: string): {
    group: string;
    pattern: string;
}[];
export type PathMap = Record<string, string[]>;
export type ConfigShape = {
    compilerOptions?: {
        paths?: PathMap;
    };
};
