// @ts-check

/**
 * Tests on node:test, stacked after the strict layer (and a language
 * layer, if any).
 *
 * @type {import('eslint').Linter.Config}
 */
export const layerRoleTest = {
  name: '@fibber/eslint-config/role/test',
  rules: {
    // Inline return types: the strict layer makes even a trivial inline
    // predicate annotate itself, right at a module's boundaries but noise
    // across a test's many one-line callbacks, where TypeScript infers the
    // type and no API boundary asks for the annotation.
    '@typescript-eslint/explicit-function-return-type': [
      'error',
      {
        allowConciseArrowFunctionExpressionsStartingWithVoid: false,
        allowDirectConstAssertionInArrowFunctions: false,
        allowExpressions: true,
        allowHigherOrderFunctions: false,
        allowTypedFunctionExpressions: true,
      },
    ],
    // node:test's `describe`, `it` and `test` return promises the runner
    // itself tracks: a call to them may go unawaited.
    '@typescript-eslint/no-floating-promises': [
      'error',
      {
        allowForKnownSafeCalls: [
          {
            from: 'package',
            name: ['describe', 'it', 'test'],
            package: 'node:test',
          },
        ],
        ignoreVoid: false,
      },
    ],
    // In a test, a literal like `assert.equal(sum(2, 3), 5)` is the test's
    // data, not a tunable buried in production code.
    '@typescript-eslint/no-magic-numbers': 'off',
    // Tests run on Node (node:test, node:assert, the file system).
    'import-x/no-nodejs-modules': 'off',
    // Policy: a test's fs calls take paths the test builds itself, so the
    // attacker-influenced input this rule guards against doesn't arise.
    'security/detect-non-literal-fs-filename': 'off',
    // Type-level tests wrap their @ts-expect-error lines in a function that
    // is never called, declared inside the test it belongs to; hoisting it
    // to module scope would tear it away from that test.
    'unicorn/consistent-function-scoping': 'off',
  },
}
