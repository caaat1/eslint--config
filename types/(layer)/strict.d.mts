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
export const layerStrict: import("eslint").Linter.Config;
/**
 * eslint-plugin-security ships no types, so its `configs` would read as
 * `{}`; this is the shape of the one member read, its recommended set.
 */
export type SecurityConfigs = {
    recommended: {
        rules: import("eslint").Linter.RulesRecord;
    };
};
