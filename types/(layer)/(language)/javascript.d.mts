/**
 * JavaScript with JSDoc types, stacked after the strict layer: less the
 * rules that ask for TypeScript syntax, which JSDoc can't satisfy. Return
 * types, visibility keywords and `import type` have no JavaScript form;
 * JSDoc's `@returns` and `@type` take their place.
 *
 * @type {import('eslint').Linter.Config}
 */
export const layerLanguageJavaScript: import("eslint").Linter.Config;
