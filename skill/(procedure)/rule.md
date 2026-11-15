# Rule: a lint rule only one project needs

jade's member-marker rules (`@backing`, `@sealed`, no `override` on
implementations) are the model: `xDom/jade-loom/eslint.config/(plugin)/`.

## 1. Place

- The rule: `eslint.config/(plugin)/<ruleName>.mjs`, exporting
  `rule<RuleName>`.
- The project's plugin: `eslint.config/(plugin)/index.mjs` gathers its rules
  (`pluginLocal`), registered under `localRules` in the project's objects,
  each rule enabled there.
- Fixtures: `eslint.config/plugin/fixture/<topic>/`, with their own
  `tsconfig.json` (a standalone program for the type-aware tests); the
  config's jsconfig excludes `plugin/fixture`.

## 2. Write

```js
// @ts-check
import { ESLintUtils } from '@typescript-eslint/utils'
import ts from 'typescript'

import {
  hasPluginClassMemberModifier,
  isPluginClassElementMember,
  readPluginClassMemberName,
} from '@fibber/eslint-config'

export const ruleNoSomething = ESLintUtils.RuleCreator.withoutDocs({
  create(context) {
    const services = ESLintUtils.getParserServices(context)
    const checker = services.program.getTypeChecker()
    // small named functions: the strict layer holds max-statements to 10,
    // complexity to 20, and forbids `break` in nested loops
    return { ClassDeclaration: checkClass, ClassExpression: checkClass }
  },
  meta: {
    defaultOptions: [],
    docs: { description: '…' },
    messages: { someMessage: "'{{name}}' …" },
    schema: [],
    type: 'problem',
  },
})
```

- `meta.defaultOptions`, not the top-level `defaultOptions` (deprecated).
- `ESLintUtils.getParserServices` types the services; the old
  `context.parserServices ??` fallback and a `try … catch` that logs are
  out: a crashing rule must fail, not report nothing.
- Abstract members are `TSAbstractMethodDefinition` /
  `TSAbstractPropertyDefinition` in ESTree; `isPluginClassElementMember`
  covers them.
- `readPluginClassMemberName` returns `undefined` for a computed or private
  name: a symbol-keyed member needs the checker's symbol instead.

## 3. Test

```js
import { after, describe, it } from 'node:test'

import { RuleTester } from '@typescript-eslint/rule-tester'

RuleTester.afterAll = after
RuleTester.describe = (name, body) => {
  describe(name, body)
}
RuleTester.it = (name, body) => {
  it(name, body)
}
```

(`body`, not `callback`: promise/prefer-await-to-callbacks flags that name.)
The RuleTester's `parserOptions` point `project: './tsconfig.json'` and
`tsconfigRootDir` at the fixtures; each case reads its code from a fixture
file and names it in `filename`. Valid and invalid cases, invalid ones with
`messageId` and `data` per error.

## 4. Verify

- The rule's tests pass; a control (its key condition broken) fails at
  least one; the file restored from its copy.
- The config lints itself (`npm run lint:self`) and type-checks.
- The rule runs on the project: a finding where expected, none elsewhere.

If a second project wants the rule, it belongs in the package
(`change.md`).
