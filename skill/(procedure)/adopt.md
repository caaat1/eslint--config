# Adopt: ESLint in a project without it

## 1. Survey the trees

List every folder holding code that runs or is checked: the source, the
tests, tools and scripts, the ESLint config itself, anything else (a stats
tool, webview scripts). For each, find the tsconfig (or jsconfig) whose
program covers it; a tree without one needs one before it can be linted
type-aware. Note its runtime: browser, Node, both (an SSR library), a VS Code
extension host.

Each tree becomes one config object. Write the list down for the user
before writing config; it is the design.

## 2. Install

- During the package's design phase (now): `"@fibber/eslint-config":
"file:<relative path to creative/coding/eslint/(config)/fibber>"` in
  devDependencies, and an `.npmrc` beside package.json:

  ```ini
  # file: dependencies install as copies, like a registry package, so their
  # dependencies dedupe with this project's (one typescript, one
  # @typescript-eslint/utils) instead of resolving from the linked folder.
  install-links=true
  ```

- Once the package is tagged: `github:caaat1/eslint--config#v<version>`,
  pinned.
- Peers the project brings: `eslint` (^10.14), `typescript` (~6.0.3), and
  `globals` for the environments.
- If the project imports typescript-eslint itself (its own rules and their
  tests: `@typescript-eslint/parser`, `utils`, `rule-tester`), pin those to
  the exact version the package pins (its package.json), so npm installs one
  copy. Check with `npm ls @typescript-eslint/utils`: one version, deduped.

## 3. Write the config

For a project with more than a couple of trees, use the house layout: an
entry `eslint.config.mjs` handing an array to `defineConfig`, and one module
per tree in `eslint.config/(object)/<tree>.mjs`, the array in
`eslint.config/(array)/strict.mjs`. A tree's object:

```js
// @ts-check
import path from 'node:path'

import { derivePluginImportX, layerStrict } from '@fibber/eslint-config'
import globals from 'globals'

const tsconfigPath = path.resolve(
  import.meta.dirname,
  '../../tsconfig.src.json'
)
const pluginImportX = derivePluginImportX(tsconfigPath)

/** @type {import('@eslint/config-helpers').ConfigWithExtends} */
export const eslintConfigBase = {
  extends: [layerStrict],
  files: ['src/**/*.ts'],
  ignores: ['src/**/*.test.ts'],
  languageOptions: {
    globals: { ...globals.node, ...globals.es2022 },
    parserOptions: { project: tsconfigPath },
  },
  rules: {
    ...pluginImportX.rules,
    // the project's own decisions, each with its reason
  },
  settings: pluginImportX.settings,
}
```

- Tests: `extends: [layerStrict, layerRoleTest]`.
- JavaScript (the config itself, tool/): `extends: [layerStrict,
layerLanguageJavaScript]`; its tests `[layerStrict, layerRoleTest,
layerLanguageJavaScript]`, language last.
- The entry file needs `'import-x/no-default-export': 'off'` (ESLint reads its
  default export); a shipped tree usually wants
  `'import-x/no-extraneous-dependencies': ['error', { devDependencies: false }]`.
- Globs and ignores of the house's scratch names (`&*`, `-*`, `*.temp`,
  `*.tmp`, `scratch/`, `temp/`, `tmp/`…) go in a first, ignores-only object.

## 4. Scripts and the hook

`lint` holds the shared flags (`--cache --cache-location .eslintcache
--max-warnings 0`), `lint:<tree>` pins it to a target, `:fix` and
`:no-cache` append one flag each. lint-staged runs `prettier --write` then
`npm run lint -- --fix` on staged code (array order is meaningful; keep it).

## 5. Triage the first run

Expect many findings: the set is strict on purpose. Group them by rule
(`--format json`, counted per `ruleId`) and go rule by rule:

1. A real problem → fix the code.
2. A rule against a decision of this project → off or configured in the
   project's object, with the reason (ask the user when the decision isn't
   written anywhere).
3. A rule against something true of every house project → propose it for the
   package to the user, with the reason; `(procedure)/change.md` if agreed.

Put rule-by-rule decisions to the user with a lean each, so a word answers
them.

## 6. Verify

- `npx eslint --print-config <one file per tree>`: each shows its tree's
  `parserOptions.project` (proves the object applies).
- `npm run lint:<tree>` for every tree, and the config's own type-check.
- One file deliberately broken per tree (an unused variable) is reported;
  restore it from a copy taken before.
- Commit, push, and tell the user to restart the ESLint server in the editor.
