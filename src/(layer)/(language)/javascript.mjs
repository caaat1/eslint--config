// @ts-check

/**
 * JavaScript with JSDoc types, stacked after the strict layer: less the
 * rules that ask for TypeScript syntax, which JSDoc can't satisfy. Return
 * types, visibility keywords and `import type` have no JavaScript form;
 * JSDoc's `@returns` and `@type` take their place.
 *
 * @type {import('eslint').Linter.Config}
 */
export const layerLanguageJavaScript = {
  name: '@fibber/eslint-config/language/javascript',
  rules: {
    '@typescript-eslint/consistent-type-exports': 'off',
    '@typescript-eslint/consistent-type-imports': 'off',
    '@typescript-eslint/explicit-function-return-type': 'off',
    '@typescript-eslint/explicit-member-accessibility': 'off',
    '@typescript-eslint/no-inferrable-types': 'off',
    '@typescript-eslint/parameter-properties': 'off',
  },
}
