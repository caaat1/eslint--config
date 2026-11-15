// @ts-check
import ts from 'typescript'

/** @typedef {Record<string, string[]>} PathMap */
/** @typedef {{ compilerOptions?: { paths?: PathMap } }} ConfigShape */

/**
 * Whether a value read from a tsconfig/jsconfig has the shape read here;
 * TypeScript types the whole file as `any`.
 *
 * @param {unknown} value
 * @returns {value is ConfigShape}
 */
function isConfig(value) {
  return typeof value === 'object' && value !== null
}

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
export function getPluginImportXAliasPathGroups(configFilePath) {
  /** @type {{ config?: unknown }} */
  /* eslint-disable-next-line @typescript-eslint/no-unsafe-assignment --
     TypeScript's own typing of readConfigFile gives `config` as `any`;
     isConfig narrows it. */
  const { config } = ts.readConfigFile(configFilePath, (file) =>
    ts.sys.readFile(file)
  )
  const paths = isConfig(config) ? config.compilerOptions?.paths : undefined
  return Object.keys(paths ?? {}).map((pattern) => ({
    group: 'internal',
    // '@shared/*' -> '@shared/**'
    pattern: pattern.replace(/\/\*$/u, '/**'),
  }))
}
